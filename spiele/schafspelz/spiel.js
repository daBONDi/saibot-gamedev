// 🐺 Wolf im Schafspelz 🐑
// Einer der Schafe ist in Wirklichkeit ein Wolf! Finde ihn, bevor er alle frisst.
'use strict';

const canvas = document.getElementById('spiel');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;

// ===== Einstellungen (hier kannst du rumprobieren!) =====
let WELT_B = 1800, WELT_H = 1300;   // Größe der Welt (🏰 große Karten sagen es selbst)
const SICHT = 290;                    // Wie weit du sehen kannst
const SICHT_WOLF = 420;               // Wie weit du siehst, wenn du der Wolf bist 🐺
const TEMPO_SPIELER = 170;            // Wie schnell du läufst
const TEMPO_SCHAF = 105;              // Wie schnell die anderen Schafe laufen
const TEMPO_WOLF = 135;               // Wie schnell der Wolf jagt
const WOLF_PAUSE = 10;                // Sekunden zwischen zwei Angriffen (Computer-Wolf, + bis zu 3 s Zufall)
const WOLF_CHANCE = 0.4;              // Wie oft DU der Wolf bist (0.4 = 40 %)
const ZIEGE_CHANCE = 0.2;             // Wie oft DU die Ziege bist, wenn du kein Wolf bist

// 🛠️ Entwickler-Modus: Funktioniert NUR auf deinem Computer (localhost), nie auf der Webseite!
// Rolle aussuchen mit der Adresse:  http://localhost:8080/spiele/schafspelz/?rolle=ziege
// Möglich: schaf, wolf, ziege, spuernase, flitzer, beschuetzer, bastler, angsthase, schaefer, maehneur, beweiser, lasso, schleicher, verkleider, turbo, schlange, luegner, schlachter, hammer, geier, fotograf, tierarzt, gluecksschaf, alarm, mordschaf, doppelwolf, traeger
const ENTWICKLER = typeof location !== 'undefined' && ['localhost', '127.0.0.1'].includes(location.hostname);
function entwicklerRolle() {
  if (!ENTWICKLER) return null;
  try { return new URLSearchParams(location.search).get('rolle'); } catch (e) { return null; }
}
// Fress-Animation aussuchen mit:  ?rolle=schaf&tod=klavier   (banane, niesen, kitzeln, klavier, moebel)
function entwicklerTod() {
  if (!ENTWICKLER) return null;
  try { return new URLSearchParams(location.search).get('tod'); } catch (e) { return null; }
}
const SPIELER_WOLF_PAUSE = 12;        // Sekunden zwischen zwei Angriffen, wenn du der Wolf bist
const SABOTAGE_PAUSE = 5;             // Sekunden zwischen zwei Sabotagen
const GATTER_ZEIT = 45;               // So viele Sekunden hat die Herde, um das Gatter zu schließen
// 🌀 Wolfsfluch (Idee von Tobias): Die Glocke ist verhext – kein Treffen! Und alle Schaf-Rollen können nichts mehr.
// Brechen kann man ihn nur an der Glocke.
const FLUCH_ZEIT = 35;                // So lange hält der Fluch, wenn ihn keiner bricht
const fluchAktiv = () => !!(sabotage && sabotage.art === 'fluch');
const gebannt = s => fluchAktiv() && !s.istWolf;   // Ist die Rolle von s gerade gebannt?
// 🌕 Werwolf-Jagd: Ein Schaf ist ein Werwolf und fängt die anderen! Die Schafe flüchten durch die Gruben.
const JAGD_ZAEHLEN = 15;            // So lange zählt der Werwolf mit geschlossenen Augen (Sekunden)
const JAGD_ZEIT = 150;              // So lange dauert die Jagd – dann geht die Sonne auf und die Schafe gewinnen
const JAGD_TEMPO_WERWOLF = 195;     // So schnell bist DU als Werwolf
const JAGD_TEMPO_BOT_WERWOLF = 175; // So schnell ist ein Computer-Werwolf
const JAGD_TEMPO_FLUCHT = 150;      // So schnell rennen Computer-Schafe weg
const JAGD_GRUBE_MAX = 8;           // So lange darf ein Schaf höchstens in den Gruben bleiben
const JAGD_GRUBE_SPERRE = 4;        // So lange muss man warten, bis man wieder in eine Grube darf
const JAGD_FANG_ABSTAND = 38;       // So nah muss der Werwolf ran, um ein Schaf zu fangen
const JAGD_GRUBEN_SPRUENGE = 3;     // So oft darf jedes Schaf pro Runde in eine Grube springen
const JAGD_LAMPE_WEITE = 330;       // 🔦 So weit leuchtet die Taschenlampe
const JAGD_LAMPE_WINKEL = 0.5;      // 🔦 So breit ist der Lichtkegel (0.5 = nach links und rechts je ein kleines Stück)
const JAGD_NAH = 75;                // So viel siehst du direkt um dich herum (auch ohne Lampe)
const DETEKTOR_WEITE = 650;         // 📡 Ab hier schlägt der Wolf-Detektor aus
const JAGD_AUFGABEN = 4;            // So viele Aufgaben hat jedes Schaf bei der Werwolf-Jagd
const JAGD_AUFGABE_ZEIT = 3;        // ⏩ So viele Sekunden früher geht die Sonne auf, wenn ein Schaf eine Aufgabe schafft
const JAGD_FINALE = 30;             // 🔥 Die letzten 30 Sekunden: FINALE JAGD!
const JAGD_FINALE_TEMPO = 1.15;     // 🔥 So viel schneller ist der Werwolf im Finale
const JAGD_WITTERUNG = 4;           // 🔥 So viele Sekunden wittert der Werwolf am Anfang vom Finale alle Schafe

// Die Karten (Orte, Farben ...) stehen in karten.js
let KARTE, ORTE, GLOCKE;
let kartenNr = 0;
try { kartenNr = Number(localStorage.getItem('schafspelz-karte')) || 0; } catch (e) { /* egal */ }
if (!(kartenNr >= 0 && kartenNr < KARTEN.length)) kartenNr = 0;

// ===== Rollen =====
// "pause" = Sekunden, bis man die Fähigkeit wieder benutzen kann
const ROLLEN = {
  normal:      { name: 'Schaf',             emoji: '🐑', text: 'Ganz normales Schaf. Erledige deine Aufgaben!' },
  wolf:        { name: 'Wolf',              emoji: '🐺', text: 'Ganz normaler Wolf. Friss die Schafe!' },
  spuernase:   { name: 'Spürnase',          emoji: '👃', knopf: 'Schnuppern', pause: 30, text: 'Schnupper an anderen Schafen: Riechen sie nach Wolf?' },
  flitzer:     { name: 'Flitzer',           emoji: '💨', knopf: 'Sprinten',   pause: 20, text: 'Du kannst kurz superschnell rennen!' },
  beschuetzer: { name: 'Beschützer',        emoji: '🛡️', knopf: 'Beschützen', pause: 30, text: 'Beschütze ein Schaf. Der Wolf kann es dann nicht fressen!' },
  bastler:     { name: 'Bastler',           emoji: '🔧', knopf: 'Reparieren', pause: 40, text: 'Du kannst Sabotagen von überall aus reparieren!' },
  schleicher:  { name: 'Schleich-Wolf',     emoji: '👻', knopf: 'Unsichtbar', pause: 30, text: 'Werde kurz unsichtbar. Dann sieht dich keiner beim Fressen!' },
  verkleider:  { name: 'Verkleidungs-Wolf', emoji: '🎭', knopf: 'Verkleiden', pause: 35, text: 'Verkleide dich als anderes Schaf. Dann wird DAS verdächtigt!' },
  maehneur:    { name: 'Mäh-genieur',        emoji: '🪛', text: 'Du darfst durch die Gruben schleichen – wie ein Wolf! Aber pass auf: Wer dich dabei sieht, hält DICH für den Wolf ...' },
  beweiser:    { name: 'Beweiser',          emoji: '📦', text: 'Wirst du gefressen, fliegst du als Geist herum und schickst Schafen heimlich Beweise – so oft du willst (alle 12 s)!' },
  lasso:       { name: 'Lassoschaf',        emoji: '🤠', text: 'Wird beim Herden-Treffen jemand rausgeworfen? Drück unten „Vote stoppen“ und angel ihn mit dem Lasso zurück! Alle sehen dann, ob er ein Wolf ist – ein Wolf bleibt ROT markiert.' },
  angsthase:   { name: 'Angsthase',         emoji: '😱', text: 'Wenn dich ein Wolf frisst, mähst du 8-mal ganz laut – und alle sehen, wo!' },
  schaefer:    { name: 'Schäfer',           emoji: '🧑‍🌾', knopf: 'Hirtenstab', pause: 30, text: 'Keine Aufgaben! Hau den Wolf mit dem Hirtenstab raus. Triffst du ein Schaf, musst DU gehen!' },
  ziege:       { name: 'Ziege',             emoji: '🐐', knopf: 'Meckern',    pause: 25, text: 'Lass dich beim Herden-Treffen verjagen, dann gewinnst DU!' },
  schlange:    { name: 'Schlangenwolf',     emoji: '🐍', text: 'Du spuckst SÄURE! Die Wolle deiner Opfer löst sich in 3 Stufen auf – zum Schluss bleibt nur ein Knochen 🦴, dann gar nichts mehr. Keine Spuren!' },
  turbo:       { name: 'Turbo-Wolf',        emoji: '⚡', text: 'Du kannst viel öfter fressen als andere Wölfe!' },
  luegner:     { name: 'Lügenbaron',        emoji: '🤥', text: 'Beim Herden-Treffen darfst du LÜGEN: Schwärze ein Schaf an – viele glauben dir!' },
  traeger:     { name: 'Totenträger',       emoji: '🧶', knopf: 'Tragen', text: 'Drück Q bei der Wolle von einem gefressenen Tier: Du TRÄGST sie weg! Q nochmal = ablegen. Versteck sie dort, wo keiner hinkommt! Aber wer dich mit der Wolle sieht, weiß Bescheid ...' },
  doppelwolf:  { name: 'Doppelwolf',        emoji: '👥', knopf: 'Kopie', pause: 40, text: 'Drück Q: Eine KOPIE von dir (oder einem anderen Wolf) läuft zu den Schafen und tut so, als ob sie arbeitet. Alle denken, du warst bei ihnen – ALIBI! Aber wer dich zweimal sieht ...' },
  schlachter:  { name: 'Schlachter',        emoji: '🔪', text: 'Beim Herden-Treffen darfst du RATEN: Klick ein Schaf an und rate seine Rolle. Richtig? HAPS – gefressen! Falsch? Dann frisst du DICH selbst! 1-mal pro Treffen – und für jedes gefressene Schaf 1-mal mehr!' },
  hammer:      { name: 'Hammerschwinger',   emoji: '🔨', text: 'Mach 1 Aufgabe – dann bekommst du den HAMMER! Beim Herden-Treffen haust du einmal auf ein Schaf: Ist es ein Wolf, fliegt der WOLF raus! Ist es ein Schaf oder die Ziege, fliegst DU raus! Nur 1-mal pro Spiel.' },
  fotograf:    { name: 'Fotograf',          emoji: '📸', knopf: 'Foto', pause: 30, text: 'Mach mit Q ein FOTO von allem, was du gerade siehst! Beim Herden-Treffen kannst du es allen zeigen. Ist ein Wolf beim Fressen drauf – ERWISCHT!' },
  tierarzt:    { name: 'Tierarzt',          emoji: '🩺', knopf: 'Beleben', text: 'Findest du Wolle von einem gefressenen Tier? Drück Q – und es lebt WIEDER! 💖 Es weiß dann, wer es gefressen hat. Nur 1-mal pro Spiel!' },
  gluecksschaf: { name: 'Glücksschaf',      emoji: '🍀', text: 'Will dich ein Wolf zum ersten Mal fressen, beißt er DANEBEN! Du springst weg – und weißt jetzt, wer der Wolf ist. (Nur 1-mal Glück!)' },
  alarm:       { name: 'Alarm-Schaf',       emoji: '🚨', knopf: 'Alarm', pause: 40, text: 'Versteck mit Q eine Alarm-Glocke! Frisst ein Wolf in der Nähe, schrillt sie – und ALLE sehen, wo es passiert ist!' },
  snitch:      { name: 'Snitch',            emoji: '🔍', text: 'Mach ALLE deine Aufgaben – dann sieht JEDER, wer die Wölfe sind! 🐺🔴 Aber Achtung: Hast du nur noch 1 Aufgabe übrig, sehen die Wölfe, dass DU der Snitch bist! Beeil dich!' },
  mordschaf:   { name: 'Mordschaf',         emoji: '🕵️', knopf: 'Verhör', pause: 20, text: 'Der Detektiv! Q bei Wolle = Spur aufnehmen, Q bei einem Schaf = VERHÖR. Im Notizbuch (Taste N) gibt es Seiten mit Spuren und Tatort-Foto: Finde SELBST raus, WO es war, WELCHER Wolf und WER! Am Ende wird aufgelöst.' },
  geier:       { name: 'Geier',             emoji: '🦅', text: 'Du gehörst zu NIEMANDEM! Friss die Wolle von gefressenen Tieren (Taste E), bevor sie jemand meldet. Schaffst du 3, gewinnst DU ganz allein! Aber pass auf: Wer dich dabei sieht, hält dich für den Wolf ...' },
  werwolf:     { name: 'Schafs-Werwolf',    emoji: '🌕', text: 'Zähl bis 15, dann fang alle Schafe! In die Gruben kommst du nicht rein.' },
};
const SCHAF_ROLLEN = ['spuernase', 'flitzer', 'beschuetzer', 'bastler', 'angsthase', 'schaefer', 'maehneur', 'beweiser', 'lasso', 'hammer', 'fotograf', 'tierarzt', 'gluecksschaf', 'alarm', 'mordschaf', 'snitch'];
// 📦 Beweiser (Idee von Tobias): Wenn er gefressen wird, fliegt er als Geist herum und schickt EINEM Schaf heimlich ein Item.
// Es verrät den Wolf nicht ganz – aber fast!
const BEWEIS_ITEMS = [
  { art: 'wolle', emoji: '🧶', name: 'Halbe Wolle',   info: 'Halb in 2 Farben – eine ist vom Wolf' },
  { art: 'tinte', emoji: '🪶', name: 'Feder & Tinte', info: 'Ein Bild: Wo ist der Wolf gerade?' },
  { art: 'pfote', emoji: '🐾', name: 'Pfotenspur',    info: 'Spuren führen 15 s lang zum Wolf' },
];
const BEWEIS_PAUSE = 12;        // 📦 So lange wartet der Beweiser-Geist zwischen zwei Beweisen (unendlich oft!)
const BEWEIS_REICHWEITE = 90;   // So nah muss der Beweiser-Geist an ein Schaf heranfliegen
const PFOTEN_ZEIT = 15;         // So lange sieht man die Pfotenspur
const GEIST_FLUG = 1.3;         // So viel schneller fliegt der Beweiser-Geist (und durch Wände!)
const BEWEIS_FOLGEN = 0.65;   // Wählst DU jemanden aus dem Beweis? Dann machen so viele Bot-Schafe mit
const FARB_NAMEN = {
  '#ff9ecf': 'Rosa', '#8fd3ff': 'Hellblau', '#ffe066': 'Gelb', '#9be89b': 'Hellgrün', '#c9a0ff': 'Lila', '#ffb36b': 'Orange',
  '#d9b38c': 'Braun', '#7fe0d0': 'Türkis', '#ff7b7b': 'Rot', '#b0c4ff': 'Blau', '#e0e0a0': 'Beige', '#f5b0ff': 'Pink',
  '#a0d080': 'Grün', '#ffffff': 'Weiß',
};
let beweisWahl = null;       // { an: Schaf } = Du suchst gerade aus, was du diesem Schaf schickst
let geschenkAnzeige = null;  // { g, bis } = Ein Geist hat DIR gerade etwas geschickt
let meinTreffenPaket = null; // Dein Geheim-Geschenk – beim Treffen siehst nur DU es
// 🤠 Lassoschaf (Idee von Tobias): angelt den Rausgeworfenen zurück – und alle sehen, ob er ein Wolf ist
const LASSO_KNOPF = { x: 60, y: 510, w: 250, h: 44 };   // Unten links beim Ergebnis
const LASSO_ZEIGEN = 1.6;   // Nach so vielen Sekunden sieht man, was es war
const LASSO_DAUER = 2.6;    // So lange dauert die Lasso-Show
const MAEHNEUR_ZEIT = 10;    // So lange darf der Mäh-genieur in den Gruben bleiben
const SCHLEICH_LADEN = 1.5;  // 👻 So lange braucht der Schleich-Wolf, bis er unsichtbar ist (er wird langsam durchsichtig)
let verkleidWahl = false;    // 🎭 true = Du suchst gerade aus, als wen du dich verkleidest
const MAEHNEUR_PAUSE = 8;    // So lange muss er warten, bis er wieder rein darf
// Darf s in die Gruben? (Wölfe und der Mäh-genieur)
const darfInGrube = s => (s.istWolf && !(E.sns && !jagdZ)) || (s.rolle === 'maehneur' && !gebannt(s));   // (🎭 SNS: Wölfe nicht in die Gruben!)   // (🌀 Beim Wolfsfluch nicht!)
function maehneurWarte(s) { return s.rolle === 'maehneur' && !s.istWolf ? Math.max(0, MAEHNEUR_PAUSE - (zeit - (s.rausZeit ?? -99))) : 0; }
const SCHAEFER_REICHWEITE = 150;   // So weit reicht der Hirtenstab
const WOLF_ROLLEN = ['schleicher', 'verkleider', 'turbo', 'schlange', 'luegner', 'schlachter', 'doppelwolf', 'traeger'];
// 🔪 Schlachter (Idee von Tobias): rät beim Herden-Treffen die Rolle von einem Schaf.
// Richtig → das Schaf wird sofort gefressen. Falsch → der Schlachter frisst sich selbst!
const SCHLACHT_KNOPF = { x: 80, y: 450, w: 230, h: 44 };      // (Da, wo beim Lügenbaron der Lügen-Knopf ist)
const SCHLACHT_FENSTER = { x: 170, y: 125, w: 620, h: 300 };  // Hier sucht man die Rolle aus
const SCHLACHT_ZEIGEN = 1.5;   // Nach so vielen Sekunden sieht man: richtig oder falsch?
const SCHLACHT_DAUER = 3.3;    // So lange dauert die ganze Show
const SCHLACHT_BOT_RATEN = 0.12;   // So oft rät ein Computer-Schlachter einfach mal drauflos (meistens falsch!)
const SCHLACHT_BOT_KENNT = 0.4;   // So oft nutzt er es aus, wenn sich ein Schaf verraten hat (z. B. Ziege, Spürnase, Schäfer)
let schlachtWahl = null;       // null = aus · {} = Schaf aussuchen · { wer } = Rolle aussuchen
// 🔨 Hammerschwinger (Idee von Tobias, wie der Richter bei Among Us): Nach 1 Aufgabe darf er beim Treffen 1-mal pro Spiel zuhauen.
// Wolf getroffen → der Wolf fliegt raus. Schaf oder Ziege getroffen → der Hammerschwinger fliegt selbst raus!
const HAMMER_KNOPF = { x: 80, y: 450, w: 230, h: 44 };   // (Da, wo bei Wölfen der Lügen-/Rate-Knopf ist)
const HAMMER_AUFGABEN = 1;     // So viele Aufgaben muss er vorher schaffen
const HAMMER_BOT = 0.35;       // So oft haut ein Computer-Hammerschwinger zu, wenn er jemanden verdächtigt
let hammerWahl = false;        // true = Du suchst gerade aus, wen du hämmerst
// 🦅 Geier (Idee von Tobias): neutral wie die Ziege. Frisst Wolle von gefressenen Tieren – bei 3 gewinnt er allein!
const GEIER_ZIEL = 3;          // So viel Wolle muss er fressen
const GEIER_CHANCE = 0.3;      // So oft gibt es (im normalen Spiel) einen Geier
const GEIER_DU_CHANCE = 0.12;  // So oft bist DU der Geier (wenn du kein Wolf und keine Ziege bist)
const GEIER_SICHT = 230;       // So weit sehen Schafe, wie der Geier Wolle frisst
const geierZiel = () => E.geierZiel ?? GEIER_ZIEL;
// 🤥 Lügenbaron: erzählt beim Herden-Treffen eine Lüge über ein Schaf
const LUEGE_GLAUBEN = 0.4;      // So oft glaubt ein Bot-Schaf die Lüge (0.4 = 4 von 10)
const LUEGE_ENTLARVT = 0.5;     // Hat jemand "Quatsch!" gerufen? Dann stimmen so viele gegen den Lügner
const LUEGE_BOT_CHANCE = 0.75;  // So oft lügt ein Computer-Lügenbaron bei einem Treffen
let luegeWahl = false;          // true = Du suchst gerade aus, wen du anschwärzt
const VERWANDLUNG_WEITE = 260;   // 🎭 So weit sehen Schafe, wenn sich ein Wolf verkleidet oder die Verkleidung verpufft
const VERWANDLUNG_NEBEL = 130;   // ... und so weit im Nebel
const AUFLOESE_ZEIT = 7;   // So viele Sekunden bleibt die Wolle beim Schlangenwolf liegen

const NAMEN  = ['Wolke', 'Flocke', 'Krümel', 'Bolle', 'Lotte', 'Muffin', 'Socke', 'Puschel', 'Wuschel', 'Kiki', 'Zottel', 'Fluffi', 'Hanni'];
const FARBEN = ['#ff9ecf', '#8fd3ff', '#ffe066', '#9be89b', '#c9a0ff', '#ffb36b', '#d9b38c', '#7fe0d0', '#ff7b7b', '#b0c4ff', '#e0e0a0', '#f5b0ff', '#a0d080'];

// ===== Einstellungen für "Eigenes Spiel" =====
// Stufen für Pausen: 0 = superkurz ... 4 = superlang
const STUFEN = [
  { w: 0.25, n: 'superkurz' }, { w: 0.5, n: 'kurz' }, { w: 1, n: 'normal' }, { w: 1.5, n: 'lang' }, { w: 2, n: 'superlang' },
];
// So ist ein normales Spiel
const STANDARD = {
  schafe: 7,          // Schafe (mit dir, falls du ein Schaf bist)
  woelfe: 1,          // Wölfe
  rollen: 5,          // So viele Schafe bekommen eine Spezial-Rolle
  ziege: true,        // Gibt es manchmal eine Ziege?
  wolfRollen: true,   // Haben Wölfe Spezial-Rollen?
  sprint: 4,          // Sekunden
  unsichtbar: 6,      // Sekunden
  verkleidung: 15,    // Sekunden
  aufloesen: AUFLOESE_ZEIT,
  faehigkeitPause: 2, // Stufe (normal)
  fressPause: 2,      // Stufe (normal)
  sabotagePause: SABOTAGE_PAUSE,
  maehneurZeit: MAEHNEUR_ZEIT,
  lassoAnzahl: 1,     // 🤠 So oft darf das Lassoschaf pro Spiel
  geierZiel: GEIER_ZIEL,   // 🦅 So viel Wolle muss der Geier fressen
  pause_spuernase: 30, pause_beschuetzer: 30, pause_bastler: 40, pause_schaefer: 30, pause_ziege: 25, pause_fotograf: 30, pause_alarm: 40, pause_mordschaf: 20, pause_doppelwolf: 40,
};
// 🎭 Eigenes Spiel: So viele gibt es von jeder Rolle (Idee von Tobias)
// Gibt es mehr Rollen als Tiere, wird ausgelost. Wer keine Rolle bekommt, ist ein ganz normales Schaf (oder ein normaler Wolf).
const ROLLEN_ANZAHL = {
  spuernase: 1, flitzer: 1, beschuetzer: 1, bastler: 1, angsthase: 0, schaefer: 1, maehneur: 0, beweiser: 1, lasso: 1, ziege: 1,
  schleicher: 1, verkleider: 1, turbo: 1, schlange: 1, luegner: 1, schlachter: 1, doppelwolf: 1, traeger: 1, hammer: 1, geier: 1, fotograf: 1, tierarzt: 1, gluecksschaf: 1, alarm: 1, mordschaf: 1, snitch: 1,
};
// Was man bei jeder Rolle extra einstellen kann
const ROLLEN_MENUE = [
  { r: 'spuernase',   extra: { key: 'pause_spuernase',   name: 'Pause',       min: 5, max: 90, schritt: 5, einheit: ' s' } },
  { r: 'flitzer',     extra: { key: 'sprint',            name: 'Sprint',      min: 1, max: 10, schritt: 1, einheit: ' s' } },
  { r: 'beschuetzer', extra: { key: 'pause_beschuetzer', name: 'Pause',       min: 5, max: 90, schritt: 5, einheit: ' s' } },
  { r: 'bastler',     extra: { key: 'pause_bastler',     name: 'Pause',       min: 5, max: 90, schritt: 5, einheit: ' s' } },
  { r: 'angsthase' },
  { r: 'schaefer',    extra: { key: 'pause_schaefer',    name: 'Pause',       min: 5, max: 90, schritt: 5, einheit: ' s' } },
  { r: 'maehneur',    extra: { key: 'maehneurZeit',      name: 'In Grube',    min: 3, max: 30, schritt: 1, einheit: ' s' } },
  { r: 'beweiser' },
  { r: 'hammer' },
  { r: 'fotograf',    extra: { key: 'pause_fotograf',    name: 'Pause',       min: 5, max: 90, schritt: 5, einheit: ' s' } },
  { r: 'tierarzt' },
  { r: 'gluecksschaf' },
  { r: 'snitch' },
  { r: 'alarm',       extra: { key: 'pause_alarm',       name: 'Pause',       min: 5, max: 90, schritt: 5, einheit: ' s' } },
  { r: 'mordschaf',   extra: { key: 'pause_mordschaf',   name: 'Pause',       min: 5, max: 90, schritt: 5, einheit: ' s' } },
  { r: 'lasso',       extra: { key: 'lassoAnzahl',       name: 'Lassos',      min: 1, max: 5, schritt: 1, einheit: '×' } },
  { r: 'ziege',       extra: { key: 'pause_ziege',       name: 'Pause',       min: 5, max: 90, schritt: 5, einheit: ' s' }, neutral: true },
  { r: 'schleicher',  extra: { key: 'unsichtbar',        name: 'Unsichtbar',  min: 1, max: 15, schritt: 1, einheit: ' s' }, wolf: true },
  { r: 'verkleider',  extra: { key: 'verkleidung',       name: 'Verkleidung', min: 3, max: 30, schritt: 3, einheit: ' s' }, wolf: true },
  { r: 'turbo',       wolf: true },
  { r: 'schlange',    extra: { key: 'aufloesen',         name: 'Auflösen',    min: 3, max: 20, schritt: 1, einheit: ' s' }, wolf: true },
  { r: 'luegner',     wolf: true },
  { r: 'schlachter',  wolf: true },
  { r: 'traeger',     wolf: true },   // 🧶
  { r: 'doppelwolf',  wolf: true, extra: { key: 'pause_doppelwolf', name: 'Pause', min: 5, max: 90, schritt: 5, einheit: ' s' } },
  { r: 'geier',       extra: { key: 'geierZiel',         name: 'Wolle',       min: 1, max: 6, schritt: 1, einheit: '×' }, neutral: true },   // 🦅
];
// Was man im Menü einstellen kann
const EINSTELLUNGEN_LISTE = [
  { key: 'karte',           name: '🗺️ Karte',               spalte: 0, typ: 'karte' },
  { key: 'schafe',          name: '🐑 Schafe',               spalte: 0, min: 3, max: 11, schritt: 1 },
  { key: 'woelfe',          name: '🐺 Wölfe',                spalte: 0, min: 1, max: 3, schritt: 1 },
  { key: 'faehigkeitPause', name: '⏳ Fähigkeit-Pause',      spalte: 1, typ: 'stufe' },
  { key: 'fressPause',      name: '😋 Fress-Pause',          spalte: 1, typ: 'stufe' },
  { key: 'sabotagePause',   name: '🌫️ Sabotage-Pause',       spalte: 1, min: 0, max: 60, schritt: 5, einheit: ' s' },
];
const eigeneStandard = () => ({ ...STANDARD, anzahl: { ...ROLLEN_ANZAHL } });
let eigene = eigeneStandard();   // Deine eigenen Einstellungen (werden gemerkt)
try {
  const gemerkt = JSON.parse(localStorage.getItem('schafspelz-eigenes-spiel') || '{}');
  Object.assign(eigene, gemerkt);
  eigene.anzahl = { ...ROLLEN_ANZAHL, ...(gemerkt.anzahl || {}) };
} catch (e) { /* egal */ }
let E = { ...STANDARD };        // Die Einstellungen für das laufende Spiel

// ===== 🎮 Aktions-Knöpfe (Idee von Tobias): Jede Aktion hat ihren eigenen Knopf mit Icon – wie bei Among Us =====
const AKTIONS_ARTEN = {
  benutzen: { icon: '✋', name: 'Benutzen', farbe: '#ffd166', taste: 'E', x: 960 - 64,  y: 600 - 64 },
  melden:   { icon: '📢', name: 'Melden',   farbe: '#ff8a3d', taste: 'R', x: 960 - 64,  y: 600 - 168 },
  geier:    { icon: '🦅', name: 'Wolle fressen', farbe: '#c08457', taste: 'R', x: 960 - 64, y: 600 - 168 },
  fressen:  { icon: '🐺', name: 'Fressen',  farbe: '#ff4d4d', taste: 'F', x: 960 - 168, y: 600 - 64 },
  grube:    { icon: '🕳️', name: 'Grube',    farbe: '#b98a5a', taste: 'G', x: 960 - 168, y: 600 - 168 },
};
const AKTIONS_R = 44;
// Welche Knöpfe hast DU? (Die anderen gibt es für dich gar nicht)
function meineAktionsArten() {
  if (!spieler || zustand !== 'spiel' || miniSpiel || spieler.inGrube != null) return [];
  if (!spieler.lebt) return alleAktionen().length ? ['benutzen'] : [];
  if (jagdZ) return spielerIstWolf ? [] : ['benutzen', 'grube'];
  const arten = ['benutzen', spieler.rolle === 'geier' ? 'geier' : 'melden'];
  if (snsMatch() && spieler.rolle !== 'geier') arten.pop();   // 🎭 SNS: kein Melden!
  if (spielerIstWolf) arten.push('fressen');
  if (darfInGrube(spieler)) arten.push('grube');
  return arten;
}
function aktionsKnoepfe() {
  const L = alleAktionen();
  return meineAktionsArten().map(art => ({ art, ...AKTIONS_ARTEN[art], aktion: L.find(a => a.art === art) || null }));
}
function aktionMitArt(art) {   // Taste oder Klick auf einen bestimmten Knopf
  if (zustand !== 'spiel' || miniSpiel) return;
  const a = alleAktionen().find(a => a.art === art);
  if (a) a.tun(); else if (meineAktionsArten().includes(art)) ton(200, 0, 0.12, 'square', 0.05);
}

// ===== Handy-Steuerung =====
let touchModus = false;   // Wird automatisch an, wenn man den Bildschirm antippt
try { touchModus = matchMedia('(pointer: coarse)').matches; } catch (e) { /* egal */ }
const JOY = { x: 115, y: H - 115, r: 70 };                 // Joystick unten links
const joystick = { id: null, dx: 0, dy: 0 };
const AKTION_KNOPF = { x: W - 75, y: H - 75, r: 58 };      // Gelber Knopf unten rechts
const FAEHIGKEIT_RUND = { x: W - 282, y: H - 62, r: 44 };  // Runder Fähigkeits-Knopf (links neben den Aktions-Knöpfen)
const TON_KNOPF = { x: W - 244, y: 12, w: 42, h: 36 };

function joystickSetzen(p) {
  let dx = p.x - JOY.x, dy = p.y - JOY.y;
  const l = Math.hypot(dx, dy);
  if (l > JOY.r) { dx = dx / l * JOY.r; dy = dy / l * JOY.r; }
  joystick.dx = dx / JOY.r; joystick.dy = dy / JOY.r;
}
function joystickLos() { joystick.id = null; joystick.dx = 0; joystick.dy = 0; }

// ===== Hilfsfunktionen =====
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const zufall = arr => arr[Math.floor(Math.random() * arr.length)];
const begrenzt = (v, min, max) => Math.max(min, Math.min(max, v));
function mischen(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function naechsterOrt(p) {
  let best = GLOCKE, bd = dist(p, GLOCKE);
  for (const o of ORTE) { const d = dist(p, o); if (d < bd) { bd = d; best = o; } }
  return best;
}
function rundesRechteck(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function ellipse(x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}
// 🚀 Manche Karten sagen andere Wörter (Raumschiff: 'Grube' → 'Schacht', 'Gatter' → 'Luftschleuse' ...)
const kwSpeicher = new Map();
function kw(t) {
  if (typeof t !== 'string' || !KARTE || !KARTE.woerter) return t;
  const schluessel = KARTE.name + '|' + t;
  let neu = kwSpeicher.get(schluessel);
  if (neu === undefined) {
    neu = t;
    for (const [alt, ersatz] of KARTE.woerter) neu = neu.split(alt).join(ersatz);
    if (neu !== t && window.Sprache && Sprache.sprache !== 'de') {   // 🌍 andere Sprache: erst den Satz übersetzen, dann die übersetzten Wörter tauschen
      neu = Sprache.T(t);
      for (const [alt, ersatz] of KARTE.woerter) { const a = Sprache.T(alt), b = Sprache.T(ersatz), klein = w => w[0].toLowerCase() + w.slice(1); neu = neu.split(a).join(b).split(klein(a)).join(klein(b)); }
    }
    if (kwSpeicher.size > 3000) kwSpeicher.clear();
    kwSpeicher.set(schluessel, neu);
  }
  return neu;
}
function text(t, x, y, groesse, farbe = '#fff', ausrichtung = 'center', rand = true) {
  if (rwLeerFarben && RW_LEER_STUMM.includes(t)) return;   // ⏭️ Ein unsichtbares Schaf sagt nichts
  t = kw(t);
  ctx.font = `bold ${groesse}px system-ui, sans-serif`;
  ctx.textAlign = ausrichtung;
  ctx.textBaseline = 'middle';
  if (rand) {
    ctx.lineWidth = Math.max(3, groesse / 5);
    ctx.strokeStyle = 'rgba(0,0,0,0.7)';
    ctx.lineJoin = 'round';
    ctx.strokeText(t, x, y);
  }
  ctx.fillStyle = farbe;
  ctx.fillText(t, x, y);
}
function umbrechen(t, x, y, maxB, zeilenH, groesse, farbe) {
  t = kw(t);
  ctx.font = `${groesse}px system-ui, sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = farbe;
  let zeile = '';
  if (window.Sprache) t = Sprache.T(t);   // 🌍 erst übersetzen, dann umbrechen
  for (const wort of t.split(' ')) {
    const probe = zeile ? zeile + ' ' + wort : wort;
    if (ctx.measureText(probe).width > maxB && zeile) {
      ctx.fillText(zeile, x, y);
      zeile = wort;
      y += zeilenH;
    } else {
      zeile = probe;
    }
  }
  ctx.fillText(zeile, x, y);
}

// ===== Töne (mit Web Audio, ganz ohne Sound-Dateien!) =====
let audio = null;
let tonAn = true;

function tonStart() {
  // Browser erlauben Töne erst, nachdem man geklickt oder eine Taste gedrückt hat
  if (!audio) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) audio = new AC();
  }
  if (audio && audio.state === 'suspended') audio.resume();
}

// Ein einzelner Ton: Höhe (Hz), wann (Sekunden), wie lange, Klang, Lautstärke, End-Höhe
function ton(hoehe, start, dauer, klang = 'sine', laut = 0.2, hoeheEnde = null) {
  if (!audio || !tonAn) return;
  const t0 = audio.currentTime + start;
  const osz = audio.createOscillator(), g = audio.createGain();
  osz.type = klang;
  osz.frequency.setValueAtTime(hoehe, t0);
  if (hoeheEnde) osz.frequency.exponentialRampToValueAtTime(hoeheEnde, t0 + dauer);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(laut, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dauer);
  osz.connect(g).connect(audio.destination);
  osz.start(t0);
  osz.stop(t0 + dauer + 0.05);
}

// Rauschen (Wind, Wellen, Zischen): Dauer, Filter-Höhe am Anfang und am Ende, Lautstärke
function rauschen(dauer, von, bis, laut) {
  if (!audio || !tonAn) return;
  const a = audio;
  const n = Math.floor(a.sampleRate * dauer), puffer = a.createBuffer(1, n, a.sampleRate), d = puffer.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const q = a.createBufferSource(); q.buffer = puffer;
  const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(von, a.currentTime); f.frequency.exponentialRampToValueAtTime(bis, a.currentTime + dauer);
  const g = a.createGain(); g.gain.value = laut;
  q.connect(f); f.connect(g); g.connect(a.destination); q.start();
}

// Ton mit Wackeln (für Mäh und Geheul)
function wackelTon(punkte, start, dauer, klang, laut, wackelTempo, wackelStaerke) {
  if (!audio || !tonAn) return;
  const t0 = audio.currentTime + start;
  const osz = audio.createOscillator(), wackel = audio.createOscillator();
  const wg = audio.createGain(), g = audio.createGain(), filter = audio.createBiquadFilter();
  osz.type = klang;
  osz.frequency.setValueAtTime(punkte[0][1], t0);
  for (const [zeitpunkt, hoehe] of punkte.slice(1)) osz.frequency.linearRampToValueAtTime(hoehe, t0 + zeitpunkt);
  wackel.frequency.value = wackelTempo;
  wg.gain.value = wackelStaerke;
  wackel.connect(wg).connect(osz.frequency);
  filter.type = 'lowpass';
  filter.frequency.value = 1800;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.linearRampToValueAtTime(laut, t0 + dauer * 0.2);
  g.gain.linearRampToValueAtTime(laut * 0.8, t0 + dauer * 0.7);
  g.gain.linearRampToValueAtTime(0.0001, t0 + dauer);
  osz.connect(filter).connect(g).connect(audio.destination);
  osz.start(t0); wackel.start(t0);
  osz.stop(t0 + dauer + 0.05); wackel.stop(t0 + dauer + 0.05);
}

// ===== Musik: Noten abspielen =====
const NOTEN = { 'C': 0, 'C#': 1, 'D': 2, 'D#': 3, 'E': 4, 'F': 5, 'F#': 6, 'G': 7, 'G#': 8, 'A': 9, 'A#': 10, 'B': 11 };
// 'A4' -> 440 Hz
function hz(note) {
  const m = note.match(/^([A-G]#?)(\d)$/);
  return 440 * Math.pow(2, (NOTEN[m[1]] - 9) / 12 + (Number(m[2]) - 4));
}
// Spielt eine Notenfolge wie 'C5 E5 G5:2 -' (":2" = doppelt so lang, "-" = Pause)
function spieleNoten(folge, start, schlag, klang, laut, kurz = 0.9) {
  let t = start;
  for (const teil of folge.split(' ')) {
    const [note, laenge = '1'] = teil.split(':');
    const dauer = Number(laenge) * schlag;
    if (note !== '-') ton(hz(note), t, dauer * kurz, klang, laut);
    t += dauer;
  }
  return t;   // Wann die Melodie fertig ist
}

const sound = {
  // ===== Sieger-Musik: Jedes Team hat seine eigene! =====
  // 🐑 Schafe: fröhlich und hüpfend
  siegSchafe(start = 0.6) {
    const schlag = 0.16;
    const ende = spieleNoten('C5 E5 G5 C6:2 A5 G5:2 E5 F5 A5 G5 E5:2 C5 D5:2 E5 G5 C6 E6:2 D6 C6:4', start, schlag, 'triangle', 0.16);
    spieleNoten('C3:4 C3:4 F3:4 G3:4 C3:4 G3:4 C3:8', start, schlag, 'square', 0.05, 0.5);
    for (let i = 0; i < 14; i++) ton(150, start + i * 2 * schlag, 0.12, 'sine', 0.25, 50);   // Bum!
    wackelTon([[0, 430], [0.6, 370]], ende + 0.1, 0.7, 'sawtooth', 0.15, 16, 30);              // Määäh!
  },
  // 🐺 Wölfe: dunkel und gruselig
  siegWolf(start = 0.6) {
    const schlag = 0.25;
    ton(hz('A2'), start, 5.5, 'sawtooth', 0.06);   // tiefes Brummen
    ton(hz('E3'), start, 5.5, 'sawtooth', 0.04);
    const ende = spieleNoten('A4:2 C5 E5 D5:2 C5 B4 A4:4 G#4:2 A4 B4 E5:4', start, schlag, 'triangle', 0.2);
    for (let i = 0; i < 5; i++) ton(90, start + i * 4 * schlag, 0.4, 'sine', 0.3, 40);        // Bumm ... Bumm ...
    wackelTon([[0, 300], [0.6, 650], [1.4, 620], [2.0, 420]], ende + 0.1, 2.0, 'sine', 0.22, 5, 12);   // Auuuuu!
  },
  // 🐐 Ziege: schräg wie im Zirkus
  siegZiege(start = 0.6) {
    const schlag = 0.14;
    spieleNoten('C3 G3 C3 G3 F3 C4 F3 C4 G3 D4 G3 D4 C3 G3 C3:2', start, schlag, 'square', 0.07, 0.4);   // Umpa-Umpa
    const ende = spieleNoten('E5 D#5 E5 G5 F#5 G5 C6:2 B5 A#5 A5 G#5 G5:2 - C6:2', start, schlag, 'square', 0.08, 0.6);
    wackelTon([[0, 700], [0.4, 600]], ende + 0.05, 0.45, 'sawtooth', 0.15, 24, 60);   // Määäck!
    wackelTon([[0, 820], [0.4, 700]], ende + 0.55, 0.5, 'sawtooth', 0.15, 24, 60);    // Määäck!
  },

  // Trommelwirbel, wird immer lauter
  spannung() {
    for (let i = 0; i < 12; i++) ton(100 + i * 5, i * 0.1, 0.09, 'triangle', 0.1 + i * 0.015);
  },
  // Fröhliche Melodie + Mäh!
  schaf() {
    [523, 659, 784, 1047].forEach((f, i) => ton(f, i * 0.12, 0.4, 'triangle', 0.2));
    wackelTon([[0, 430], [0.6, 370]], 0.6, 0.7, 'sawtooth', 0.15, 16, 30);
  },
  // Tiefer, gruseliger Akkord + Wolfsgeheul
  wolf() {
    [55, 65.4, 77.8].forEach(f => ton(f, 0, 1.8, 'sawtooth', 0.12));
    wackelTon([[0, 280], [0.6, 620], [1.4, 600], [2.1, 420]], 0.4, 2.1, 'sine', 0.22, 5, 12);
  },
  // Alarm! Wolle gefunden
  wolle() {
    for (let i = 0; i < 3; i++) {
      ton(600, i * 0.4, 0.2, 'square', 0.1, 950);
      ton(950, i * 0.4 + 0.2, 0.2, 'square', 0.1, 600);
    }
  },
  // Mampf (Heu fressen)
  mampf() { ton(180, 0, 0.07, 'square', 0.12, 90); ton(160, 0.1, 0.07, 'square', 0.12, 80); },
  // Klack (Kurbel)
  klack() { ton(900, 0, 0.04, 'square', 0.06); },
  // Plopp (Wolle in den Korb, Blume blüht)
  plopp() { ton(300, 0, 0.12, 'sine', 0.25, 700); },
  blase() { for (let i = 0; i < 12; i++) ton(140 + (i % 4) * 60 + i * 12 + Math.random() * 50, i * 0.1, 0.1, 'sine', 0.12, 300 + (i % 3) * 120); ton(260, 1.27, 0.12, 'sine', 0.28, 950); },   // 🫧 Blubb-blubb-blubb ... PLOPP!
  // Tock (Hammer)
  hammer() { ton(140, 0, 0.12, 'triangle', 0.3, 60); ton(1600, 0, 0.04, 'square', 0.05); },
  // Oh-oh (etwas falsch gemacht)
  fehler() { ton(300, 0, 0.18, 'sawtooth', 0.12); ton(200, 0.2, 0.3, 'sawtooth', 0.12); },
  // Mini-Spiel geschafft!
  geschafft() { [523, 659, 784].forEach((f, i) => ton(f, i * 0.08, 0.25, 'triangle', 0.18)); ton(1047, 0.24, 0.5, 'triangle', 0.2); },
  // HAPS! Der Wolf schlägt zu
  haps() { ton(220, 0, 0.25, 'sawtooth', 0.25, 60); ton(90, 0.05, 0.3, 'square', 0.15, 40); },
  // 🤠 Wusch-wusch-wusch ... YIIIHAAA!
  lasso() {
    for (let i = 0; i < 3; i++) ton(260, i * 0.25, 0.22, 'sine', 0.1, 620);
    ton(900, 0.8, 0.08, 'square', 0.08, 300);
    wackelTon([[0, 500], [0.25, 900], [0.6, 700]], 0.95, 0.6, 'sawtooth', 0.09, 18, 40);
  },
  // Tusch: Der Wolf wurde erwischt
  fanfare() { [392, 523, 659, 784].forEach((f, i) => ton(f, i * 0.14, i === 3 ? 0.8 : 0.18, 'square', 0.1)); },
  // Wah-wah: falsches Schaf rausgeworfen
  traurig() { [392, 370, 349, 330].forEach((f, i) => ton(f, i * 0.3, i === 3 ? 0.8 : 0.3, 'triangle', 0.18)); },
  // Hmm: Niemand fliegt raus
  hmm() { ton(330, 0, 0.25, 'sine', 0.15); ton(294, 0.3, 0.4, 'sine', 0.15); },
  // Nebel zieht auf: tiefes Wuuusch
  nebel() { ton(400, 0, 1.4, 'sine', 0.15, 70); ton(300, 0.15, 1.4, 'triangle', 0.1, 50); },
  fluch() { ton(220, 0, 1.2, 'sawtooth', 0.08, 110); ton(330, 0.1, 1.2, 'sine', 0.1, 160); ton(466, 0.25, 1.0, 'triangle', 0.08, 233); },   // 🌀 Uuuuh!

  // Alarm: Gatter offen!
  alarm() { for (let i = 0; i < 4; i++) { ton(880, i * 0.3, 0.15, 'square', 0.08); ton(660, i * 0.3 + 0.15, 0.15, 'square', 0.08); } },
  // Piep (Countdown)
  piep() { ton(1000, 0, 0.07, 'square', 0.04); },
  // Schnupper-schnupper
  schnuppern() { for (let i = 0; i < 4; i++) ton(2000, i * 0.12, 0.06, 'triangle', 0.05, 1200); },
  // Wuuusch
  sprint() { ton(200, 0, 0.4, 'sawtooth', 0.08, 900); },
  // Schutzschild: Pling!
  schild() { ton(1200, 0, 0.5, 'sine', 0.15); ton(1800, 0.05, 0.5, 'sine', 0.1); },
  // Trommelwirbel nach der Abstimmung
  trommel() { for (let i = 0; i < 10; i++) ton(110 + i * 4, i * 0.08, 0.07, 'triangle', 0.12); },
  // Trippel-trappel (Schaf rennt weg)
  trippel() { for (let i = 0; i < 12; i++) ton(i % 2 ? 500 : 420, i * 0.13, 0.05, 'triangle', 0.08); },
  // Grrrr
  knurren() { wackelTon([[0, 90], [0.8, 70]], 0, 0.9, 'sawtooth', 0.2, 25, 15); },
  // Määäck!
  meckern() { wackelTon([[0, 620], [0.6, 540]], 0, 0.7, 'sawtooth', 0.15, 24, 60); },
  // 🚀 Luftschleuse: Tür zu (schhhk-KLONG) und alles wird rausgesaugt (SSSSST!)
  schleuseZu() { ton(200, 0, 0.5, 'sawtooth', 0.06, 90); ton(90, 0.5, 0.25, 'square', 0.15, 50); },
  zisch() { rauschen(1.4, 3000, 400, 0.35); },
  dash() { rauschen(0.18, 600, 4000, 0.35); ton(300, 0, 0.12, 'sawtooth', 0.08, 900); },   // 💨 v72: ZACK – der Wolf springt hin
  // 🌾 Katapult: Holz knarzt ... BOING!
  knarz() { wackelTon([[0, 95], [0.7, 75]], 0, 0.7, 'sawtooth', 0.07, 30, 12); },
  foto() { rauschen(0.08, 3000, 6000, 0.25); ton(1200, 0.02, 0.05, 'square', 0.08); ton(2400, 0.12, 0.25, 'sine', 0.05, 900); },   // 📸 KLICK – sssst
  boing() { ton(140, 0, 0.45, 'square', 0.1, 650); ton(700, 0.12, 0.35, 'sine', 0.12, 250); },
  // ❄️ Schlitten: Wuiiii (Schnee rauscht) / 🏝️ Welle: Platsch!
  schnee() { rauschen(1.6, 5000, 2000, 0.18); },
  welle() { rauschen(1.5, 600, 200, 0.4); },
  wal() { rauschen(1.0, 1500, 3500, 0.2); },
  // 🔥 Feuer: Wuuusch – knister, knister
  feuer() { rauschen(3.0, 900, 250, 0.3); for (let i = 0; i < 14; i++) ton(1500 + Math.random() * 1500, 0.2 + i * 0.2 + Math.random() * 0.1, 0.03, 'square', 0.05); },
  // 🌋 Lava: PLATSCH / blubb
  lavaPlatsch() { rauschen(0.8, 700, 150, 0.45); ton(160, 0, 0.4, 'sine', 0.15, 60); ton(90, 0.3, 0.3, 'sine', 0.12, 140); },
  blubb() { ton(180, 0, 0.18, 'sine', 0.14, 520); },
  // 🤫 Pssst! (Rauschen wie ein Flüstern)
  psst() { rauschen(1.1, 5000, 3500, 0.16); },
  // 🚀 Klopf-klopf an die Glastür, und PLING! (ganz weit weg im All)
  klopf() { ton(180, 0, 0.06, 'square', 0.18, 120); ton(180, 0.18, 0.06, 'square', 0.18, 120); },
  pling() { ton(2093, 0, 0.5, 'sine', 0.12); ton(2637, 0.08, 0.6, 'sine', 0.08); },
  // ✨ Beweis-Aufgabe: hell glitzernder Akkord
  beweis() { [523, 659, 784, 1047, 1319].forEach((h, i) => ton(h, i * 0.07, 0.6, 'triangle', 0.09)); },
  // Plumps in die Grube
  plumps() { ton(320, 0, 0.3, 'sine', 0.3, 60); },
  // Bzzzt! (Blitz)
  zap() { ton(1500, 0, 0.15, 'sawtooth', 0.08, 300); ton(900, 0.08, 0.15, 'square', 0.05, 200); },
  // 8-mal Määäh! (Angsthase)
  angst() {
    for (let i = 0; i < 8; i++) {
      const h = 470 + (i % 3) * 70;
      wackelTon([[0, h], [0.32, h - 80]], i * 0.38, 0.34, 'sawtooth', 0.15, 18, 40);
    }
  },
  // BONK! (Hirtenstab)
  bonk() { ton(650, 0, 0.08, 'square', 0.15, 200); ton(160, 0.02, 0.25, 'sine', 0.35, 60); },
  // Jauuul! (Wolf fliegt)
  jaul() { wackelTon([[0, 900], [0.6, 450]], 0, 0.6, 'sine', 0.2, 8, 30); },
  // ===== Sounds für die Fress-Cutscene =====
  // Wuiiiii! (Ausrutschen, wie eine Lotusflöte)
  rutsch() { ton(300, 0, 0.6, 'sine', 0.2, 1400); },
  // HATSCHI!
  hatschi() { ton(500, 0, 0.12, 'sawtooth', 0.1, 900); ton(1200, 0.5, 0.35, 'sawtooth', 0.25, 80); ton(160, 0.5, 0.4, 'square', 0.15, 40); },
  // Hihihi! (Kichern)
  kichern() { for (let i = 0; i < 6; i++) wackelTon([[0, 700 + (i % 2) * 120], [0.12, 650]], i * 0.18, 0.14, 'sawtooth', 0.1, 30, 50); },
  // POFF! (Platzen)
  poff() { ton(900, 0, 0.08, 'square', 0.15, 200); ton(120, 0, 0.35, 'sine', 0.35, 40); },
  // Fiiiiiuuuu ... (etwas fällt vom Himmel)
  pfeifen() { ton(1600, 0, 0.8, 'sine', 0.15, 400); },
  // KRAWUMM! (Klavier kracht)
  krach() {
    ton(70, 0, 0.6, 'square', 0.3, 30);
    ['C3', 'D#3', 'F#3', 'A3', 'C4', 'D#4'].forEach((n, i) => ton(hz(n), 0.01 * i, 1.2, 'triangle', 0.08));
  },
  // *Schnipp!* (Finger-Schnippen)
  schnipp() { ton(2400, 0, 0.05, 'square', 0.12, 1200); ton(3200, 0.01, 0.03, 'triangle', 0.08); },
  // RUMMS! (Möbelstück landet)
  rumms() { ton(110 + Math.random() * 40, 0, 0.25, 'square', 0.18, 40); ton(600, 0, 0.06, 'triangle', 0.08, 200); },
  // Huuuuu! (Geist)
  huuu() { wackelTon([[0, 350], [0.8, 520], [1.6, 380]], 0, 1.6, 'sine', 0.15, 4, 25); },
  // Bim-Bam der Glocke
  glocke() {
    [0, 0.5].forEach((st, i) => {
      const grund = i ? 660 : 880;
      ton(grund, st, 1.4, 'sine', 0.25);
      ton(grund * 2.4, st, 0.6, 'sine', 0.08);
      ton(grund * 4, st, 0.3, 'sine', 0.04);
    });
  },
};

// ===== Spielzustand =====
let zustand = 'titel';   // 'titel', 'intro', 'spiel', 'treffen', 'ende'
let intro = 0;           // Wie lange das Intro schon läuft
let schafe = [], spieler = null, wolf = null, woelfe = [];
let wolle = [], effekte = [];
let treffen = null, ende = null, nachricht = null;
let glockeGenutzt = false;
let spielerIstWolf = false;
let jagdZ = null;       // 🌕 Werwolf-Jagd: { phase: 'zaehlen' oder 'jagd', t: Zähl-Zeit, rest: Jagd-Zeit } (null = normales Spiel)
let miniSpiel = null;   // Das Mini-Spiel, das gerade offen ist
let zielModus = false;  // Schäfer: Wartet darauf, dass du ein Tier antippst
let sicht = SICHT;      // Wie weit du gerade siehst (im Nebel weniger)
let sabotage = null;    // { art: 'nebel', 'gatter' oder 'fluch', t: Restzeit }
let sabotagePause = 0;
let deko = [];          // Blumen, Tannen, Palmen ...
let partikel = [];      // Funken, Staub, Rauch ...
const schneeflocken = [];
for (let i = 0; i < 70; i++) schneeflocken.push({ x: Math.random() * W, y: Math.random() * H, v: 25 + Math.random() * 40, p: Math.random() * 6 });
let kamera = { x: 0, y: 0 };
let klickZiel = null;
let maus = { x: 0, y: 0 };
let zeit = 0;
const tasten = {};

// ===== Partikel (Funken, Staub, Rauch) =====
// x, y: wo  •  anzahl  •  farben  •  tempo  •  groesse  •  dauer (Sekunden)  •  schwerkraft (minus = steigt auf)
function funken(x, y, anzahl, farben, tempo = 120, groesse = 4, dauer = 0.7, schwerkraft = 0) {
  for (let i = 0; i < anzahl; i++) {
    const w = Math.random() * Math.PI * 2, v = tempo * (0.4 + Math.random() * 0.8);
    const t = dauer * (0.6 + Math.random() * 0.4);
    partikel.push({ x, y, vx: Math.cos(w) * v, vy: Math.sin(w) * v, t, max: t, farbe: zufall(farben), groesse: groesse * (0.6 + Math.random() * 0.8), g: schwerkraft });
  }
}
const RAUCH = ['#e5e5e5', '#c9c9c9', '#ffffff'];
const LILA = ['#c9a0ff', '#ffffff', '#8fd3ff'];
const GOLD = ['#ffd166', '#ffffff', '#ff9f43'];
const BLAU = ['#8fd3ff', '#ffffff', '#4aa8ff'];

// Ein Effekt, der an einem Schaf klebt
function effektAn(ziel, art, dauer, extra = {}) {
  effekte.push({ ziel, art, t: dauer, max: dauer, ...extra });
}

// ===== Karte laden =====
function ladeKarte(nr) {
  KARTE = KARTEN[nr];
  WELT_B = KARTE.breite || 1800; WELT_H = KARTE.hoehe || 1300;   // 🏰
  ORTE = KARTE.orte;
  GLOCKE = { name: 'Glocke', bei: 'bei der Glocke', x: KARTE.treffpunkt.x, y: KARTE.treffpunkt.y };
  baueNav();
  deko = macheDeko();
}

// ===== 🧱 Wände (nur auf Karten mit "waende", z. B. im Raumschiff) =====
const WAND_RADIUS = 18;   // So dick ist ein Schaf (damit es nicht halb in der Wand steckt)
function inWand(x, y, r = WAND_RADIUS) {
  const WD = KARTE.waende;
  if (!WD) return false;
  for (const w of WD) if (x > w.x - r && x < w.x + w.b + r && y > w.y - r && y < w.y + w.h + r) return true;
  return false;
}
function sichtFrei(a, b, r = WAND_RADIUS + 1) {   // Kann man von a gerade nach b laufen (ohne Wand dazwischen)?
  if (!KARTE.waende) return true;
  const n = Math.ceil(dist(a, b) / 12);
  for (let i = 1; i < n; i++) { const k = i / n; if (inWand(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k, r)) return false; }
  return true;
}
function schiebe(s, dx, dy) {   // Bewegen – aber an Wänden entlangrutschen statt durchlaufen
  if (!KARTE.waende || inWand(s.x, s.y)) { s.x += dx; s.y += dy; return; }   // (Steckt man schon drin: raus da!)
  if (!inWand(s.x + dx, s.y)) s.x += dx;
  if (!inWand(s.x, s.y + dy)) s.y += dy;
}

// 👀 Kann a den Punkt b sehen? (Wände sind nicht durchsichtig!)
// 🌊 v75: Über Wasser kann man drübergucken – nur echte Wände versperren die Sicht
let sichtWaendeCache = null, sichtWaendeVon = null;
function sichtWaende() {
  if (sichtWaendeVon !== KARTE.waende) { sichtWaendeVon = KARTE.waende; sichtWaendeCache = KARTE.waende && KARTE.waende.filter(w => !w.wasser); }
  return sichtWaendeCache;
}
function sichtOk(a, b) {
  const WD = sichtWaende();
  if (!WD) return true;
  const dx = b.x - a.x, dy = b.y - a.y;
  for (const w of WD) {
    const t = strahlTrifft(a.x, a.y, dx, dy, w, 2);
    if (t !== null && t < 1) return false;
  }
  return true;
}
// Wo trifft ein Strahl (von x,y in Richtung dx,dy) das Rechteck w? (t = wie viele "Richtungen" weit, oder null)
function strahlTrifft(x, y, dx, dy, w, schrumpf = 0) {
  const x0 = w.x + schrumpf, x1 = w.x + w.b - schrumpf, y0 = w.y + schrumpf, y1 = w.y + w.h - schrumpf;
  let tmin = -Infinity, tmax = Infinity;
  if (Math.abs(dx) < 1e-9) { if (x < x0 || x > x1) return null; }
  else { let a = (x0 - x) / dx, b = (x1 - x) / dx; if (a > b) [a, b] = [b, a]; tmin = Math.max(tmin, a); tmax = Math.min(tmax, b); }
  if (Math.abs(dy) < 1e-9) { if (y < y0 || y > y1) return null; }
  else { let a = (y0 - y) / dy, b = (y1 - y) / dy; if (a > b) [a, b] = [b, a]; tmin = Math.max(tmin, a); tmax = Math.min(tmax, b); }
  if (tmax < tmin || tmax <= 0 || tmin <= 0) return null;   // (Steht man drin, zählt es nicht)
  return tmin;
}
// Das Sicht-Vieleck: Strahlen in alle Richtungen, bis sie eine Wand treffen
function sichtVieleck(px, py, weite) {
  const winkel = [];
  for (let k = 0; k < 120; k++) winkel.push(k / 120 * Math.PI * 2);
  for (const w of sichtWaende()) for (const [ex, ey] of [[w.x, w.y], [w.x + w.b, w.y], [w.x, w.y + w.h], [w.x + w.b, w.y + w.h]]) {
    if (Math.hypot(ex - px, ey - py) > weite + 200) continue;
    const a = Math.atan2(ey - py, ex - px); winkel.push(a - 0.002, a + 0.002);   // Genau an den Ecken vorbei
  }
  winkel.sort((a, b) => a - b);
  return winkel.map(a => {
    const dx = Math.cos(a), dy = Math.sin(a);
    let t = weite;
    for (const w of sichtWaende()) { const h = strahlTrifft(px, py, dx, dy, w); if (h !== null && h + 28 < t) t = h + 28; }   // (+28: die Vorderseite der Wand sieht man noch)
    return { x: px + dx * t, y: py + dy * t };
  });
}

// 🗺️ Weg finden: Die Welt wird in kleine Kästchen geteilt, und wir suchen den Weg von Kästchen zu Kästchen
const NAV_ZELLE = 25;
let navGitter = null;
function baueNav() {
  navGitter = null;
  if (!KARTE.waende) return;
  const nx = Math.ceil(WELT_B / NAV_ZELLE), ny = Math.ceil(WELT_H / NAV_ZELLE), frei = new Uint8Array(nx * ny);
  for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
    const cx = (x + 0.5) * NAV_ZELLE, cy = (y + 0.5) * NAV_ZELLE;
    frei[y * nx + x] = cx > 50 && cx < WELT_B - 50 && cy > 60 && cy < WELT_H - 50 && !inWand(cx, cy, WAND_RADIUS + 3) ? 1 : 0;
  }
  navGitter = { nx, ny, frei };
}
function navZelle(p) {   // Das nächste freie Kästchen bei p
  const G = navGitter, x0 = Math.floor(p.x / NAV_ZELLE), y0 = Math.floor(p.y / NAV_ZELLE);
  for (let r = 0; r < 6; r++) for (let y = y0 - r; y <= y0 + r; y++) for (let x = x0 - r; x <= x0 + r; x++) {
    if (Math.max(Math.abs(x - x0), Math.abs(y - y0)) !== r || x < 0 || y < 0 || x >= G.nx || y >= G.ny) continue;
    if (G.frei[y * G.nx + x]) return y * G.nx + x;
  }
  return -1;
}
function findeWeg(a, b) {
  const G = navGitter, start = navZelle(a), ziel = navZelle(b);
  if (start < 0 || ziel < 0) return null;
  const vorher = new Int32Array(G.nx * G.ny).fill(-1), schlange = [ziel];
  vorher[ziel] = ziel;
  for (let k = 0; k < schlange.length && vorher[start] < 0; k++) {   // Vom Ziel aus rückwärts suchen
    const c = schlange[k], cx = c % G.nx, cy = (c - cx) / G.nx;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const x = cx + dx, y = cy + dy;
      if (x < 0 || y < 0 || x >= G.nx || y >= G.ny) continue;
      const n = y * G.nx + x;
      if (vorher[n] >= 0 || !G.frei[n]) continue;
      if (dx && dy && (!G.frei[cy * G.nx + x] || !G.frei[y * G.nx + cx])) continue;   // Nicht um Ecken schneiden
      vorher[n] = c; schlange.push(n);
    }
  }
  if (vorher[start] < 0) return null;
  const pfad = [];
  for (let c = start; c !== ziel; c = vorher[c]) pfad.push({ x: (c % G.nx + 0.5) * NAV_ZELLE, y: (Math.floor(c / G.nx) + 0.5) * NAV_ZELLE });
  pfad.push({ x: b.x, y: b.y });
  return pfad;
}
function naechsterSchritt(s, z) {   // Wohin muss s als Nächstes laufen, um zu z zu kommen? (Um die Wände herum)
  if (!navGitter || sichtFrei(s, z)) { s.nav = null; return z; }
  let n = s.nav;
  if (!n || n.zx !== z.x || n.zy !== z.y || zeit - n.zeit > 2.5 || zeit < n.zeit) n = s.nav = { zx: z.x, zy: z.y, zeit, pfad: findeWeg(s, z) || [z], i: 0 };
  while (n.i < n.pfad.length - 1 && (dist(s, n.pfad[n.i]) < 10 || sichtFrei(s, n.pfad[n.i + 1]))) n.i++;
  return n.pfad[n.i];
}

function abstandZurLinie(p, a, b) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const t = begrenzt(((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy), 0, 1);
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

// Ist hier Platz für einen Baum? (nicht auf Wegen und Orten)
// 🚀🌊 Eine "Station" (Raumschiff oder Tiefsee): Schächte mit Gitter und eine Luftschleuse statt Gatter
function station() { return !!(KARTE && (KARTE.weltall || KARTE.tiefsee)); }
function freierPlatz(p) {
  if (inWand(p.x, p.y, 60)) return false;
  if (KARTE.gruben.some(g => dist(p, g) < 90)) return false;
  if (dist(p, GLOCKE) < 200 || dist(p, KARTE.laterne) < 110 || dist(p, KARTE.gatter) < 160) return false;
  for (const o of ORTE) {
    if (dist(p, { x: o.x, y: o.y - 90 }) < 220) return false;
    if (abstandZurLinie(p, GLOCKE, o) < 50) return false;
  }
  return true;
}

function macheDeko() {
  const d = [];
  const punkte = (anzahl, farben) => {
    for (let i = 0; i < anzahl; i++) d.push({ art: 'punkt', x: Math.random() * WELT_B, y: Math.random() * WELT_H, f: zufall(farben) });
  };
  if (KARTE.deko === 'blumen') punkte(220, ['#fff', '#ffe066', '#ff9ecf', '#c9a0ff']);
  if (KARTE.deko === 'tannen') punkte(80, ['#cfe0ee', '#b9cfe2']);
  if (KARTE.deko === 'palmen') punkte(100, ['#fff5e6', '#f7c6c6', '#fde2b8']);
  if (KARTE.deko === 'dschungel') {   // 🌋 Dschungel mit Palmen, glühenden Lavasteinen und Lava-Spalten im Boden
    punkte(160, ['#2f5f28', '#6fa84a', '#ffd23f', '#ff7a1f']);
    const sachen = [];
    const sachenZahl = Math.min(60, Math.round(34 * (WELT_B * WELT_H) / (1800 * 1300)));   // (Große Karten: mehr Dschungel)
    for (let v = 0; v < 6000 && sachen.length < sachenZahl; v++) {
      const p = { x: 90 + Math.random() * (WELT_B - 180), y: 140 + Math.random() * (WELT_H - 220) };
      if (!freierPlatz(p) || !sachen.every(b => dist(b, p) > 75)) continue;
      const art = sachen.length < Math.round(sachenZahl / 4) ? 'spalte' : (sachen.length % 3 === 0 ? 'lavastein' : 'palmen');
      sachen.push({ art, x: p.x, y: p.y, g: 0.8 + Math.random() * 0.5, w: Math.random() * Math.PI, l: 70 + Math.random() * 50 });
    }
    sachen.sort((a, b) => (a.art === 'spalte' ? -1e5 : a.y) - (b.art === 'spalte' ? -1e5 : b.y));   // Spalten zuerst (die liegen flach am Boden)
    d.push(...sachen);
  }
  if (KARTE.deko === 'raumschiff') {   // 🚀 Nieten im Metallboden und ein paar Kisten
    for (let x = 30; x < WELT_B; x += 60) for (let y = 30; y < WELT_H; y += 60) d.push({ art: 'punkt', x: x - 1, y: y - 1, f: '#8a93a3' });
    const kisten = [];
    const kistenZahl = Math.min(24, Math.round(16 * (WELT_B * WELT_H) / (1800 * 1300)));   // (Große Karten: mehr Kisten)
    for (let v = 0; v < 6000 && kisten.length < kistenZahl; v++) {
      const p = { x: 120 + Math.random() * (WELT_B - 240), y: 160 + Math.random() * (WELT_H - 260) };
      const oben = { x: p.x, y: p.y - 30 };   // (Kisten sind hoch – nicht auf die Wege stellen)
      if (freierPlatz(p) && ORTE.every(o => abstandZurLinie(oben, GLOCKE, o) > 65) && kisten.every(b => dist(b, p) > 90)) kisten.push({ art: 'kiste', x: p.x, y: p.y, g: 0.8 + Math.random() * 0.4, f: zufall(['#e0a030', '#4a90d9', '#9b59b6', '#3fb37f']) });
    }
    kisten.sort((a, b) => a.y - b.y);
    d.push(...kisten);
  }
  if (KARTE.deko === 'tiefsee') {   // 🌊 Sand, Muschelchen, Seetang und Korallen
    punkte(260, ['#d9c9a3', '#c2b28a', '#ffc6d9', '#ffffff']);
    const pfl = [];
    const pflZahl = Math.min(36, Math.round(18 * (WELT_B * WELT_H) / (1800 * 1300)));   // (Große Karten: mehr Pflanzen)
    for (let v = 0; v < 6000 && pfl.length < pflZahl; v++) {
      const p = { x: 120 + Math.random() * (WELT_B - 240), y: 160 + Math.random() * (WELT_H - 260) };
      const oben = { x: p.x, y: p.y - 30 };
      if (freierPlatz(p) && ORTE.every(o => abstandZurLinie(oben, GLOCKE, o) > 65) && pfl.every(b => dist(b, p) > 90)) pfl.push({ art: pfl.length % 3 ? 'seetang' : 'koralle', x: p.x, y: p.y, g: 0.8 + Math.random() * 0.4, f: zufall(['#ff6b9d', '#ff8a5c', '#c77dff', '#ffd166']) });
    }
    pfl.sort((a, b) => a.y - b.y);
    d.push(...pfl);
  }
  if (KARTE.deko === 'burg') {   // 🏰 Steinchen, Gänseblümchen und Fässer
    punkte(500, ['#7a7466', '#a59e8e', '#ffffff', '#ffe066']);
    const faesser = [];
    for (let v = 0; v < 4000 && faesser.length < 22; v++) {
      const p = { x: 120 + Math.random() * (WELT_B - 240), y: 160 + Math.random() * (WELT_H - 260) };
      if (freierPlatz(p) && faesser.every(b => dist(b, p) > 110)) faesser.push({ art: 'fass', x: p.x, y: p.y, g: 0.8 + Math.random() * 0.35 });
    }
    faesser.sort((a, b) => a.y - b.y);
    d.push(...faesser);
  }
  if (KARTE.requisiten) {   // 🌾 v71: Heuballen, Kürbisse, Hühner …
    const sachen = [];
    for (const [art, anzahl, x0, y0, x1, y1] of KARTE.requisiten) {
      let n = 0;
      for (let v = 0; v < 600 && n < anzahl; v++) {
        const p = { x: x0 + Math.random() * (x1 - x0), y: y0 + Math.random() * (y1 - y0) };
        if (!freierPlatz(p) || inWand(p.x, p.y, art === 'obstbaum' ? 60 : 40) || !sachen.every(b => dist(b, p) > (art === 'huhn' ? 40 : 75))) continue;
        sachen.push({ art, req: true, x: p.x, y: p.y, g: 0.85 + Math.random() * 0.3 }); n++;
      }
    }
    sachen.sort((a, b) => a.y - b.y);
    d.push(...sachen);
  }
  if (KARTE.deko === 'tannen' || KARTE.deko === 'palmen') {
    const baeume = [];
    const flaeche = (WELT_B * WELT_H) / (1800 * 1300);   // (Große Karten: mehr Bäume)
    for (let v = 0; v < 6000 && baeume.length < Math.round((KARTE.deko === 'tannen' ? 40 : 26) * flaeche); v++) {
      const p = { x: 90 + Math.random() * (WELT_B - 180), y: 140 + Math.random() * (WELT_H - 220) };
      if (freierPlatz(p) && baeume.every(b => dist(b, p) > 70)) baeume.push({ art: KARTE.deko, x: p.x, y: p.y, g: 0.8 + Math.random() * 0.5 });
    }
    baeume.sort((a, b) => a.y - b.y);
    d.push(...baeume);
  }
  return d;
}

function macheSchaf(name, farbe, istSpieler) {
  return {
    name, farbe, istSpieler, istWolf: false, lebt: true,
    x: 0, y: 0, richtung: 1, phase: 0, laeuft: false,
    aufgaben: [], alleAufgaben: [], gesamt: 0, erledigt: 0,
    ziel: null, warte: 0, amOrt: null, letzterOrt: GLOCKE,
    verdacht: null, cooldown: 0, jagt: null,
    aufgabeAktiv: null, aufgabeT: 0,
    rolle: 'normal', faehigkeit: 8, sprint: 0, unsichtbar: 0, verkleidet: null,
    inGrube: null, grubenPlan: null, meldet: false,
    sicher: new Map(),   // ✨ Wen hat dieses Schaf bei einer Beweis-Aufgabe gesehen? (Schaf → Ort-Nummer)
    geschuetzt: false, geruch: null, schnupperZeit: 20 + Math.random() * 20,
  };
}

function neuesSpiel() {
  partikel = [];
  zielModus = false;
  ladeKarte(kartenNr);
  sabotage = null; sabotagePause = 30; sicht = SICHT;
  schafe = []; wolle = []; effekte = []; dashSpuren = []; alarmMeldung = null; verhoerAnzeige = null; kopien = []; notizOffen = false; treffenPopup = null;
  treffen = null; ende = null; klickZiel = null; miniSpiel = null;
  glockeGenutzt = false;
  beweisWahl = null; geschenkAnzeige = null; meinTreffenPaket = null; verkleidWahl = false;

  // Bist du diesmal ein Schaf oder ein Wolf? (Bei mehr Wölfen öfter!)
  const test = entwicklerRolle();
  const wolfChance = 1 - Math.pow(1 - WOLF_CHANCE, E.woelfe);
  spielerIstWolf = test ? (test === 'wolf' || WOLF_ROLLEN.includes(test)) : Math.random() < wolfChance;

  spieler = macheSchaf(mp.aktiv ? MP_HOST_NAME : 'Du', '#ffffff', true);   // Im Multiplayer brauchst du einen echten Namen
  if (!spielerIstWolf) {
    spieler.aufgaben = mischen(ORTE.map((o, i) => i)).slice(0, 5);
    spieler.alleAufgaben = [...spieler.aufgaben];
    spieler.gesamt = 5;
  }
  schafe.push(spieler);

  const anzahlTiere = E.schafe + E.woelfe;   // alle zusammen, mit dir
  for (let i = 0; i < anzahlTiere - 1; i++) {
    const s = macheSchaf(NAMEN[i], FARBEN[i], false);
    const anzahl = spielerIstWolf ? 5 : 4;   // Gegen dich als Wolf haben die Schafe mehr zu tun
    s.aufgaben = mischen(ORTE.map((o, i) => i)).slice(0, anzahl);
    s.gesamt = anzahl;
    schafe.push(s);
  }

  for (const s of schafe) s.outfit = s.istSpieler ? meinOutfit() : zufallsOutfit();   // 🛍️ Wer trägt was?
  kosmetikRundeNeu();
  // Wölfe auslosen
  const bots = mischen(schafe.filter(s => !s.istSpieler));
  woelfe = spielerIstWolf ? [spieler, ...bots.slice(0, E.woelfe - 1)] : bots.slice(0, E.woelfe);
  for (const w of woelfe) {
    w.istWolf = true;
    w.cooldown = w.istSpieler ? 10 : 11 + Math.random() * 3;
    w.rolle = (w.istSpieler && WOLF_ROLLEN.includes(test)) ? test : (E.wolfRollen ? zufall(WOLF_ROLLEN) : 'wolf');
  }
  wolf = woelfe[0];

  // Rollen für die Schafe verteilen
  if (E.anzahl) rollenGenauVerteilen(test);   // 🎭 Eigenes Spiel: genau so viele, wie eingestellt
  else {
  const binZiege = test ? test === 'ziege' : E.ziege && !spielerIstWolf && Math.random() < ZIEGE_CHANCE;
  let rollenUebrig = E.rollen;
  // Jede Rolle 3-mal im Topf, nur den Schäfer gibt es höchstens einmal
  const ohneSchaefer = SCHAF_ROLLEN.filter(r => r !== 'schaefer');
  const vorrat = mischen([...ohneSchaefer, ...ohneSchaefer, ...ohneSchaefer, 'schaefer']);
  if (!spielerIstWolf) {
    if (binZiege) spieler.rolle = 'ziege';
    else if (SCHAF_ROLLEN.includes(test)) spieler.rolle = test;
    else if (rollenUebrig > 0 || test === 'schaf') spieler.rolle = zufall(SCHAF_ROLLEN);
    if (SCHAF_ROLLEN.includes(spieler.rolle)) rollenUebrig--;
    if (spieler.rolle === 'schaefer') vorrat.splice(vorrat.indexOf('schaefer'), 1);
  }
  // Wenn du nicht die Ziege bist, ist manchmal ein anderes Schaf die Ziege
  let ziegeFrei = E.ziege && !binZiege && Math.random() < 0.5;
  for (const s of mischen(schafe.filter(x => !x.istSpieler && !x.istWolf))) {
    if (ziegeFrei) { s.rolle = 'ziege'; ziegeFrei = false; }
    else if (rollenUebrig > 0) { s.rolle = vorrat.pop(); rollenUebrig--; }
  }
  // 🦅 Manchmal gibt es einen Geier (neutral, wie die Ziege)
  const herdeGross = schafe.filter(x => !x.istWolf).length >= 5;
  if (test === 'geier' && !spielerIstWolf) spieler.rolle = 'geier';
  else if (E.ziege && herdeGross && !test && !spielerIstWolf && spieler.rolle !== 'ziege' && Math.random() < GEIER_DU_CHANCE) spieler.rolle = 'geier';
  if (spieler.rolle !== 'geier' && E.ziege && herdeGross && Math.random() < GEIER_CHANCE) {
    const kandidat = zufall(schafe.filter(x => !x.istSpieler && !x.istWolf && x.rolle !== 'ziege'));
    if (kandidat) kandidat.rolle = 'geier';
  }
  }
  // Ziege und Schäfer haben keine Aufgaben
  for (const s of schafe) {
    if (s.rolle === 'ziege' || s.rolle === 'schaefer' || s.rolle === 'geier') { s.aufgaben = []; s.alleAufgaben = []; s.gesamt = 0; }
    s.geierWolle = 0;
  }
  botsBeschuetzen();
  jagdZ = null;
  if (E.jagd) jagdVorbereiten(test);
  else if (E.sns) snsVorbereiten();   // 🎭

  alleZurGlocke();
  if (mp.rolle === 'host') mpSpielStart();   // Multiplayer: Gäste übernehmen Schafe
  zustand = 'intro';
  intro = 0;
}

// 🎭 Eigenes Spiel: Rollen genau nach Anzahl verteilen
function rollenGenauVerteilen(test) {
  const topf = (liste, n) => {   // Jede Rolle so oft in den Topf, wie eingestellt – dann auslosen
    const t = [];
    for (const r of liste) for (let i = 0; i < (E.anzahl[r] || 0); i++) t.push(r);
    return mischen(t).slice(0, n);
  };
  const wr = topf(WOLF_ROLLEN, woelfe.length);
  mischen([...woelfe]).forEach((w, i) => { w.rolle = wr[i] || 'wolf'; });
  const herde = mischen(schafe.filter(s => !s.istWolf));
  const sr = topf([...SCHAF_ROLLEN, 'ziege', 'geier'], herde.length);
  herde.forEach((s, i) => { s.rolle = sr[i] || 'normal'; });
  // 🛠️ Entwickler-Modus: deine Rolle trotzdem fest
  if (test && spielerIstWolf && WOLF_ROLLEN.includes(test)) spieler.rolle = test;
  if (test && !spielerIstWolf && (SCHAF_ROLLEN.includes(test) || test === 'ziege' || test === 'geier')) spieler.rolle = test;
  if (test === 'schaf') spieler.rolle = 'normal';
}

// ===== 🎭 SNS – Shift and Seek (Fan-Modus, Idee von Tobias) =====
// Wie die Werwolf-Jagd – aber der Fänger ist ein GESTALTWANDLER: Er sieht aus wie ein normales Schaf
// und wechselt immer wieder seine Gestalt! Findet den Doppelgänger, bevor er euch fängt.
const SNS_WANDEL = 12;       // Alle so viele Sekunden: neue Gestalt!
const SNS_Q_PAUSE = 6;       // Als Spieler-Gestaltwandler: Q = sofort neue Gestalt (dann so lange warten)
const snsAn = () => !!(jagdZ && jagdZ.sns);
const lampenModus = () => !!(jagdZ && !jagdZ.sns);   // 🔦 Dunkel mit Taschenlampe gibt's nur bei der Werwolf-Jagd
const alsWerwolf = s => !!(jagdZ && s.istWolf && jagdZ.phase === 'jagd' && (!jagdZ.sns || jagdZ.finale));   // (Bei SNS erst im Finale!)
const jaegerName = () => snsAn() ? 'Gestaltwandler' : 'Werwolf';
function snsWandeln(w, still) {   // 💨 PUFF – neue Gestalt!
  if (!snsAn() || jagdZ.phase !== 'jagd' || jagdZ.finale || !w || !w.lebt) return;
  const alt = w.verkleidet ? w.verkleidet.als : null;
  const andere = schafe.filter(s => s.lebt && !s.istWolf && s !== alt);
  if (!andere.length) return;
  const als = zufall(andere);
  w.verkleidet = { als, t: SNS_WANDEL };
  w.snsPause = SNS_Q_PAUSE;
  if (!still && (w === spieler || dist(w, spieler) < sicht + 30)) { funken(w.x, w.y, 25, RAUCH, 90, 10, 0.8, -60); sound.plopp(); }
  if (w === spieler) zeigeNachricht(`🎭 PUFF! Du siehst jetzt aus wie ${als.name}!`, 2);
  else if (w.mensch) mpNachrichtAn(w, `🎭 PUFF! Du siehst jetzt aus wie ${als.name}!`);
}
function snsUpdate(dt) {   // (Nur Gastgeber / Einzelspieler)
  if (!snsAn() || jagdZ.phase !== 'jagd') return;
  for (const w of woelfe) {
    if (!w.lebt) continue;
    if (w.snsPause > 0) w.snsPause -= dt;
    if (jagdZ.finale) { w.verkleidet = null; continue; }   // 🔥 Im Finale zeigt er sein wahres Gesicht!
    if (w.verkleidet) w.verkleidet.t -= dt;
    if (!w.verkleidet || w.verkleidet.t <= 0 || !w.verkleidet.als.lebt) snsWandeln(w);
  }
}
function snsQ() {   // Spieler-Gestaltwandler drückt Q
  if (jagdZ.phase !== 'jagd') { zeigeNachricht('🙈 Erst fertig zählen!', 1.5); return; }
  if (jagdZ.finale) { zeigeNachricht('🔥 Im Finale kannst du dich nicht mehr verwandeln!', 2); return; }
  if (spieler.snsPause > 0) { zeigeNachricht(`Noch ${Math.ceil(spieler.snsPause)} Sekunden warten ...`, 1.5); return; }
  if (mp.rolle === 'gast') { mpSende({ t: 'snsWandeln' }); spieler.snsPause = SNS_Q_PAUSE; return; }
  snsWandeln(spieler);
}
const SNS_VERWANDLUNG = 20;
const SNS_COOLDOWN = 5;       // 🎭 So lange musst du im SNS-Match warten, bis du dich neu verwandeln kannst   // 🎭 So lange hält eine Verwandlung im SNS-Match (dann PUFF!)
// 🎭 SNS-Match: Ist das hier erlaubt? (Nur fressen, wen du gerade spielst!)
const snsMatch = () => !!(E.sns && !jagdZ);
const snsDarfFressen = (w, o) => !snsMatch() || !!(w.verkleidet && w.verkleidet.als === o);
function snsVorbereiten() {   // Alle Wölfe sind Gestaltwandler – und ALLE Schafe sind Mäh-genieure 🪛
  for (const w of woelfe) w.rolle = 'verkleider';
  for (const x of schafe) {
    if (x.istWolf) continue;
    x.rolle = 'maehneur';
    if (!x.gesamt) { x.aufgaben = mischen(ORTE.map((o, i) => i)).slice(0, 5); x.alleAufgaben = [...x.aufgaben]; x.gesamt = 5; x.erledigt = 0; }   // (Ziege/Geier hatten keine Aufgaben)
  }
  sabotage = null; sabotagePause = 1e9;
  glockeGenutzt = true;   // 🔔 Keine Glocke – im SNS-Match gibt es gar keine Treffen!
}
function snsMatchUpdate(dt) {   // 🔔 Die Glocke bleibt im SNS-Match immer aus (Gastgeber / Einzelspieler)
  if (!snsMatch() || mp.rolle === 'gast') return;
  glockeGenutzt = true;   // (Bleibt aus!)
}
function snsHinweis() {   // Oben in der Mitte: Wen darfst du gerade fressen?
  if (!snsMatch() || zustand !== 'spiel' || !spielerIstWolf || !spieler.lebt || miniSpiel) return;
  const v = spieler.verkleidet && spieler.verkleidet.als.lebt ? spieler.verkleidet.als : null;
  const t = v ? `🎭 Du bist ${v.name} (noch ${Math.max(0, Math.ceil(spieler.verkleidet.t))} s) – nur ${v.name} kannst du fressen!` : '🎭 Drück Q und verwandle dich – dann kannst du das Schaf fressen!';
  ctx.fillStyle = 'rgba(40,10,50,0.85)'; rundesRechteck(W / 2 - 230, 60, 460, 30, 10); ctx.fill();
  text(t, W / 2, 75, 14, v ? '#ffb3e6' : '#ffd166', 'center', false);
}
function starteSNS() {
  E = { ...STANDARD, sns: true, verkleidung: SNS_VERWANDLUNG, pause_verkleider: SNS_COOLDOWN };   // (Gedrosselt: Die Verwandlung hält nur kurz!)
  try { localStorage.setItem('schafspelz-karte', String(kartenNr)); } catch (e) { /* egal */ }
  neuesSpiel();
}

// ===== 🌕 Werwolf-Jagd =====
function jagdVorbereiten(test) {
  // Keine Aufgaben, keine Rollen, keine Sabotage – nur Wegrennen!
  for (const s of schafe) {
    s.istWolf = false; s.rolle = 'normal'; s.cooldown = 0; s.grubenUebrig = JAGD_GRUBEN_SPRUENGE;
    s.aufgaben = mischen(ORTE.map((o, i) => i)).slice(0, JAGD_AUFGABEN); s.alleAufgaben = [...s.aufgaben]; s.gesamt = JAGD_AUFGABEN; s.erledigt = 0;
  }
  // Wer ist der Werwolf? Am liebsten ein echter Spieler (du oder ein Mitspieler)
  const menschen = [0, ...[...mp.andere.values()].map(g => g.nr).filter(n => n > 0 && n < schafe.length)];
  let w;
  if (test === 'werwolf' || test === 'wolf') w = spieler;
  else if (test) w = zufall(schafe.filter(s => !s.istSpieler));
  else w = Math.random() < (mp.aktiv ? 0.7 : WOLF_CHANCE) ? schafe[zufall(menschen)] : zufall(schafe.filter(s => !s.istSpieler));
  w.istWolf = true; w.rolle = 'werwolf';
  w.aufgaben = []; w.alleAufgaben = []; w.gesamt = 0;   // Der Werwolf hat keine Aufgaben – er jagt!
  woelfe = [w]; wolf = w;
  spielerIstWolf = spieler.istWolf;
  sabotage = null; sabotagePause = 1e9;
  jagdZ = { phase: 'zaehlen', t: JAGD_ZAEHLEN, rest: JAGD_ZEIT, sns: !!E.sns };
}
function werwolfVerwandeln() {   // Die Zeit ist um: Das Schaf wird zum Werwolf! AUUUH!
  jagdZ.phase = 'jagd';
  sound.wolf(); sound.knurren();
  if (wolf) { funken(wolf.x, wolf.y, 40, ['#4b4453', '#ff2a2a', '#ffd166'], 200, 6, 1, -30); effektAn(wolf, 'icon', 2, { text: '🌕' }); }
  if (jagdZ.sns) {   // 🎭 SNS: PUFF – er sieht aus wie eins von euch!
    if (mp.rolle !== 'gast') for (const w of woelfe) snsWandeln(w, true);
    zeigeNachricht(spielerIstWolf ? '🎭 Du bist der GESTALTWANDLER! Du siehst aus wie ein Schaf – schleich dich an! (Q = neue Gestalt)' : '🎭 PUFF! Der Gestaltwandler sieht jetzt aus wie EINER VON EUCH! Achtung vor Doppelgängern!', 4.5);
    return;
  }
  zeigeNachricht(spielerIstWolf ? '🌕 AUUUH! Du bist jetzt ein WERWOLF! Fang sie alle!' : '🌕 AUUUH! Der Werwolf ist erwacht! LAUF!', 3.5);
}
// 🔥 FINALE JAGD: Die letzten 30 Sekunden!
let jagdBlitz = 0;
function finaleStart() {
  jagdZ.finale = true; jagdZ.witterung = JAGD_WITTERUNG;
  jagdBlitz = 1;
  musikNaechste = 0;   // Sofort die Finale-Musik!
  sound.wolf(); sound.alarm();
  if (wolf) funken(wolf.x, wolf.y, 50, ['#ff2a2a', '#ff9f43', '#ffd166'], 240, 6, 1.2, -40);
  if (jagdZ.sns) { for (const w of woelfe) w.verkleidet = null; zeigeNachricht(spielerIstWolf ? '🔥 FINALE! Deine Verkleidung platzt – du wirst zum Werwolf und witterst alle! 👃' : '🔥 FINALE! Der Gestaltwandler zeigt sein WAHRES GESICHT! LAUF!', 4); return; }
  zeigeNachricht(spielerIstWolf ? '🔥 FINALE JAGD! Du wirst schneller und wittert alle Schafe! 👃' : '🔥 FINALE JAGD! Der Werwolf wittert euch – LAUF!', 4);
}
function finaleUpdate(dt) {   // (Läuft beim Gastgeber UND bei den Gästen)
  if (jagdBlitz > 0) jagdBlitz = Math.max(0, jagdBlitz - dt * 0.8);
  if (!jagdZ || zustand !== 'spiel') return;
  if (jagdZ.witterung > 0) jagdZ.witterung -= dt;
  if (jagdZ.phase === 'jagd' && !jagdZ.finale && jagdZ.rest <= JAGD_FINALE) finaleStart();
}
const wittert = () => !!(jagdZ && jagdZ.finale && jagdZ.witterung > 0);
function zeichneWitterung() {   // 👃 Der Werwolf riecht alle Schafe: rote Ringe (oder Pfeile am Rand)
  if (!wittert() || !spielerIstWolf || zustand !== 'spiel') return;
  const puls = 0.6 + Math.sin(zeit * 10) * 0.4;
  for (const s of schafe) {
    if (!s.lebt || s.istWolf || s.inGrube != null) continue;
    if (d3Aktiv()) continue;
    const x = s.x - kamera.x, y = s.y - kamera.y;
    if (x > 20 && x < W - 20 && y > 20 && y < H - 20) {
      ctx.strokeStyle = `rgba(255,50,50,${puls})`; ctx.lineWidth = 4;
      ellipse(x, y, 34, 28); ctx.stroke();
      text('👃', x, y - 44, 18, '#fff', 'center', false);
    } else {   // Außerhalb vom Bild: Pfeil am Rand
      const a = Math.atan2(y - H / 2, x - W / 2);
      const px = begrenzt(W / 2 + Math.cos(a) * 1000, 30, W - 30), py = begrenzt(H / 2 + Math.sin(a) * 1000, 30, H - 30);
      ctx.save(); ctx.translate(px, py); ctx.rotate(a);
      ctx.fillStyle = `rgba(255,50,50,${puls})`; dreieck(16, 0, -10, -11, -10, 11);
      ctx.restore();
    }
  }
  if (d3Aktiv()) {   // In 3D: Pfeil zum nächsten Schaf
    const z = schafe.filter(s => s.lebt && !s.istWolf && s.inGrube == null).sort((a, b) => dist(a, spieler) - dist(b, spieler))[0];
    if (z) d3Pfeil(z, '#ff4d4d', `👃 ${z.name} ist da lang!`);
  }
}

function jagdAufgabeGeschafft(s) {   // ⏩ Eine Aufgabe geschafft: Die Sonne geht früher auf!
  if (!jagdZ) return;
  jagdZ.rest = Math.max(1, jagdZ.rest - JAGD_AUFGABE_ZEIT);
  const t = `⏩ ${s === spieler ? 'Du hast' : s.name + ' hat'} eine Aufgabe geschafft: Sonnenaufgang ${JAGD_AUFGABE_ZEIT} s früher! ☀️`;
  if (s !== spieler) zeigeNachricht(t, 2.5);
  if (mp.rolle === 'host') for (const g of mp.andere.values()) if (g.schaf) mpSendeAn(g, { t: 'nachricht', text: g.schaf === s ? `✅ Geschafft! Sonnenaufgang ${JAGD_AUFGABE_ZEIT} s früher! ☀️` : t });
}
function gefangen(s, w) {   // Der Werwolf hat ein Schaf erwischt → es ist ein Geist
  if (s === spieler) miniSpiel = null;   // (Mitten in der Aufgabe erwischt!)
  s.lebt = false; s.inGrube = null; s.laeuft = false;
  funken(s.x, s.y, 30, ['#ffffff', '#c9c3ff', '#8fd3ff'], 140, 5, 0.9, -40);
  effekte.push({ x: s.x, y: s.y, t: 1.5, max: 1.5, art: 'geist' });
  if (s === spieler || w === spieler || dist(s, spieler) < sicht + 50) sound.haps();
  const rest = schafe.filter(o => o.lebt && !o.istWolf).length;
  const fuer = x => x === s ? `${jagdZ.sns ? '🎭' : '🌕'} Der ${jaegerName()} hat dich gefangen! Jetzt bist du ein Geist 👻`
    : x === w ? `😈 Gefangen: ${s.name}! Noch ${rest} ${rest === 1 ? 'Schaf' : 'Schafe'}!`
    : `🌕 ${s.name} wurde gefangen! Noch ${rest} ${rest === 1 ? 'Schaf' : 'Schafe'}!`;
  zeigeNachricht(fuer(spieler), 3);
  if (mp.rolle === 'host') for (const g of mp.andere.values()) if (g.schaf) mpSendeAn(g, { t: 'nachricht', text: fuer(g.schaf) });
}
function jagdUpdate(dt) {
  const J = jagdZ;
  if (J.phase === 'zaehlen') {
    const vorher = Math.ceil(J.t);
    J.t -= dt;
    if (Math.ceil(J.t) !== vorher && J.t > 0 && J.t <= 5) sound.piep();   // 5, 4, 3, 2, 1 ...
    if (J.t <= 0) werwolfVerwandeln();
  } else J.rest -= dt;
  if (miniSpiel) miniUpdate(dt);
  if (spielerIstWolf && J.phase === 'zaehlen') spieler.laeuft = false;   // Augen zu und stillstehen!
  else bewegeSpieler(dt);
  for (const s of schafe) {
    if (s.istSpieler || s.mensch || !s.lebt) continue;
    if (s.istWolf) werwolfBot(s, dt); else fluchtBot(s, dt);
  }
  // Nicht zu lange in der Grube bleiben!
  for (const s of schafe) {
    if (!s.lebt || s.istWolf || s.inGrube == null || zeit - (s.grubeStart ?? zeit) <= JAGD_GRUBE_MAX) continue;
    kletterRaus(s, s.inGrube);
    if (s === spieler) zeigeNachricht('⏰ Zu lange in der Grube! Raus mit dir!', 2.5);
    else if (s.mensch) mpNachrichtAn(s, '⏰ Zu lange in der Grube! Raus mit dir!');
  }
  updateSabotage(dt);   // (Hier nur für die Sicht – Sabotage gibt es bei der Jagd nicht)
  snsUpdate(dt);   // 🎭
  if (J.phase !== 'jagd') return;
  for (const w of woelfe) {
    if (!w.lebt || w.inGrube != null) continue;
    for (const s of schafe) {
      if (!s.lebt || s.istWolf || s.inGrube != null) continue;
      if (zeit - (s.rausZeit ?? -99) < 1) continue;   // Gerade aus der Grube geklettert: 1 Sekunde Schutz
      if (dist(w, s) < JAGD_FANG_ABSTAND) gefangen(s, w);
    }
  }
  const uebrig = schafe.filter(s => s.lebt && !s.istWolf).length;
  if (uebrig === 0) beende('wolf', J.sns ? 'Der Gestaltwandler hat alle Schafe gefangen! 🎭' : 'Der Werwolf hat alle Schafe gefangen! 🌕');
  else if (J.rest <= 0) beende('schafe', `Die Sonne geht auf! ${uebrig} ${uebrig === 1 ? 'Schaf hat' : 'Schafe haben'} überlebt! ☀️`);
}
function fluchtZiel(s, ww) {   // Weg vom Werwolf – und nicht in die Ecke!
  const dx = s.x - ww.x, dy = s.y - ww.y, l = Math.hypot(dx, dy) || 1;
  const rein = p => ({ x: begrenzt(p.x, 70, WELT_B - 70), y: begrenzt(p.y, 80, WELT_H - 70) });
  if (KARTE.waende) {   // 🧱 Mit Wänden: die freie Richtung nehmen, die am weitesten vom Werwolf wegführt
    let best = null, bd = -1;
    for (let k = 0; k < 16; k++) {
      const w = k / 16 * Math.PI * 2, p = rein({ x: s.x + Math.cos(w) * 140, y: s.y + Math.sin(w) * 140 });
      if (inWand(p.x, p.y) || !sichtFrei(s, p)) continue;
      const d = dist(p, ww) + (dx * Math.cos(w) + dy * Math.sin(w)) / l * 40;
      if (d > bd) { bd = d; best = p; }
    }
    if (best) return best;
  }
  const weg = rein({ x: s.x + dx / l * 160, y: s.y + dy / l * 160 });
  if (dist(weg, s) > 80) return weg;
  // In der Ecke: zur Seite ausweichen (auf die Seite, die weiter weg vom Werwolf ist)
  const a = rein({ x: s.x - dy / l * 160, y: s.y + dx / l * 160 }), b = rein({ x: s.x + dy / l * 160, y: s.y - dx / l * 160 });
  return dist(a, ww) > dist(b, ww) ? a : b;
}
function fluchtBot(s, dt) {   // Ein Computer-Schaf bei der Werwolf-Jagd
  const ww = wolf, G = KARTE.gruben;
  if (s.inGrube != null) {   // In der Grube: kurz warten, dann bei der Grube raus, die am weitesten vom Werwolf weg ist
    s.grubeWarte = (s.grubeWarte ?? 2) - dt;
    if (s.grubeWarte <= 0) {
      let best = s.inGrube, bd = -1;
      G.forEach((g, i) => { const d = dist(g, ww); if (d > bd) { bd = d; best = i; } });
      s.inGrube = best; s.x = G[best].x; s.y = G[best].y;
      kletterRaus(s, best); s.ziel = null; s.warte = 0;
    }
    return;
  }
  const gefahr = jagdZ.phase === 'jagd' && ww && ww.lebt && (alsWerwolf(ww) ? dist(s, ww) < 280 : dist(s, ww) < 120 || (ww.jagt === s && dist(s, ww) < 190));   // 🎭 (Den Verwandelten erkennt man erst spät!)
  if (gefahr) {
    s.warte = 0; s.ziel = null; s.amOrt = null;   // Aufgabe abbrechen und weg hier!
    // Eine Grube in der Nähe? Rein da! (Aber nur, wenn der Werwolf nicht näher dran ist)
    const gi = zeit - (s.rausZeit ?? -99) > JAGD_GRUBE_SPERRE && s.grubenUebrig > 0 ? naechsteGrube(s, 170) : null;
    if (gi !== null && dist(G[gi], ww) > dist(G[gi], s) + 20) {
      if (laufeZu(s, G[gi], JAGD_TEMPO_FLUCHT, dt) || dist(s, G[gi]) < 25) { springeInGrube(s, gi); s.grubeWarte = 1.5 + Math.random() * 4; }
      return;
    }
    laufeZu(s, fluchtZiel(s, ww), JAGD_TEMPO_FLUCHT, dt);
    return;
  }
  // Keine Gefahr: Aufgaben machen oder herumlaufen (beim Zählen schnell weit weg!)
  if (s.warte > 0) {
    s.warte -= dt; s.laeuft = false;
    if (s.warte <= 0 && s.amOrt != null) {   // Aufgabe fertig!
      if (s.aufgaben.includes(s.amOrt)) { s.aufgaben = s.aufgaben.filter(i => i !== s.amOrt); s.erledigt++; jagdAufgabeGeschafft(s); }
      s.amOrt = null;
    }
    return;
  }
  if (!s.ziel) {
    if (jagdZ.phase === 'jagd' && s.aufgaben.length && Math.random() < 0.6) { const nr = zufall(s.aufgaben), o = ORTE[nr]; s.ziel = { x: o.x + (Math.random() - 0.5) * 40, y: o.y + (Math.random() - 0.5) * 30, ort: nr }; }
    else s.ziel = { x: 100 + Math.random() * (WELT_B - 200), y: 110 + Math.random() * (WELT_H - 220) };
  }
  if (laufeZu(s, s.ziel, TEMPO_SCHAF * (jagdZ.phase === 'zaehlen' ? 1.4 : 1), dt)) {
    if (s.ziel.ort != null) { s.amOrt = s.ziel.ort; s.warte = 4 + Math.random() * 3; }   // Bei der Aufgabe: ein paar Sekunden arbeiten
    else s.warte = jagdZ.phase === 'zaehlen' ? 0 : 1 + Math.random() * 3;
    s.ziel = null;
  }
}
function werwolfBot(w, dt) {   // Ein Computer-Werwolf jagt das nächste Schaf, das er sieht
  if (jagdZ.phase === 'zaehlen') { w.laeuft = false; return; }
  let z = w.jagt;
  if (z && (!z.lebt || z.inGrube != null || (dist(w, z) > JAGD_LAMPE_WEITE && !wittert()))) z = null;
  if (!z || Math.random() < dt * 0.5) {
    const sichtbar = schafe.filter(s => s.lebt && !s.istWolf && s.inGrube == null && (wittert() || (jagdZ.sns ? dist(s, w) < 420 && sichtOk(w, s) : imLicht(s, w))));   // 🔦 Nur was im Lichtkegel ist! (👃 Im Finale: alle)
    sichtbar.sort((a, b) => dist(a, w) - dist(b, w));
    z = sichtbar[0] || null;
  }
  w.jagt = z;
  if (z) { laufeZu(w, z, (jagdZ.sns && !jagdZ.finale && dist(w, z) > 170 ? TEMPO_SCHAF : JAGD_TEMPO_BOT_WERWOLF) * (jagdZ.finale ? JAGD_FINALE_TEMPO : 1), dt); w.ziel = null; return; }   // 🎭 Erst unauffällig anschleichen, dann LOS!
  if (!w.ziel || laufeZu(w, w.ziel, TEMPO_SCHAF * 1.2, dt)) w.ziel = { x: 100 + Math.random() * (WELT_B - 200), y: 110 + Math.random() * (WELT_H - 220) };   // Herumschnüffeln
}

// 🔦 Ist p im Licht der Taschenlampe von s? (oder ganz nah dran)
function imLicht(p, s = spieler) {
  const dx = p.x - s.x, dy = p.y - s.y, d = Math.hypot(dx, dy);
  if (d > JAGD_LAMPE_WEITE) return false;
  if (!sichtOk(s, p)) return false;   // 🧱 Die Lampe leuchtet nicht durch Wände
  if (d < JAGD_NAH) return true;
  let w = Math.atan2(dy, dx) - (s.blick || 0);
  while (w > Math.PI) w -= Math.PI * 2;
  while (w < -Math.PI) w += Math.PI * 2;
  return Math.abs(w) < JAGD_LAMPE_WINKEL + 0.08;
}
// Wohin schaut (und leuchtet) jedes Tier? Dahin, wohin es zuletzt gelaufen ist
function blickeAktualisieren() {
  for (const s of schafe) {
    if (s.bx === undefined) { s.bx = s.x; s.by = s.y; s.blick = Math.random() * Math.PI * 2; }
    const dx = s.x - s.bx, dy = s.y - s.by;
    if (Math.hypot(dx, dy) > 0.6) {
      let w = Math.atan2(dy, dx) - s.blick;
      while (w > Math.PI) w -= Math.PI * 2;
      while (w < -Math.PI) w += Math.PI * 2;
      s.blick += w * 0.35;   // Die Lampe dreht sich weich mit
    }
    s.bx = s.x; s.by = s.y;
  }
  if (D3.an && d3Aktiv() && spieler) spieler.blick = Math.atan2(-Math.cos(D3.yaw), -Math.sin(D3.yaw));   // In 3D: dahin, wohin du schaust
}
// 📡 Wolf-Detektor (wie bei Among Us): 0 = Werwolf weit weg, 1 = ganz nah!
function wolfNaehe() {
  if (!jagdZ || jagdZ.phase !== 'jagd' || !wolf || spielerIstWolf || !spieler.lebt) return 0;
  return begrenzt((DETEKTOR_WEITE - dist(spieler, wolf)) / (DETEKTOR_WEITE - 90), 0, 1);
}
let herzT = 0;
function detektorUpdate(dt) {   // Bumm-bumm ... je näher, desto schneller!
  const n = zustand === 'spiel' ? wolfNaehe() : 0;
  if (n < 0.1) { herzT = 0; return; }
  herzT -= dt;
  if (herzT <= 0) {
    herzT = 1.3 - n * 0.95;
    ton(58, 0, 0.13, 'sine', 0.12 + n * 0.3); ton(52, 0.17, 0.13, 'sine', 0.08 + n * 0.22);
  }
}
// 🎵 Musik: Der Werwolf hört gruselige Jagd-Musik, die Schafe leise Schleich-Musik
let musikNaechste = 0, musikTakt = 0;
function musikUpdate() {
  if (!audio || !tonAn || !jagdZ || zustand !== 'spiel') { musikNaechste = 0; return; }
  const jetzt = audio.currentTime;
  if (musikNaechste < jetzt) musikNaechste = jetzt + 0.05;
  if (musikNaechste - jetzt > 0.25) return;   // Immer nur einen Takt im Voraus planen
  const t = musikNaechste - jetzt, k = musikTakt++;
  const schnell = jagdZ.phase === 'jagd' && jagdZ.rest < 30 ? 0.8 : 1;   // Am Ende wird's schneller!
  const leise = spieler.lebt ? 1 : 0.5;
  let dauer;
  if (jagdZ.finale && jagdZ.phase === 'jagd') {   // 🔥 FINALE-MUSIK: schnell, laut, gefährlich! (für alle)
    const schlag = 0.16, n = wolfNaehe();
    spieleNoten(k % 2 ? 'A1 A2 A1 A2 G1 G2 G1 G2' : 'A1 A2 A1 A2 F1 F2 E1 E2', t, schlag, 'sawtooth', 0.06 * leise, 0.8);   // Treibender Bass
    spieleNoten(['A4 C5 E5 A5 G5 E5 C5 E5', 'A4 C5 F5 A5 G#5 F5 D5 B4', 'A4 E5 A5 C6 B5 A5 G#5 E5', 'F5 E5 D5 C5 B4 C5 D5 E5'][k % 4], t, schlag, 'square', 0.028 * leise, 0.6);   // Melodie
    for (let b = 0; b < 8; b += 2) ton(75, t + b * schlag, 0.18, 'sine', 0.22 * leise, 38);                  // Bumm
    for (let b = 1; b < 8; b += 2) ton(220, t + b * schlag, 0.08, 'square', 0.06 * leise, 120);              // Tschak
    for (let b = 0; b < 8; b++) ton(3000, t + b * schlag + schlag / 2, 0.02, 'square', 0.01 * leise);          // Tsst
    if (k % 2 === 0) { ton(600, t, 4 * schlag, 'sawtooth', 0.018 * leise, 1300); ton(1300, t + 4 * schlag, 4 * schlag, 'sawtooth', 0.018 * leise, 600); }   // Sirene
    if (spielerIstWolf && k % 4 === 0) wackelTon([[0, 500], [0.5, 900], [1.2, 600]], t, 1.2, 'sawtooth', 0.05, 6, 30);   // Werwolf-Heulen
    if (!spielerIstWolf && n > 0.75) for (let b = 0; b < 8; b += 2) ton(1400 + Math.random() * 300, t + b * schlag, schlag * 1.5, 'sawtooth', 0.02 * leise, 2300);   // Ganz nah: Kreischen!
    dauer = 8 * schlag;
  } else if (spielerIstWolf && jagdZ.phase === 'zaehlen') {   // Tick ... tack ... (die Uhr beim Zählen)
    for (let i = 0; i < 4; i++) ton(i % 2 ? 900 : 1200, t + i * 0.5, 0.05, 'square', 0.025);
    ton(55, t, 1.9, 'sine', 0.05);
    dauer = 2;
  } else if (spielerIstWolf) {   // 🌕 Jagd-Musik: dunkler Bass und unheimliche hohe Töne
    const schlag = 0.2 * schnell;
    spieleNoten(k % 2 ? 'A2 A2 C3 A2 D#3 A2 C3 B2' : 'A2 A2 C3 A2 E3 A2 D#3 C3', t, schlag, 'sawtooth', 0.035, 0.6);
    if (k % 4 === 0) spieleNoten('E5:4 D#5:4', t, schlag, 'triangle', 0.025);
    if (k % 4 === 2) spieleNoten('C5:4 B4:4', t, schlag, 'triangle', 0.025);
    for (const b of [0, 4]) ton(70, t + b * schlag, 0.18, 'sine', 0.18, 40);   // Bumm!
    for (const b of [2, 6]) ton(1800, t + b * schlag, 0.03, 'square', 0.012);   // Tsss
    dauer = 8 * schlag;
  } else {   // 🐑 Schleich-Musik – je näher der Werwolf, desto WILDER! (n = Wolf-Detektor: 0 = weit weg, 1 = ganz nah)
    const n = wolfNaehe();
    const schlag = 0.24 * schnell * (1 - 0.45 * n);   // Näher = schneller
    if (n < 0.5) {   // Stufe 1 und 2: auf Zehenspitzen ...
      spieleNoten('E2 - B1 - E2 - B1 -', t, schlag, 'sine', 0.07 * leise, 0.8);
      spieleNoten(k % 2 ? 'E4 G4 B4 A4 G4 - E4 -' : 'E4 G4 A4 G4 E4 - D4 -', t, schlag, 'triangle', 0.035 * leise, 0.25);
      if (k % 4 === 3) spieleNoten('- - - - B5 - A5 -', t, schlag, 'sine', 0.02 * leise, 0.4);
    } else {         // Stufe 3: Jetzt wird's gefährlich! Harter Bass und schiefe Töne
      spieleNoten('E2 E2 B1 E2 E2 B1 F2 E2', t, schlag, 'sawtooth', 0.055 * leise, 0.7);
      spieleNoten(k % 2 ? 'E4 F4 E4 F4 G4 F4 E4 D#4' : 'E4 F4 G#4 F4 E4 F4 E4 D#4', t, schlag, 'square', 0.03 * leise, 0.5);
    }
    if (n > 0.25) for (const b of n > 0.5 ? [0, 2, 4, 6] : [0, 4]) ton(80, t + b * schlag, 0.2, 'sine', 0.2 * leise, 40);       // Bumm! (Trommeln)
    if (n > 0.5) for (let b = 0; b < 8; b++) ton(2400, t + b * schlag, 0.03, 'square', 0.012 * leise);                    // Tsss-tsss
    if (n > 0.75) {   // Stufe 4: BRUTAL! Kreischen, Grollen und Alarm
      ton(40, t, 8 * schlag, 'sawtooth', 0.07 * leise, 32);                                                               // Grollen
      for (let b = 0; b < 8; b += 2) ton(1300 + Math.random() * 300, t + b * schlag, schlag * 1.6, 'sawtooth', 0.022 * leise, 2300);   // Kreisch!
      for (let b = 1; b < 8; b += 2) ton(110, t + b * schlag, 0.12, 'square', 0.12 * leise, 55);                       // Extra-Wumms
    }
    dauer = 8 * schlag;
  }
  musikNaechste += dauer;
}

function introFertig() {
  zustand = 'spiel';
  zeigeNachricht('Los geht\'s! Pass gut auf! 🐺', 3);
}

function alleZurGlocke() {
  const lebende = schafe.filter(s => s.lebt);
  lebende.forEach((s, i) => {
    const w = i / lebende.length * Math.PI * 2;
    const r = 110 + Math.max(0, lebende.length - 8) * 9;   // Bei vielen Tieren ein größerer Kreis
    s.x = GLOCKE.x + Math.cos(w) * r;
    s.y = GLOCKE.y + Math.sin(w) * r * 0.75;
    for (let k = 0; k < 20 && inWand(s.x, s.y); k++) { s.x += (GLOCKE.x - s.x) * 0.15; s.y += (GLOCKE.y - s.y) * 0.25; }   // 🧱 Nicht in die Wand stellen!
    s.ziel = null; s.jagt = null; s.pirsch = null; s.amOrt = null;
    s.warte = Math.random() * 2;
    s.aufgabeAktiv = null;
    s.inGrube = null; s.grubenPlan = null; s.meldet = false;
  });
  klickZiel = null;
  if (mp.rolle === 'host') mpAlleTeleportieren();   // Die Mitspieler stehen jetzt auch bei der Glocke
}

function zeigeNachricht(t, dauer) { nachricht = { text: t, t: dauer }; }

function fortschritt() {
  if (mp.rolle === 'gast') return mp.fortschritt || 0;   // Multiplayer-Gast: Der Gastgeber zählt
  let e = 0, g = 0;
  for (const s of schafe) {
    if (s.istWolf) continue;   // Der Wolf macht nur so, als ob er arbeitet!
    e += s.erledigt; g += s.gesamt;
  }
  return e / g;
}

function beende(sieger, grund) {   // sieger: 'schafe', 'wolf', 'ziege' oder 'geier'
  if (mp.rolle === 'host') mpAnAlle({ t: 'ende', sieger });
  zustand = 'ende';
  miniSpiel = null;
  zielModus = false;
  const gewonnen = spieler.rolle === 'ziege' || spieler.rolle === 'geier'
    ? sieger === spieler.rolle
    : sieger !== 'ziege' && sieger !== 'geier' && (sieger === 'wolf') === spielerIstWolf;
  ende = { gewonnen, sieger, grund, seit: zeit };
  ende.belohnung = kosmetikSpielEnde(gewonnen);   // 🪙 Wolltaler + 🏆 Erfolge
  ende.notiz = notizAufloesen(); notizOffen = false;   // 📒 v70: Hattest du recht?
  // Sieger-Musik vom Team, das gewonnen hat
  if (sieger === 'ziege' || sieger === 'geier') sound.siegZiege();
  else if (sieger === 'wolf') sound.siegWolf();
  else sound.siegSchafe();
}

// ===== Bewegung =====
function laufeZu(s, z, tempo, dt) {
  if (Math.hypot(z.x - s.x, z.y - s.y) < 5) { s.laeuft = false; return true; }
  if (KARTE.waende && inWand(z.x, z.y)) { s.laeuft = false; return true; }   // Ziel steckt in der Wand? Dann ein anderes nehmen
  const zw = naechsterSchritt(s, z);
  const dx = zw.x - s.x, dy = zw.y - s.y, d = Math.hypot(dx, dy) || 1;
  const schritt = Math.min(d, tempo * dt);
  schiebe(s, dx / d * schritt, dy / d * schritt);
  if (Math.abs(dx) > 1) s.richtung = Math.sign(dx);
  s.phase += dt * 12;
  s.laeuft = true;
  return false;
}

function bewegeSpieler(dt) {
  if (miniSpiel || spieler.inGrube != null || spieler.verwandeltBis > zeit) { spieler.laeuft = false; return; }
  let dx = 0, dy = 0;
  if (tasten['arrowleft'] || tasten['a']) dx -= 1;
  if (tasten['arrowright'] || tasten['d']) dx += 1;
  if (tasten['arrowup'] || tasten['w']) dy -= 1;
  if (tasten['arrowdown'] || tasten['s']) dy += 1;
  if (joystick.id !== null && Math.hypot(joystick.dx, joystick.dy) > 0.2) { dx = joystick.dx; dy = joystick.dy; }

  if (D3.an && d3Aktiv()) {   // 🎮 3D: W = dahin, wohin du schaust · A/D = zur Seite · ← → = drehen
    klickZiel = null;
    if (tasten['arrowleft']) D3.yaw += D3_DREHEN * dt;
    if (tasten['arrowright']) D3.yaw -= D3_DREHEN * dt;
    let vor = (tasten['w'] || tasten['arrowup'] ? 1 : 0) - (tasten['s'] || tasten['arrowdown'] ? 1 : 0), seite = (tasten['d'] ? 1 : 0) - (tasten['a'] ? 1 : 0);
    if (joystick.id !== null && Math.hypot(joystick.dx, joystick.dy) > 0.2) { vor = -joystick.dy; seite = joystick.dx; }
    const si = Math.sin(D3.yaw), co = Math.cos(D3.yaw);
    dx = vor * -si + seite * co; dy = vor * -co - seite * si;
  }
  if (dx || dy) klickZiel = null;
  else if (klickZiel) {
    const zw = dist(klickZiel, spieler) < 6 ? klickZiel : naechsterSchritt(spieler, klickZiel);   // (Um Wände herum laufen)
    const zx = zw.x - spieler.x, zy = zw.y - spieler.y, d = Math.hypot(zx, zy);
    if (dist(klickZiel, spieler) < 6) klickZiel = null; else if (d > 0.5) { dx = zx / d; dy = zy / d; }
  }

  const laenge = Math.hypot(dx, dy);
  spieler.laeuft = laenge > 0;
  if (laenge > 0) {
    const tempo = (jagdZ && spielerIstWolf ? JAGD_TEMPO_WERWOLF * (jagdZ.finale ? JAGD_FINALE_TEMPO : 1) : TEMPO_SPIELER) * (spieler.sprint > 0 ? 1.8 : 1) * (spieler.traegt ? TRAEGER_TEMPO : 1);
    if (!spieler.lebt) {   // 👻 Geister fliegen – sogar durch Wände!
      spieler.x += dx / laenge * tempo * GEIST_FLUG * dt; spieler.y += dy / laenge * tempo * GEIST_FLUG * dt;
    } else schiebe(spieler, dx / laenge * tempo * dt, dy / laenge * tempo * dt);
    if (dx) spieler.richtung = Math.sign(dx);
    spieler.phase += dt * 12;
  }
  spieler.x = begrenzt(spieler.x, 50, WELT_B - 50);
  spieler.y = begrenzt(spieler.y, 60, WELT_H - 50);

}

function bewegeBot(s, dt) {
  if (s.rolle === 'maehneur' && !s.istWolf && (s.grubenPlan || s.inGrube != null)) { maehneurBot(s, dt); return; }
  if (s.jagt || s.pirsch || s.grubenPlan || s.inGrube != null) return;   // Der Wolf wird dann in wolfLogik bewegt

  if (s.warte > 0) {
    s.warte -= dt;
    s.laeuft = false;
    if (s.warte <= 0 && s.amOrt !== null) {
      if (!s.istWolf && s.aufgaben.includes(s.amOrt)) {
        s.aufgaben = s.aufgaben.filter(i => i !== s.amOrt);
        s.erledigt++;
        beweisAufgabe(s, s.amOrt);   // ✨ (nur wenn es eine Beweis-Aufgabe ist)
      } else if (s.istWolf) wolfOhneLicht(s, s.amOrt);   // 🐺 Tut nur so ... aber nichts leuchtet!
      s.amOrt = null;
    }
    return;
  }

  if (!s.ziel && s.meldet) s.ziel = { x: GLOCKE.x, y: GLOCKE.y, ort: null };   // Schnell zur Glocke!
  if (!s.ziel) {
    let ortNr = (s.aufgaben.length && Math.random() < 0.6)
      ? zufall(s.aufgaben)
      : Math.floor(Math.random() * ORTE.length);
    let o = ORTE[ortNr];
    if (s.istWolf && o.beweis && Math.random() < 0.7) { ortNr = (ortNr + 1) % ORTE.length; o = ORTE[ortNr]; }   // 🐺 Schlauer Wolf: Da leuchtet bei mir ja nichts ...
    s.ziel = { x: o.x + (Math.random() - 0.5) * 60, y: o.y + (Math.random() - 0.5) * 40, ort: ortNr };
    // 🪛 Mäh-genieur: Ist der Weg durch die Gruben kürzer? Dann ab in den Schacht!
    if (s.rolle === 'maehneur' && !s.istWolf && maehneurWarte(s) <= 0 && Math.random() < 0.7) {
      const von = naechsteGrube(s, E.sns ? 500 : 260), nach = naechsteGrube(s.ziel, 400);
      if (von !== null && nach !== null && von !== nach && (E.sns ? Math.random() < 0.4 : dist(s, KARTE.gruben[von]) + dist(KARTE.gruben[nach], s.ziel) + 250 < dist(s, s.ziel)))   // (🎭 SNS: Alle sind Mäh-genieure – sie springen viel öfter, auch zum Verstecken!)
        s.grubenPlan = { phase: 'hin', von, nach, ziel: s.ziel };
    }
  }
  if (laufeZu(s, s.ziel, TEMPO_SCHAF * (s.rolle === 'flitzer' ? 1.25 : 1) * (s.meldet ? 1.4 : 1) * (s.traegt ? TRAEGER_TEMPO : 1), dt)) {
    if (s.ziel.ort === null) {   // War unterwegs zum Reparieren
      s.warte = 1;
    } else {
      s.amOrt = s.ziel.ort;
      s.letzterOrt = ORTE[s.ziel.ort];
      s.warte = 3 + Math.random() * 3;
    }
    s.ziel = null;
  }
}

// 🪛 Ein Computer-Mäh-genieur unterwegs durch die Gruben
function maehneurBot(s, dt) {
  const gp = s.grubenPlan, G = KARTE.gruben;
  if (!gp) { if (zeit - (s.grubeStart ?? zeit) > 2) kletterRaus(s, s.inGrube); return; }   // (Sicherheit: nicht drin vergessen)
  if (gp.phase === 'hin') {
    if (laufeZu(s, G[gp.von], TEMPO_SCHAF, dt) || dist(s, G[gp.von]) < 20) { const z = gp.ziel; springeInGrube(s, gp.von); s.grubenPlan = { ...gp, phase: 'drin', t: 1.2, ziel: z }; }
    return;
  }
  gp.t -= dt; s.laeuft = false;
  if (gp.t <= 0) {
    if (s.inGrube !== gp.nach) { s.inGrube = gp.nach; s.x = G[gp.nach].x; s.y = G[gp.nach].y; }
    s.grubenPlan = null; kletterRaus(s, gp.nach); s.ziel = gp.ziel;
  }
}

// ===== ✨ Beweis-Aufgaben: Nur echte Schafe können sie – und alle in der Nähe sehen es! =====
const BEWEIS_WEITE = 380;   // So weit sieht man das Leuchten
function beweisAufgabe(s, nr) {   // (Rechnet nur der Gastgeber bzw. das Einzelspiel)
  if (jagdZ || !ORTE[nr] || !ORTE[nr].beweis || s.istWolf || !s.lebt) return;   // (👻 Geister sieht ja keiner)
  beweisZeigen(s, nr);
  if (mp.rolle === 'host') mpAnAlle({ t: 'beweis', s: schafe.indexOf(s), nr });
  for (const b of schafe) {   // Wer hat es gesehen?
    if (b === s || !b.lebt || b.istWolf || b.istSpieler || b.mensch) continue;
    if (dist(b, s) > BEWEIS_WEITE || !sichtOk(b, s)) continue;
    b.sicher.set(s, nr);
    if (b.verdacht && b.verdacht.wer === s) b.verdacht = null;   // Doch kein Wolf!
  }
}
function beweisZeigen(s, nr) {   // Das Leuchten (das sehen alle Spieler)
  effekte.push({ ziel: s, art: 'beweis', t: 3, max: 3 });
  ortLeuchten[nr] = zeit;
  const o = ORTE[nr];
  if (s === spieler) { zeigeNachricht('✨ Beweis-Aufgabe! Alle in der Nähe wissen jetzt: Du bist ein echtes Schaf!', 3); sound.beweis(); }
  else if (spieler.lebt && dist(spieler, s) < BEWEIS_WEITE && sichtOk(spieler, s)) { zeigeNachricht(`✨ ${s.name} hat ${o.bei} „${o.aufgabe}“ geschafft – ${s.name} ist ein echtes Schaf!`, 3.5); sound.beweis(); }
}
const ortLeuchten = {};
const beweisAktiv = s => effekte.some(e => e.art === 'beweis' && e.ziel === s);
// Ein Computer-Wolf tut so, als ob er die Beweis-Aufgabe macht ... aber nichts leuchtet!
function wolfOhneLicht(w, nr) {
  if (jagdZ || !ORTE[nr] || !ORTE[nr].beweis) return;
  const taeter = w.verkleidet ? w.verkleidet.als : w;
  for (const b of schafe) {
    if (b === w || !b.lebt || b.istWolf || b.istSpieler || b.mensch || b.verdacht) continue;
    if (dist(b, w) < 260 && sichtOk(b, w) && Math.random() < 0.7) b.verdacht = { wer: taeter, ort: ORTE[nr], keinLicht: true };
  }
}

// ===== Die Wölfe =====
// Ist das Schaf allein? (Andere Wölfe zählen nicht, die halten zusammen!)
function istAllein(ziel) {
  return !schafe.some(s => s.lebt && s !== ziel && !s.istWolf && dist(s, ziel) < 230 && sichtOk(s, ziel));   // (Hinter einer Wand sieht keiner was!)
}

// ===== 🧠 Schlaue Computer-Wölfe =====
// 👻 Wer stirbt, macht als Geist seine Aufgaben weiter (wie in Among Us): echte Spieler selbst, Bots langsam von allein
function geistAufgaben(o) {
  o.aufgabeAktiv = null;
  if (o.istWolf || jagdZ) { o.erledigt = o.gesamt; o.aufgaben = []; return; }
  if (!o.istSpieler && !o.mensch) o.geistArbeit = GEIST_AUFGABE_ZEIT;
}
const GEIST_AUFGABE_ZEIT = 18;   // 👻 Alle so viele Sekunden schafft ein gefressener Bot-Geist eine Aufgabe
const WOLF_SICHT_NAH = 230, WOLF_SICHT_WEIT = 420;   // So weit sehen Schafe beim Fressen (wie in fressen())
const PIRSCH_ABSTAND = 140;   // So nah schleicht der Wolf seinem Opfer hinterher – ganz unauffällig
const PIRSCH_MAX = 30;        // Nach so vielen Sekunden sucht er sich ein anderes Opfer
const WOLF_MUTIG = 12;        // So lange ohne Fressen? Dann wird er mutiger (ein Zuschauer ganz weit weg ist ihm dann egal)
const WOLF_TIPP_CHANCE = 0.55;   // 🗣️ So oft schwärzt ein Computer-Wolf im Treffen ein echtes Schaf an
const WOLF_TIPP_GLAUBEN = 0.3;   // So oft glaubt ihm ein Schaf, das selbst nichts gesehen hat
const GEGEN_GLAUBEN = 0.2;       // So oft glaubt ein Schaf dem Wolf, wenn er zurück beschuldigt

// Wie gefährlich wäre es, bei "pos" zu fressen? 0 = keiner sieht's, +1 für jeden, der sicher hinschaut, +0.6 für "vielleicht"
function wolfRisiko(w, opfer, pos = w) {
  if (w.unsichtbar > 0) return 0;
  const nebel = sabotage && sabotage.art === 'nebel';
  const nah = (nebel ? 120 : WOLF_SICHT_NAH) + 40, weit = (nebel ? 200 : WOLF_SICHT_WEIT) + 40;   // (+40: Er läuft ja noch ein Stück)
  const taeter = w.verkleidet ? w.verkleidet.als : w;
  let r = 0;
  for (const s of schafe) {
    if (!s.lebt || s.istWolf || s === opfer || s === taeter || s.inGrube != null) continue;
    const d = Math.min(dist(s, pos), dist(s, w));
    if (d > weit || !(sichtOk(s, pos) || sichtOk(s, w))) continue;
    r += d < nah ? 1 : 0.6;
  }
  return r;
}
function erlaubtesRisiko(w) {
  const u = w.ungeduld || 0;
  let r = u > WOLF_MUTIG * 2 ? 1.2 : u > WOLF_MUTIG ? 0.6 : 0;   // Je hungriger, desto mutiger
  if (w.verkleidet && w.verkleidet.t > 3) r += 1;                 // 🎭 Verkleidet? Dann verpetzen die Zeugen ja den Falschen!
  return r;
}
// Sieht gerade jemand, was Wolf w macht (z. B. sich verkleiden)?
function wolfBeobachtet(w, weite) {
  return schafe.some(s => s.lebt && !s.istWolf && s.inGrube == null && dist(s, w) < weite && sichtOk(s, w));
}
// Welches Schaf ist das beste Opfer? (allein, weit weg von den anderen – und wer was gesehen hat, muss zuerst weg!)
function neuesOpfer(w) {
  const sn = w.snitchZiel;   // 🔍 v79: Den Snitch zuerst!
  if (sn && sn.lebt && !sn.istWolf && !sn.snitchFertig && snsDarfFressen(w, sn)) return { z: sn, t: 0 };
  let best = null, bw = -1e9;
  for (const s of schafe) {
    if (!s.lebt || s.istWolf || !snsDarfFressen(w, s)) continue;
    let n = 0;
    for (const o of schafe) if (o !== s && o.lebt && !o.istWolf && dist(o, s) < 300) n++;
    let v = -n * 1.2 - dist(w, s) / 500 + Math.random() * 0.8;
    if (s.verdacht && s.verdacht.wer.istWolf && s.verdacht.wer.lebt) v += 3;   // 👀 Der hat einen Wolf gesehen – der muss weg!
    if (s.foto && s.foto.fang && s.foto.fang.istWolf) v += 3;                  // 📸 Das Foto darf keiner sehen!
    if (s.verraten) v += 1;   // Gefährliche Rolle (Spürnase, Lassoschaf ...)
    if (s.geschuetzt) v -= 2;   // 🛡️ (Das sieht der Wolf zwar nicht – aber er ahnt es ...)
    if (v > bw) { bw = v; best = s; }
  }
  return best ? { z: best, t: 0 } : null;
}
// 🎭👻 Wolfsrollen schlau benutzen, bevor es losgeht
function wolfTrick(w, z) {
  if (w.faehigkeit > 0 || gebannt(w) || snsMatch() || w.verkleidet || w.laden > 0 || w.unsichtbar > 0) return;
  if (w.rolle === 'verkleider' && dist(w, z) < 650 && !wolfBeobachtet(w, VERWANDLUNG_WEITE + 40)) {
    // Als das Schaf verkleiden, das am WEITESTEN weg ist – dann beschuldigen die Zeugen den Falschen!
    const als = schafe.filter(s => s.lebt && !s.istWolf && s !== z && s !== w).sort((a, b) => dist(b, w) - dist(a, w))[0];
    if (als) { w.verkleidet = { als, t: E.verkleidung }; w.faehigkeit = rollenPause('verkleider'); }
  } else if (w.rolle === 'schleicher' && dist(w, z) < 260 && wolfRisiko(w, z, z) > 0) {
    w.laden = SCHLEICH_LADEN; w.ladenDauer = E.unsichtbar; w.faehigkeit = rollenPause('schleicher');   // Erst unsichtbar – dann HAPS!
  }
}
// 🌫️🚪🌀 Sabotage zur richtigen Zeit
function wolfSabotageDenken(w, dt) {
  if (sabotage || sabotagePause > 0 || snsMatch()) return;
  const p = w.pirsch;
  if (p && p.t > 6 && Math.random() < dt / 4) starteSabotage(Math.random() < 0.5 ? 'nebel' : 'gatter');   // Zu viele Zuschauer? Nebel – oder alle müssen zum Gatter!
  else if (fortschritt() > 0.6 && Math.random() < dt / 15) starteSabotage('gatter');                         // Die Schafe sind fast fertig – aufhalten!
  else if (Math.random() < dt / 45) starteSabotage(zufall(['nebel', 'gatter', 'fluch']));
}
// Nach dem Fressen: Schnell weg – und dafür sorgen, dass keiner meldet
function wolfNachTat(w, opfer, zeugen) {
  if (w.rolle === 'traeger' && traegerBotStart(w, opfer)) return;   // 🧶
  w.ungeduld = 0;
  if (!sabotage && sabotagePause <= 0 && !snsMatch() && Math.random() < 0.45) starteSabotage(Math.random() < 0.65 ? 'fluch' : 'gatter');   // 🌀 Jetzt kann keiner melden!
  if (zeugen.length && w.rolle === 'schleicher' && !(w.faehigkeit > 0) && !gebannt(w)) { w.laden = SCHLEICH_LADEN; w.ladenDauer = 3; w.faehigkeit = rollenPause('schleicher'); }
  const g = darfInGrube(w) ? naechsteGrube(w, 350) : null;
  if (g !== null && wolfRisiko(w, opfer, KARTE.gruben[g]) === 0 && Math.random() < 0.85) { planeGrube(w, 350); return; }   // Ab in die Grube – wenn's keiner sieht!
  // Sonst: ganz normal zu einem Ort weit weg laufen
  const o = mischen([...ORTE]).slice(0, 3).sort((a, b) => dist(b, opfer) - dist(a, opfer))[0];
  if (o) { const nr = ORTE.indexOf(o); w.ziel = { x: o.x + (Math.random() - 0.5) * 60, y: o.y + (Math.random() - 0.5) * 40, ort: nr }; w.warte = 0; w.amOrt = null; }
}

// Was ein Computer-Wolf macht
function wolfLogik(w, dt) {
  w.cooldown -= dt;
  // Unterwegs durch die Gruben?
  if (w.grubenPlan) {
    const gp = w.grubenPlan, G = KARTE.gruben;
    if (gp.phase === 'hin') {
      if (laufeZu(w, G[gp.von], TEMPO_WOLF, dt)) { springeInGrube(w, gp.von); gp.phase = 'drin'; gp.t = 1.5; }
    } else {
      gp.t -= dt;
      if (gp.t <= 0) { w.grubenPlan = null; kletterRaus(w, gp.nach); }
    }
    return;
  }
  if (w.traegt) { w.pirsch = null; return; }   // 🧶 Erst die Wolle loswerden!
  wolfSabotageDenken(w, dt);
  if (w.cooldown > 0) { w.pirsch = null; return; }   // (Noch satt: Er tut so, als ob er arbeitet)
  w.ungeduld = (w.ungeduld || 0) + dt;

  // 🎭 SNS: Erst in ein Schaf verwandeln, das allein ist – nur DAS darf er fressen!
  if (snsMatch() && (!w.verkleidet || !w.verkleidet.als.lebt) && !(w.faehigkeit > 0)) {
    const z = schafe.filter(s => s.lebt && !s.istWolf && s.inGrube == null && dist(s, w) < 500).sort((a, b) => dist(a, w) - dist(b, w))[0];
    if (z) { verwandlungsZeugen(w, 'wechsel', w.verkleidet ? w.verkleidet.als : w, z); w.verkleidet = { als: z, t: E.verkleidung }; w.faehigkeit = rollenPause('verkleider'); w.pirsch = null; }
  }
  if (w.verwandeltBis > zeit || w.laden > 0) return;   // 🫧👻 Kurz warten ...

  if (w.jagt) {
    const z = w.jagt;
    if (!z.lebt || z.inGrube != null || dist(w, z) > 450 || !snsDarfFressen(w, z)) { w.jagt = null; w.ziel = null; return; }
    if (!snsMatch() && wolfRisiko(w, z, z) > erlaubtesRisiko(w)) { w.jagt = null; w.ziel = null; w.pirsch = { z, t: 0 }; return; }   // Huch, Zuschauer! Lieber unauffällig weiter
    if (dist(w, z) < FRESS_WEITE_BOT && sichtOk(w, z)) { const ok = fressen(z, w); if (ok !== false) w.pirsch = null; return; }
    laufeZu(w, z, TEMPO_WOLF, dt);
    return;
  }

  // Opfer aussuchen (oder weiter verfolgen)
  let p = w.pirsch;
  if (!p || !p.z.lebt || p.t > PIRSCH_MAX || !snsDarfFressen(w, p.z)) {
    p = w.pirsch = neuesOpfer(w);
    if (!p) return;
    w.warte = 0; w.amOrt = null; w.ziel = null;
  }
  p.t += dt;
  const z = p.z;
  wolfTrick(w, z);
  if (w.laden > 0) return;
  if (z.inGrube == null && dist(w, z) < 400 && (snsMatch() || wolfRisiko(w, z, z) <= erlaubtesRisiko(w))) {
    if (w.rolle === 'doppelwolf' && !(w.faehigkeit > 0) && !gebannt(w)) {   // 👥 Erst mal ein Alibi besorgen!
      const andere = woelfe.filter(o => o.lebt && o !== w);
      kopieMachen(w, andere.length && Math.random() < 0.3 ? zufall(andere) : w);
      w.faehigkeit = rollenPause('doppelwolf');
    }
    w.jagt = z; w.pirsch = null; w.warte = 0; w.amOrt = null; w.ziel = null;
    return;
  }
  // Unauffällig hinterher – wie ein Schaf, das zufällig in die gleiche Richtung will
  if (z.inGrube != null) { w.laeuft = false; return; }
  if (dist(w, z) > PIRSCH_ABSTAND) laufeZu(w, z, TEMPO_SCHAF, dt);
  else w.laeuft = false;
}

// Wolf w frisst das Schaf opfer
function fressen(opfer, w) {
  if (opfer.inGrube != null || w.inGrube != null) return;   // 🕳️ In der Grube bist du sicher!
  if (w.verwandeltBis > zeit) return;   // 🫧 Beim Verwandeln kann man nicht fressen
  if (w.traegt) { if (w.istSpieler) zeigeNachricht('🧶 Mit Wolle im Maul kannst du nicht fressen! Erst ablegen (Q).', 2); return false; }
  if (!jagdZ && gluecksRettung(opfer, w)) return;   // 🍀 Daneben!
  // Beschützt? Dann klappt es nicht!
  if (opfer.geschuetzt && !fluchAktiv()) {   // (🌀 Beim Wolfsfluch hilft kein Schutzschild!)
    opfer.geschuetzt = false;
    w.jagt = null; w.ziel = null;
    w.cooldown = 10;
    effekte.push({ x: opfer.x, y: opfer.y, t: 1.2, max: 1.2, art: 'schild' });
    funken(opfer.x, opfer.y, 30, BLAU, 160, 5, 0.9);
    if (w.istSpieler) zeigeNachricht(`🛡️ ${opfer.name} war beschützt! Das hat nicht geklappt.`, 3);
    else if (opfer.istSpieler) zeigeNachricht('🛡️ Puh! Ein Schutzschild hat dich gerettet!', 3);
    if (w.istSpieler || dist(opfer, spieler) < sicht + 20) koennen('abprallen', 'schild');
    return;
  }
  opfer.lebt = false;
  wolfDash(w, opfer);   // 💨 v72: Wie in Among Us – der Wolf springt blitzschnell auf das Opfer drauf!
  geistAufgaben(opfer);   // 👻 Als Geist geht's mit den Aufgaben weiter
  w.jagt = null; w.ziel = null;
  const turbo = w.rolle === 'turbo' ? 0.6 : 1;
  w.kills = (w.kills || 0) + 1;   // 🔪 (Der Schlachter darf dann öfter raten)
  w.frassZeit = zeit;   // 📸 (Für den Fotografen: Wer frisst gerade?)
  if (w === spieler) kosmetikPunkt('gefressen');   // 🪙
  if (w.mensch) mpSendeAn(mpGastVon(w), { t: 'kill', x: w.x, y: w.y, vx: w.dashVon ? w.dashVon.x : w.x, vy: w.dashVon ? w.dashVon.y : w.y });   // (Der Mitspieler-Wolf bekommt auch seine Wolltaler – und springt hin 💨)
  w.cooldown = (w.istSpieler ? SPIELER_WOLF_PAUSE : WOLF_PAUSE + Math.random() * 3) * turbo * STUFEN[E.fressPause].w;

  const ort = naechsterOrt(opfer);
  const schlange = w.rolle === 'schlange';
  const haufen = { x: opfer.x, y: opfer.y, opfer, ort, aufloesen: schlange ? E.aufloesen : null, aufloeseMax: E.aufloesen };
  haufen.wo = schafe.map(o => o.lebt || o === opfer ? { x: o.x, y: o.y } : null);   // 🕵️ Wer war wo beim HAPS?
  haufen.wolf = w; haufen.t = zeit; haufen.seit = zeit;   // (seit: 🦴 v73 fürs Umkippen)
  haufen.spuren = spurenMachen(w, opfer);   // 🔎 v70: Was der Wolf am Tatort zurücklässt (fürs Notizbuch vom Mordschaf)   // 🩺 (🕵️ und wann es passiert ist) (Wer's war, weiß das Opfer, wenn es wiederbelebt wird)
  wolle.push(haufen);
  if (!jagdZ) alarmPruefen(haufen);   // 🚨
  effekte.push({ x: opfer.x, y: opfer.y, t: 1.2, max: 1.2 });
  funken(opfer.x, opfer.y, 25, [opfer.farbe, '#ffffff'], 140, 6, 0.9, 120);   // Wolle fliegt!
  if (w.istSpieler || dist(opfer, spieler) < sicht + 20) sound.haps();

  // Computer-Wölfe benutzen auch ihre Fähigkeiten
  if (w.rolle === 'turbo') { funken(opfer.x, opfer.y, 20, GOLD, 170, 3, 0.6); if (w.istSpieler || dist(opfer, spieler) < sicht + 20) koennen('turbo'); }
  if (schlange) {   // 🐍 Grüne Säure spritzt!
    funken(opfer.x, opfer.y, 30, ['#4ade80', '#9be89b', '#c8ffb0'], 150, 5, 0.8, 60);
    if ((w.istSpieler || dist(opfer, spieler) < sicht + 20) && !koennen('saeure')) fressTon.zischen(1.2);
  }
  // Wen sehen die anderen? Den Wolf ... oder seine Verkleidung!
  const taeter = w.verkleidet ? w.verkleidet.als : w;

  // Wer in der Nähe war, hat etwas gesehen!
  const zeugen = [];
  for (const s of schafe) {
    if (s.istSpieler || s.mensch || !s.lebt || s.istWolf) continue;
    if (w.unsichtbar > 0 || s === taeter) continue;
    const d = dist(s, w);
    if (!sichtOk(s, w)) continue;   // 🧱 Hinter einer Wand sieht man nichts
    const nebel = sabotage && sabotage.art === 'nebel';   // Im Nebel sieht man schlechter
    if (d < (nebel ? 120 : 230) || (d < (nebel ? 200 : 420) && Math.random() < 0.6)) {
      s.verdacht = { wer: taeter, ort };
      zeugen.push(s);
      if (s.rolle === 'fotograf' && !(s.faehigkeit > 0) && !gebannt(s)) { s.foto = { fang: taeter, t: zeit, bild: null }; s.faehigkeit = 30; effektAn(s, 'icon', 1, { text: '📸' }); }   // KLICK!
    }
  }
  kopieAlibis(w, zeugen);   // 👥
  if (w.istSpieler || w.mensch) {
    const text = zeugen.length ? `👀 Oh nein! ${zeugen.map(z => z.name).join(', ')} hat dich gesehen!` : 'HAPS! 😋 Niemand hat dich gesehen.';
    if (w.istSpieler) zeigeNachricht(text, 3); else mpNachrichtAn(w, text);
  }
  if (opfer.mensch) mpGefressen(opfer, w);   // Multiplayer: Der Mitspieler sieht seine Fress-Animation

  if (opfer.rolle === 'beweiser' && !jagdZ) {   // 📦 Der Beweiser weiß, wer ihn gefressen hat!
    opfer.beweisWolf = w;
    if (opfer.istSpieler) opfer.beweisBereit = true;   // Du fliegst gleich als Geist los
    else if (!opfer.mensch) opfer.beweisFlug = 3 + Math.random() * 6;   // Ein Bot-Geist fliegt ein paar Sekunden herum
  }
  if (opfer.rolle === 'angsthase' && !fluchAktiv()) angsthaseSchreit(opfer, haufen);   // (🌀 Verflucht: kein Schrei!)   // Zuletzt, damit man die Nachricht sieht!
  if (opfer.istSpieler) {   // 🎬 Lustige Fress-Animation, danach bist du ein Geist!
    miniSpiel = null; zielModus = false; klickZiel = null;
    joystickLos();
    if (!w.istSpieler && !w.mensch) wolfNachTat(w, opfer, zeugen);   // 🧠
    const test = entwicklerTod();
    zustand = 'cutscene';
    cutscene = { t: 0, art: 'gefressen', wolf: w, variante: FRESS_ARTEN.includes(test) ? test : fressArtWaehlen(w) };
    return;
  }
  if (!w.istSpieler && !w.mensch) wolfNachTat(w, opfer, zeugen);   // 🧠 Schnell weg – und keiner soll melden!
  pruefeWolfSieg();
}

// 😱 Der Angsthase schreit ganz laut, und alle wissen, wo er ist!
function angsthaseSchreit(opfer, haufen) {
  haufen.angst = true;
  koennen('schrei', 'angst');
  zeigeNachricht(`😱 MÄÄÄH! ${opfer.istSpieler ? 'Du warst' : opfer.name + ' war'} ein Angsthase und hat ganz laut geschrien!`, 3.5);
  // Die zwei nächsten Schafe rennen hin
  schafe.filter(s => s.lebt && !s.istSpieler && !s.mensch && !s.istWolf)
    .sort((a, b) => dist(a, haufen) - dist(b, haufen))
    .slice(0, 2)
    .forEach(h => { h.ziel = { x: haufen.x, y: haufen.y, ort: null }; h.warte = 0; h.amOrt = null; });
}

// 📦 Der Beweiser-Geist "von" schickt dem Schaf "an" heimlich ein Item über den Wolf, der ihn gefressen hat
function geschenkMachen(von, an, art) {
  const w = von.beweisWolf;
  if (!w || !an || !an.lebt || an === von || !BEWEIS_ITEMS.some(i => i.art === art)) return false;
  if (!w.lebt) { von.beweisWolf = null; von.beweisBereit = false; return false; }   // (Der Wolf ist schon weg – nichts mehr zu beweisen)
  if (von.beweisPause > zeit) return false;
  von.beweisPause = zeit + BEWEIS_PAUSE;   // 📦 Kein Ende: nach der Pause geht's weiter!
  const lebende = schafe.filter(s => s.lebt);
  const unschuldige = mischen(lebende.filter(s => !s.istWolf && s !== an));   // (Nur echte Schafe als "falsche Spur")
  const g = { art, von: von.name, vonDu: von.istSpieler && !mp.aktiv, farben: [], ortNr: -1, wolfNr: schafe.indexOf(w), kandidaten: [] };
  if (art === 'wolle') {   // 🧶 halb Wolf-Farbe, halb die Farbe von einem Unschuldigen
    g.kandidaten = mischen([w, ...unschuldige.slice(0, 1)]);
    g.farben = g.kandidaten.map(s => s.farbe);
  } else if (art === 'tinte') {   // 🪶 Ein Tinten-Bild von dem Ort, wo der Wolf gerade ist
    const ort = naechsterOrt(w);
    g.ortNr = ORTE.indexOf(ort);
    const dabei = unschuldige.filter(s => dist(s, ort) < 320).sort((a, b) => dist(a, ort) - dist(b, ort));
    g.kandidaten = mischen([w, ...dabei.slice(0, 2)]);   // (Höchstens 3 – sonst hilft das Bild nicht)
  } else {   // 🐾 Pfotenspur: Wer der Spur folgt, findet den Wolf – und wer gerade bei ihm ist
    const nah = unschuldige.filter(s => dist(s, w) < 400).sort((a, b) => dist(a, w) - dist(b, w));
    g.kandidaten = mischen([w, ...nah.slice(0, 1)]);
  }
  if (an.istSpieler) geschenkEmpfangen(g);
  else if (an.mensch) mpSendeAn(mpGastVon(an), { t: 'geschenk', art, von: g.von, farben: g.farben, ort: g.ortNr, wolf: g.wolfNr });
  else an.geschenk = g;   // Ein Bot-Schaf erzählt es beim nächsten Treffen
  return true;
}
const ortVon = nr => ORTE[nr] || GLOCKE;
// Was ist in dem Geschenk? (Text für DICH)
function geschenkText(g) {
  if (g.art === 'wolle') {
    const f = g.farben.map(x => FARB_NAMEN[x] || 'Komisch');
    return f.length > 1 ? `🧶 Halb eingefärbte Wolle: halb ${f[0]}, halb ${f[1]}! Eine Farbe ist vom Wolf.` : `🧶 Eingefärbte Wolle: ganz ${f[0]}!`;
  }
  if (g.art === 'tinte') return `🪶 Ein Tinten-Bild: Der Wolf war gerade ${ortVon(g.ortNr).bei}!`;
  return `🐾 Pfotenspuren! Folge ihnen – sie führen ${PFOTEN_ZEIT} Sekunden lang zum Wolf!`;
}
// Ein Geist hat DIR etwas geschickt!
function geschenkEmpfangen(g) {
  spieler.geschenk = g;
  geschenkAnzeige = { g, bis: zeit + 8 };
  if (g.art === 'pfote') spieler.pfoten = { wolf: schafe[g.wolfNr], bis: zeit + PFOTEN_ZEIT };
  sound.beweis();
}
// DU (als Beweiser-Geist) hast ein Item ausgesucht
function beweisSchicken(art) {
  if (!beweisWahl) return;
  const an = beweisWahl.an;
  beweisWahl = null;
  if (!an.lebt) return;
  spieler.beweisPause = zeit + BEWEIS_PAUSE;
  if (mp.rolle === 'gast') mpSende({ t: 'beweisItem', art, an: schafe.indexOf(an) });
  else geschenkMachen(spieler, an, art);
  koennen('geschenk', 'beweis');
  zeigeNachricht(`📦 Heimlich verschickt! Nur ${an.name} weiß jetzt davon. 🤫 In ${BEWEIS_PAUSE} s kannst du den nächsten schicken!`, 4);
}
// Was DU als Beweiser-Geist gerade tun kannst
function beweisGeistAktion() {
  if (spieler.lebt || spieler.rolle !== 'beweiser' || !spieler.beweisBereit || beweisWahl || jagdZ || fluchAktiv()) return null;
  const z = schafe.filter(s => s.lebt && s !== spieler).sort((a, b) => dist(a, spieler) - dist(b, spieler))[0];
  if (spieler.beweisWolf && !spieler.beweisWolf.lebt) return null;   // (Wolf schon erwischt)
  if (!z || dist(z, spieler) > BEWEIS_REICHWEITE) return null;
  if (spieler.beweisPause > zeit) return { text: `📦 Wieder in ${Math.ceil(spieler.beweisPause - zeit)} s`, tun: () => sound.fehler() };
  return { text: `📦 ${z.name} beschenken`, tun: () => { beweisWahl = { an: z }; } };
}
// Computer-Beweiser-Geister fliegen kurz herum und schicken dann etwas
function beweisBotsUpdate(dt) {
  for (const s of schafe) {
    if (s.lebt || s.beweisFlug == null || !s.beweisWolf || fluchAktiv()) continue;   // (🌀 Fluch: der Geist muss warten)
    s.beweisFlug -= dt;
    if (s.beweisFlug > 0) continue;
    s.beweisFlug = null;
    const echte = schafe.filter(o => o.lebt && !o.istWolf && !(s.beschenkt || []).includes(o));   // (Der Geist weiß ja, wer der Wolf ist – und beschenkt jeden nur 1-mal)
    const duDa = echte.includes(spieler) && Math.random() < 0.5;   // Oft bekommst DU das Geschenk!
    const an = duDa ? spieler : zufall(echte.filter(o => o !== spieler)) || zufall(echte);
    if (an && geschenkMachen(s, an, zufall(BEWEIS_ITEMS).art)) (s.beschenkt ||= []).push(an);
    if (s.beweisWolf && s.beweisWolf.lebt) s.beweisFlug = 25 + Math.random() * 10;   // 📦 Später kommt noch einer!
  }
}

// Gewinnen die Wölfe? (Wenn es nicht mehr Schafe als Wölfe gibt)
function pruefeWolfSieg() {
  const uebrig = schafe.filter(s => s.lebt && !s.istWolf).length;
  const woelfeDa = woelfe.filter(w => w.lebt).length;
  if (woelfeDa > 0 && uebrig <= woelfeDa) {
    let grund;
    if (spielerIstWolf) grund = woelfe.length > 1 ? 'Ihr Wölfe habt fast alle Schafe gefressen! 😋' : 'Du hast fast alle Schafe gefressen! 😋';
    else grund = woelfe.length > 1 ? 'Die Wölfe haben zu viele Schafe gefressen!' : 'Der Wolf hat zu viele Schafe gefressen!';
    beende('wolf', grund);
    return true;
  }
  return false;
}

// ===== Sabotage! =====
function sabotagePunkt() {
  return sabotage.art === 'nebel' ? KARTE.laterne : sabotage.art === 'fluch' ? GLOCKE : KARTE.gatter;
}

function starteSabotage(art) {
  if (sabotage || sabotagePause > 0 || zustand !== 'spiel' || E.sns) return;   // (🎭 SNS: keine Sabotage!)
  sabotage = {
    art,
    t: art === 'gatter' ? GATTER_ZEIT : art === 'fluch' ? FLUCH_ZEIT : 40,
    hilfe: art === 'gatter' ? 6 + Math.random() * 6 : 12 + Math.random() * 8,   // wann Schafe zum Reparieren loslaufen
  };
  sabotagePause = E.sabotagePause;
  if (art === 'nebel') {
    sound.nebel();
    zeigeNachricht(spielerIstWolf ? '🌫️ Nebel! Die Schafe sehen jetzt fast nichts. 😈' : '🌫️ Nebel! Mach die Laterne an!', 3);
  } else if (art === 'fluch') {
    sound.fluch(); zielModus = false;
    zeigeNachricht(spielerIstWolf ? '🌀 Wolfsfluch! Kein Treffen, keine Schaf-Rollen! 😈' : '🌀 Wolfsfluch! Kein Treffen und keine Rollen – brich ihn bei der Glocke!', 3.5);
  } else {
    sound.alarm();
    zeigeNachricht(spielerIstWolf ? '🚪 Du hast das Gatter geöffnet! 😈' : '🚪 Das Gatter ist offen! Schnell zumachen!', 3);
  }
}

function wolfSabotage(art) {
  if (miniSpiel || jagdZ) return;
  if (E.sns) { zeigeNachricht('🎭 Im SNS-Modus gibt es keine Sabotage!', 2); return; }
  if (mp.rolle === 'gast') { mpSende({ t: 'sabotage', art }); return; }
  if (sabotage) { zeigeNachricht('Es läuft schon eine Sabotage!', 2); return; }
  if (sabotagePause > 0) { zeigeNachricht(`Sabotage geht erst in ${Math.ceil(sabotagePause)} Sekunden wieder`, 2); return; }
  starteSabotage(art);
}

function reparierText() { return sabotage.art === 'nebel' ? 'Laterne anmachen' : sabotage.art === 'fluch' ? 'Fluch brechen' : 'Gatter schließen'; }
// 🌀 Wolle melden oder Glocke läuten geht nicht – die Glocke ist verflucht!
function fluchSperre() {
  return { text: '🔕 Verflucht!', tun: () => { sound.fehler(); zeigeNachricht('🌀 Die Glocke ist verflucht – kein Treffen! Brich erst den Fluch bei der Glocke!', 2.5); } };
}

// Die nächsten Schafe laufen los und reparieren
function schickeHelfer() {
  const p = sabotagePunkt();
  const anzahl = sabotage.art === 'gatter' ? 2 : 1;
  schafe.filter(s => s.lebt && !s.istSpieler && !s.mensch && !s.istWolf && !s.meldet)
    .sort((a, b) => dist(a, p) - dist(b, p))
    .slice(0, anzahl)
    .forEach(h => { h.ziel = { x: p.x, y: p.y, ort: null }; h.warte = 0; h.amOrt = null; });
}

function repariert(wer) {
  const art = sabotage.art;
  sabotage = null;
  sound.geschafft();
  const was = art === 'nebel' ? 'die Laterne angemacht' : art === 'fluch' ? 'den Wolfsfluch gebrochen 🔔' : 'das Gatter geschlossen';
  if (art === 'fluch') funken(GLOCKE.x, GLOCKE.y - 70, 40, GOLD, 180, 5, 1);
  zeigeNachricht(wer.istSpieler ? `✅ Du hast ${was}!` : `✅ ${wer.name} hat ${was}!`, 2.5);
}

function updateSabotage(dt) {
  if (sabotagePause > 0) sabotagePause -= dt;
  // Sicht wird langsam kleiner oder größer
  let zielSicht = SICHT;
  if (!spieler.lebt) zielSicht = 2500;                             // Geister sehen alles 👻
  else if (lampenModus()) zielSicht = JAGD_LAMPE_WEITE;                    // 🔦 Bei der Werwolf-Jagd: nur so weit die Lampe leuchtet
  else if (spielerIstWolf) zielSicht = SICHT_WOLF;                      // Wölfe sehen weiter
  else if (sabotage && sabotage.art === 'nebel') zielSicht = 130;  // Im Nebel sieht man fast nichts
  sicht += (zielSicht - sicht) * Math.min(1, dt * 2);
  if (!sabotage) return;

  const vorher = sabotage.t;
  sabotage.t -= dt;
  if (sabotage.art === 'gatter' && Math.ceil(sabotage.t) < Math.ceil(vorher)) sound.piep();

  sabotage.hilfe -= dt;
  sabotage.alter = (sabotage.alter || 0) + dt;
  const bastler = schafe.find(s => !s.istSpieler && s.lebt && !s.istWolf && s.rolle === 'bastler');
  if (bastler && sabotage.alter > 14 && !fluchAktiv()) { repariert(bastler); return; }   // (Gegen den Fluch hilft auch der Bastler nicht)
  if (sabotage.hilfe <= 0) { schickeHelfer(); sabotage.hilfe = 10; }

  const p = sabotagePunkt();
  for (const s of schafe) {
    if (!s.istSpieler && !s.mensch && s.lebt && !s.istWolf && dist(s, p) < 45) { repariert(s); return; }
  }

  if (sabotage.t <= 0) {
    if (sabotage.art === 'gatter') {
      beende('wolf', 'Die Herde ist durchs offene Gatter weggelaufen! 🐑💨');
    } else {
      const war = sabotage.art;
      sabotage = null;
      zeigeNachricht(war === 'fluch' ? '🌀 Der Wolfsfluch ist von selbst verflogen.' : '🌤️ Der Nebel ist von selbst verschwunden.', 2);
    }
  }
}

// ===== Gruben (nur für Wölfe!) =====
function naechsteGrube(p, max) {
  let best = null, bd = max;
  KARTE.gruben.forEach((g, i) => { const d = dist(p, g); if (d < bd) { bd = d; best = i; } });
  return best;
}

// ===== 🧶 Totenträger (Idee von Tobias): Wolle wegtragen und verstecken =====
const TRAEGER_TEMPO = 0.75;      // So schnell läuft man mit der Wolle auf dem Rücken
function traegerWolle(s, max) { return wolle.find(w => dist(s, w) < max && w.opfer && !w.opfer.lebt && w.aufloesen == null); }
function traegerAufheben(s, w) {
  if (!w || s.traegt || !s.lebt || !wolle.includes(w)) return;
  wolle = wolle.filter(x => x !== w);
  s.traegt = w; w.getragenSeit = zeit;
  effektAn(s, 'icon', 1.2, { text: '🧶' });
  if (s === spieler || dist(s, spieler) < sicht + 20) koennen('tragen', 'plopp');
  if (s === spieler) zeigeNachricht('🧶 Du trägst die Wolle! Schnell weg – und lass dich nicht erwischen! (Q = ablegen)', 3);
}
function traegerAblegen(s) {
  const w = s.traegt; if (!w) return;
  s.traegt = null;   // (In die Grube werfen geht NICHT – das war zu stark, sagt Tobias)
  w.x = begrenzt(s.x + (s.richtung || 1) * 22, 50, WELT_B - 50); w.y = begrenzt(s.y + 10, 60, WELT_H - 50);
  w.ort = naechsterOrt(w); w.seit = zeit; w.plumps = false;
  wolle.push(w);
  if (s === spieler) koennen('tragen');
  if (s === spieler) zeigeNachricht('🧶 Abgelegt. Hoffentlich findet sie hier keiner ...', 2.5);
}
// Wer den Totenträger mit der Wolle sieht, weiß Bescheid!
let traegerZeugenUhr = 0;
function traegerUpdate(dt) {
  traegerZeugenUhr -= dt;
  const pruefen = traegerZeugenUhr <= 0;
  if (pruefen) traegerZeugenUhr = 0.4;
  for (const w of schafe) {
    if (!w.traegt) continue;
    if (!w.lebt) { traegerAblegen(w); continue; }
    if (!w.istSpieler && !w.mensch) {   // 🤖 Computer-Totenträger: zur Grube (oder weit weg) tragen
      const z = w.traegerZiel;
      if (!z || dist(w, z) < 60 || zeit - w.traegt.getragenSeit > 14) { traegerAblegen(w); w.traegerZiel = null; w.ziel = null; w.warte = 1; }
      else if (!w.ziel || w.ziel.traeger !== true) { w.ziel = { x: z.x, y: z.y, ort: null, traeger: true }; w.warte = 0; w.amOrt = null; }
    }
    if (!pruefen || w.inGrube != null) continue;
    for (const s of schafe) {
      if (s === w || s.istSpieler || s.mensch || !s.lebt || s.istWolf) continue;
      if (dist(s, w) > 240 || !sichtOk(s, w)) continue;
      if (s.verdacht && s.verdacht.getragen && s.verdacht.wer === w) continue;
      s.verdacht = { wer: w, ort: naechsterOrt(w), getragen: true, opferName: w.traegt.opfer.istSpieler && !mp.aktiv ? 'DICH' : w.traegt.opfer.name };
      effektAn(s, 'icon', 1.6, { text: '😱' });
    }
  }
}
// 🤖 Gleich nach dem Fressen: Wolle schnappen und weg damit
function traegerBotStart(w, opfer) {
  if (w.traegt || Math.random() > 0.85) return false;
  const h = wolle.find(x => x.opfer === opfer);
  if (!h) return false;
  traegerAufheben(w, h);
  // In eine einsame Ecke weit weg tragen
  const o = [...ORTE].sort((a, b) => dist(b, opfer) - dist(a, opfer))[Math.floor(Math.random() * 2)] || ORTE[0];
  w.traegerZiel = { x: o.x + (Math.random() - 0.5) * 160, y: o.y + 90 + Math.random() * 60 };
  w.ziel = null; w.pirsch = null; w.jagt = null;
  return true;
}

// Computer-Wolf plant einen Weg durch die Gruben
function planeGrube(w, max) {
  if (w.istWolf && !darfInGrube(w)) return;   // 🎭
  const von = naechsteGrube(w, max);
  if (von === null) return;
  const andere = KARTE.gruben.map((g, i) => i).filter(i => i !== von);
  w.grubenPlan = { phase: 'hin', von, nach: zufall(andere) };
  w.jagt = null; w.ziel = null; w.warte = 0; w.amOrt = null;
}

// Hat jemand gesehen, wie Wolf w in eine Grube springt?
function grubenZeugen(p, w) {
  if (w.unsichtbar > 0) return;
  const taeter = w.verkleidet ? w.verkleidet.als : w;
  const nebel = sabotage && sabotage.art === 'nebel';
  for (const s of schafe) {
    if (s.istSpieler || !s.lebt || s.istWolf || s === taeter || s.meldet) continue;
    if (s.mensch) continue;   // (Mitspieler sehen selbst, was passiert)
    if (dist(s, p) < (nebel ? 150 : 300) && sichtOk(s, p) && !s.sicher.has(taeter)) {   // (Wer bewiesen hat, dass er ein Schaf ist: der darf das – Mäh-genieur!)
      s.verdacht = { wer: taeter, ort: naechsterOrt(p), grube: true };
      s.meldet = true;
      s.ziel = { x: GLOCKE.x, y: GLOCKE.y, ort: null }; s.warte = 0; s.amOrt = null;
      if (w.istSpieler) zeigeNachricht(`👀 Oh nein! ${s.name} hat dich gesehen und rennt zur Glocke!`, 3);
      else if (w.mensch) mpNachrichtAn(w, `👀 Oh nein! ${s.name} hat dich gesehen und rennt zur Glocke!`);
    }
  }
}

// 🫧 Verwandlungs-Blase (wie in Among Us): Wenn sich das Aussehen eines Tiers ändert, wabbelt eine Blase drum herum
const BLASE_ZEIT = 1.5;   // So lange blubbert das Schaf – und so lange musst du STEHEN BLEIBEN!
let gestaltRuhe = 0;   // (Nach Treffen & Spielstart: kein Blubbern – da fällt die Verkleidung ja leise ab)
function gestaltUpdate(dt) {
  if (zustand !== 'spiel') gestaltRuhe = 1.5; else gestaltRuhe -= dt;
  for (const s of schafe) {
    if (zustand !== 'spiel') s.verwandeltBis = 0;
    if (s.verwandeltBis > zeit && s.halte) { s.x = s.halte.x; s.y = s.halte.y; s.laeuft = false; }   // 🧍 Beim Verwandeln kann keiner laufen!
    const jetzt = s.verkleidet ? s.verkleidet.als : s;
    if (s.gestaltVorher === undefined) { s.gestaltVorher = jetzt; continue; }
    if (jetzt === s.gestaltVorher) continue;
    const von = s.gestaltVorher; s.gestaltVorher = jetzt;
    if (gestaltRuhe > 0 || !s.lebt || s.inGrube != null || jagdZ) continue;
    effektAn(s, 'blase', BLASE_ZEIT, { von: von.farbe, nach: jetzt.farbe, vonS: von, nachS: jetzt });
    s.verwandeltBis = zeit + BLASE_ZEIT; s.halte = { x: s.x, y: s.y };
    if (s === spieler) { klickZiel = null; zeigeNachricht('🫧 Blubb, blubb ... du verwandelst dich – STEH STILL!', BLASE_ZEIT); }
    if (s === spieler || (dist(s, spieler) < sicht + 20 && !(s.unsichtbar > 0) && sichtOk(spieler, s))) sound.blase();
  }
}

// 🎭 Hat jemand gesehen, wie sich Wolf w verwandelt? (Idee von Tobias: Dann verpetzen sie dich!)
// art 'wechsel' = verkleidet sich gerade (vorher sah er aus wie "von"), 'puff' = Verkleidung verpufft (vorher sah er aus wie "von")
function verwandlungsZeugen(w, art, von, nach) {
  if (!w.lebt || w.inGrube != null || w.unsichtbar > 0 || jagdZ) return;
  const nebel = sabotage && sabotage.art === 'nebel';
  // Wen erkennen sie? Beim Verpuffen das echte Gesicht – beim Wechsel das, wie er VORHER aussah
  const erkannt = art === 'puff' ? w : von;
  const gesehen = [];
  for (const s of schafe) {
    if (s === w || s.istSpieler || s.mensch || !s.lebt || s.istWolf || s.meldet || s.inGrube != null) continue;
    if (s === erkannt) continue;   // (Sich selbst verpetzt keiner)
    if (dist(s, w) > (nebel ? VERWANDLUNG_NEBEL : VERWANDLUNG_WEITE) || !sichtOk(s, w)) continue;
    s.verdacht = { wer: erkannt, ort: naechsterOrt(w), verwandlung: art, von, nach };
    s.meldet = true;
    s.ziel = { x: GLOCKE.x, y: GLOCKE.y, ort: null }; s.warte = 0; s.amOrt = null; s.jagt = null;
    effektAn(s, 'icon', 2, { text: s === nach ? '😳' : '😱', warte: 0.2 });
    gesehen.push(s);
  }
  if (!gesehen.length) return;
  if (dist(w, spieler) < sicht + 20 || w.istSpieler) setTimeout(() => sound.meckern && sound.meckern(), 250);   // Määäh?!
  const wer = gesehen.map(s => s.name).join(', ');
  const satz = `👀 Oh nein! ${wer} ${gesehen.length > 1 ? 'haben' : 'hat'} gesehen, wie du dich verwandelst – und ${gesehen.length > 1 ? 'rennen' : 'rennt'} zur Glocke! 🔔`;
  if (w.istSpieler) zeigeNachricht(satz, 3.5);
  else if (w.mensch) mpNachrichtAn(w, satz);
}

// 🕳️ Animation: Das Schaf dreht sich und plumpst ins Loch (rein) – oder hüpft im Bogen raus (raus)
function grubenAnimation(w, g, rein) {
  const farbe = w.verkleidet ? w.verkleidet.als.farbe : w.farbe;
  effekte.push({ x: g.x, y: g.y, t: 0.7, max: 0.7, art: rein ? 'grubeRein' : 'grubeRaus', farbe, richtung: w.richtung || 1 });
  funken(g.x, g.y + 10, 18, ['#8a6a44', '#a88a5c', '#5e4630'], 110, 5, 0.7, 120);   // Staub und Erde fliegen
  const hoerbar = w.istSpieler || dist(g, spieler) < sicht + 20;
  if (!hoerbar) return;
  if (rein) { ton(900, 0, 0.35, 'sine', 0.13, 180); setTimeout(() => sound.plumps(), 330); if (w.istSpieler && w.rolle === 'maehneur') koennen('schacht'); }   // (Den Schacht-Ton hört nur der Mäh-genieur selbst – sonst wäre er verraten!) Fiiiuuu – PLUMPS!
  else { ton(250, 0, 0.18, 'sine', 0.2, 900); ton(700, 0.12, 0.1, 'triangle', 0.1, 1200); }   // Boing!
}

function springeInGrube(w, i) {
  const g = KARTE.gruben[i];
  if (jagdZ && !w.istWolf) w.grubenUebrig = Math.max(0, (w.grubenUebrig ?? JAGD_GRUBEN_SPRUENGE) - 1);   // Ein Sprung weniger!
  w.inGrube = i; w.x = g.x; w.y = g.y;
  w.jagt = null; w.ziel = null; w.grubeStart = zeit;
  if (w === spieler) { klickZiel = null; w.grubeSeit = zeit; }
  grubenAnimation(w, g, true);
  if (mp.rolle === 'gast' && w === spieler) { mpSende({ t: 'grube', i }); return; }   // 🌐 Wer dich sieht, rechnet der Gastgeber
  if (!jagdZ) grubenZeugen(g, w);
}

function kletterRaus(w, i) {
  const g = KARTE.gruben[i];
  w.inGrube = null; w.x = g.x; w.y = g.y + (g.wand === 'unten' ? -28 : 28); w.rausZeit = zeit;   // (Nicht in die Wand klettern!)
  grubenAnimation(w, g, false);
  if (mp.rolle === 'gast' && w === spieler) { mpSende({ t: 'raus', i }); return; }
  if (!jagdZ) grubenZeugen(g, w);
}

// 🗺️ Schacht-Karte (wie in Among Us): Jeder Schacht ist mit den 3 nächsten verbunden
const SCHACHT_VERBINDUNGEN = 3;
function schachtNachbarn(i) {
  const G = KARTE.gruben, g = G[i];
  if (!g) return [];
  if (!G.nachbarn) G.nachbarn = [];
  return G.nachbarn[i] ||= G.map((h, j) => j).filter(j => j !== i).sort((a, b) => dist(g, G[a]) - dist(g, G[b])).slice(0, SCHACHT_VERBINDUNGEN);
}
function geheZuSchacht(i) {   // Durch den Tunnel zu einem verbundenen Schacht
  if (spieler.inGrube == null || !schachtNachbarn(spieler.inGrube).includes(i)) return;
  spieler.inGrube = i;
  spieler.x = KARTE.gruben[i].x; spieler.y = KARTE.gruben[i].y;
  sound.klack();
  if (mp.rolle === 'gast') mpSende({ t: 'grubeWechsel', i });
}
function wechsleGrube(richtung) {   // ← → : der Reihe nach durch die verbundenen Schächte
  const nb = schachtNachbarn(spieler.inGrube);
  if (nb.length) geheZuSchacht(richtung > 0 ? nb[0] : nb[nb.length - 1]);   // → = nächster Schacht, ← = weitester
}

function grubenTaste(k) {
  if (k === 'arrowleft' || k === 'a') wechsleGrube(-1);
  else if (k === 'arrowright' || k === 'd') wechsleGrube(1);
  else if (k === 'e' || k === ' ') kletterRaus(spieler, spieler.inGrube);
  else if (k >= '1' && k <= String(SCHACHT_VERBINDUNGEN)) { const nb = schachtNachbarn(spieler.inGrube); if (nb[+k - 1] != null) geheZuSchacht(nb[+k - 1]); }   // 🗺️ 1 2 3
}

function grubenKlick(p) {
  const ziel = schachtZiele().find(z => Math.hypot(p.x - z.px, p.y - z.py) < 26);   // 🗺️ Auf einen Pfeil oder Punkt geklickt?
  if (ziel) { geheZuSchacht(ziel.i); return; }
  if (imRechteck(p, GRUBE_LINKS)) wechsleGrube(-1);
  else if (imRechteck(p, GRUBE_RECHTS)) wechsleGrube(1);
  else if (imRechteck(p, GRUBE_RAUS)) kletterRaus(spieler, spieler.inGrube);
}

// ===== Aktion (E / Leertaste / Knopf) =====
// 🎮 Alle Aktionen, die du gerade machen kannst – jede gehört zu einem eigenen Knopf (art):
// benutzen ✋ · melden 📢 · fressen 🐺 · grube 🕳️ · geier 🦅   (E macht immer die erste)
function aktionDazu(L, art, a, icon) { if (a) L.push({ ...a, art: a.art || art, icon: a.icon || icon }); }
function moeglicheAktion() { return alleAktionen()[0] || null; }
function alleAktionen() {
  if (mp.rolle === 'gast') return alleAktionenGast();
  const L = [];
  if (!spieler.lebt) { aktionDazu(L, 'benutzen', beweisGeistAktion(), '📦'); aktionDazu(L, 'benutzen', geistAufgabeAktion(), '🔧'); return L; }   // Geister: nur Aufgaben (und der Beweiser 📦)
  if (spieler.inGrube != null) return L;
  if (jagdZ) { aktionDazu(L, 'benutzen', jagdAktion(springeInGrube), '🔧'); return L; }
  if (sabotage && !spielerIstWolf && dist(spieler, sabotagePunkt()) < 60) {
    aktionDazu(L, 'benutzen', { text: reparierText(), tun: () => { miniSpiel = sabotageMiniSpiel(); klickZiel = null; } }, '🛠️');   // 🎮
  }
  if (spielerIstWolf && spieler.cooldown <= 0) {
    const opfer = schafe.find(s => s.lebt && !s.istSpieler && !s.istWolf && s.inGrube == null && dist(s, spieler) < FRESS_WEITE && sichtOk(spieler, s) && snsDarfFressen(spieler, s));
    if (opfer) aktionDazu(L, 'fressen', { text: 'Fressen!', tun: () => fressen(opfer, spieler) });
  }
  if (darfInGrube(spieler) && !spieler.traegt) {   // 🕳️ Wölfe und der Mäh-genieur 🪛 (🧶 Mit Wolle passt du nicht rein)
    const g = naechsteGrube(spieler, 50), warte = maehneurWarte(spieler);
    if (g !== null && warte > 0) aktionDazu(L, 'grube', { text: `Grube in ${Math.ceil(warte)}`, tun: () => sound.fehler() });
    else if (g !== null) aktionDazu(L, 'grube', { text: 'In die Grube', tun: () => springeInGrube(spieler, g) });
  }
  if (spieler.rolle === 'geier') { const w = wolle.find(w => dist(spieler, w) < 80); if (w) aktionDazu(L, 'geier', { text: 'Wolle fressen! 🦅', tun: () => geierFrisst(spieler, w) }); }
  else if (!snsMatch()) { const w = wolle.find(w => dist(spieler, w) < 80); if (w) aktionDazu(L, 'melden', fluchAktiv() ? fluchSperre() : { text: 'Wolle melden!', tun: () => starteTreffen(spieler, w) }); }
  const i = spieler.aufgaben.find(i => dist(spieler, ORTE[i]) < 55);
  if (i !== undefined) aktionDazu(L, 'benutzen', { text: ORTE[i].aufgabe, tun: () => { miniSpiel = neuesMiniSpiel(i); klickZiel = null; } }, '🔧');
  if (dist(spieler, GLOCKE) < 70 && !glockeGenutzt) {
    aktionDazu(L, 'benutzen', fluchAktiv() ? fluchSperre() : { text: 'Glocke läuten', tun: () => { glockeGenutzt = true; starteTreffen(spieler, null); } }, '🔔');
  }
  aktionDazu(L, 'benutzen', streichelAktion(), '🐾');   // 🐾
  return L;
}

// 👻 Als Geist an einem Aufgaben-Ort? Dann kannst du die Aufgabe trotzdem machen!
function geistAufgabeAktion() {
  if (jagdZ || spielerIstWolf) return null;
  const i = spieler.aufgaben.find(i => dist(spieler, ORTE[i]) < 55);
  return i === undefined ? null : { text: '👻 ' + ORTE[i].aufgabe, tun: () => { miniSpiel = neuesMiniSpiel(i); klickZiel = null; } };
}

function jagdAktion(rein) {   // 🌕 Werwolf-Jagd: Schafe können in die Gruben springen (der Werwolf nicht!) und Aufgaben machen
  if (spielerIstWolf) return null;
  for (const i of spieler.aufgaben) {
    if (dist(spieler, ORTE[i]) < 55) return { text: ORTE[i].aufgabe, tun: () => { miniSpiel = neuesMiniSpiel(i); klickZiel = null; } };
  }
  const g = naechsteGrube(spieler, 50);
  if (g === null) return null;
  if (!(spieler.grubenUebrig > 0)) return { text: 'Keine Sprünge mehr', tun: () => sound.fehler(), art: 'grube' };
  const warte = JAGD_GRUBE_SPERRE - (zeit - (spieler.rausZeit ?? -99));
  if (warte > 0) return { text: `Grube in ${Math.ceil(warte)}`, tun: () => sound.fehler(), art: 'grube' };
  return { text: 'In die Grube', tun: () => rein(spieler, g), art: 'grube' };
}

function aktion() {
  if (zustand !== 'spiel') return;
  const a = moeglicheAktion();
  if (a) a.tun();
}

// ===== Herden-Treffen =====
function starteTreffen(melder, fund) {
  for (const s of schafe) if (s.traegt) { traegerAblegen(s); s.traegerZiel = null; }   // 🧶 Beim Treffen fällt die Wolle runter
  zustand = 'treffen';
  miniSpiel = null;
  sabotage = null;
  zielModus = false;
  for (const s of schafe) { s.meldet = false; s.fundWolle = null; }
  kopien = [];   // 👥 (Beim Treffen verschwinden die Kopien)
  // 🎭 Beim Treffen fällt jede Verkleidung LEISE ab (wie in Among Us) – sonst puffst du danach vor allen an der Glocke und wirst verpetzt
  for (const s of schafe) { s.verkleidet = null; s.laden = 0; }
  if (fund) sound.wolle(); else sound.glocke();
  if (fund) entgegenAuswerten(fund);   // 🤨 v74: Kam mir da nicht jemand aus DER Richtung entgegen?
  const lebende = schafe.filter(s => s.lebt);
  const aussagen = new Map();
  const anklaeger = [];
  const alibiFuer = new Map();   // 👥 Wer gibt wem ein Alibi?

  for (const s of lebende) {
    if (s.mensch) { aussagen.set(s, '💬 Echter Mitspieler – lies den Chat!'); continue; }
    if (s.istSpieler) {
      const r = ROLLEN[s.rolle];
      aussagen.set(s, (spielerIstWolf ? 'Das bist du (der Wolf 🤫). Wen willst du verdächtigen?' : 'Das bist du! Wen hältst du für den Wolf?') + ` Deine Rolle: ${r.emoji} ${r.name}`);
      continue;
    }
    const teile = [];
    if (s === melder && fund) teile.push(fund.opfer.istSpieler && !mp.aktiv ? `Ich hab DEINE Wolle ${fund.ort.bei} gefunden! 😱` : `Ich hab Wolle von ${fund.opfer.name} ${fund.ort.bei} gefunden! 😱`);
    if (!s.istWolf && s.verdacht && s.verdacht.wer.lebt) {
      const v = s.verdacht;
      const nm = x => x.istSpieler && !mp.aktiv ? 'DIR' : x.name;
      if (v.verwandlung === 'wechsel') {   // 🎭
        teile.push(v.nach === s
          ? (v.wer.istSpieler && !mp.aktiv ? `DU hast dich ${v.ort.bei} in MICH verwandelt!! Da gibt's jetzt ZWEI von mir! Wolf! 😳` : `${v.wer.name} hat sich ${v.ort.bei} in MICH verwandelt!! Da gibt's jetzt ZWEI von mir! Wolf! 😳`)
          : `Ich hab ${v.ort.bei} gesehen: Aus ${nm(v.von)} wurde plötzlich ${v.nach.name}! Verkleiden können nur Wölfe! 🎭`);
      } else if (v.verwandlung === 'puff') {   // 💨
        teile.push(`Ich war ${v.ort.bei}, da hat es PUFF gemacht – und aus ${v.von.name} wurde ${v.wer.istSpieler && !mp.aktiv ? 'DU' : v.wer.name}! Das war eine Verkleidung! 🎭💨`);
      } else if (v.doppelt) {   // 👥
        teile.push(v.zweimal
          ? `Ich hab ${nm(v.wer)} ${v.ort.bei} ZWEIMAL gleichzeitig gesehen!! Einer davon war eine Kopie – Doppelwolf! 👥😳`
          : `Ich hab gesehen, wie sich ${nm(v.wer)} ${v.ort.bei} VERDOPPELT hat! PUFF – plötzlich waren da zwei! 👥`);
      } else if (v.grube) {
        teile.push(v.wer.istSpieler && !mp.aktiv
          ? 'Ich hab gesehen, wie DU in eine Grube gesprungen bist! Das können nur Wölfe! 🕳️'
          : `Ich hab gesehen, wie ${v.wer.name} ${v.ort.bei} in eine Grube gesprungen ist! Das können nur Wölfe! 🕳️`);
      } else if (v.keinLicht) {
        teile.push(v.wer.istSpieler && !mp.aktiv
          ? `DU warst ${v.ort.bei} bei „${v.ort.aufgabe}“ – aber nichts hat geleuchtet! Nur Wölfe tun so! 🤨`
          : `${v.wer.name} war ${v.ort.bei} bei „${v.ort.aufgabe}“ – aber nichts hat geleuchtet! Nur Wölfe tun so! 🤨`);
      } else if (v.getragen) {   // 🧶
        teile.push(v.wer.istSpieler && !mp.aktiv
          ? `Ich hab DICH ${v.ort.bei} gesehen – mit der WOLLE von ${v.opferName} auf dem Rücken!! 🧶😱`
          : `Ich hab ${v.wer.name} ${v.ort.bei} gesehen – mit der WOLLE von ${v.opferName} auf dem Rücken!! 🧶😱`);
      } else if (v.snitch) {   // 🔍 v79
        teile.push(v.wer.istSpieler && !mp.aktiv ? 'Der Snitch hat es verraten: DU bist ein Wolf! Du leuchtest ROT! 🔍🐺' : `Der Snitch hat es verraten: ${v.wer.name} ist ein Wolf! Schaut, wie rot er leuchtet! 🔍🐺`);
      } else if (v.flucht) {   // 🏃 v74
        teile.push(v.wer.istSpieler && !mp.aktiv
          ? `Ich hab gesehen, wie DU ${v.ort.bei} von der Wolle WEGGELAUFEN bist! 🏃💨`
          : `Ich hab gesehen, wie ${v.wer.name} ${v.ort.bei} von der Wolle WEGGELAUFEN ist! 🏃💨`);
      } else if (v.entgegen) {   // 🤨 v74
        teile.push(v.wer.istSpieler && !mp.aktiv
          ? `DU bist mir vor ${v.vor} Sekunden entgegengekommen – genau aus der Richtung, wo die Wolle lag! Sus! 🤨`
          : `${v.wer.name} ist mir vor ${v.vor} Sekunden entgegengekommen – genau aus der Richtung, wo die Wolle lag! Sus! 🤨`);
      } else if (v.komisch) {
        teile.push(v.wer.istSpieler && !mp.aktiv
          ? `DU hast dich ${v.ort.bei} total komisch benommen! Verdächtig! 🤨`
          : `${v.wer.name} hat sich ${v.ort.bei} total komisch benommen! Verdächtig! 🤨`);
      } else if (v.nase) {
        s.verraten = true;   // 🔪 (Jetzt weiß jeder: Das ist die Spürnase!)
        teile.push(v.wer.istSpieler && !mp.aktiv
          ? 'Ich hab an DIR geschnuppert: Du riechst nach WOLF! 👃'
          : `Ich hab an ${v.wer.name} geschnuppert: riecht nach WOLF! 👃`);
      } else {
        teile.push(v.wer.istSpieler && !mp.aktiv
          ? `Ich hab gesehen, wie DU dich ${v.ort.bei} an jemanden rangeschlichen hast! 😨`
          : `Ich hab gesehen, wie ${v.wer.name} sich ${v.ort.bei} an jemanden rangeschlichen hat! 😨`);
      }
      anklaeger.push(s);
    }
    // 👥 Alibi (von einer Kopie ...): „Der war doch die ganze Zeit bei mir!“
    if (!s.istWolf && s.alibi && s.alibi.wer.lebt && !(s.verdacht && s.verdacht.wer === s.alibi.wer) && teile.length < 2) {
      const a = s.alibi.wer;
      teile.push(a.istSpieler && !mp.aktiv ? `DU warst die ganze Zeit bei mir ${s.alibi.ort.bei} – du kannst es nicht gewesen sein! 🛡️` : `${a.name} war die ganze Zeit bei mir ${s.alibi.ort.bei} – ${a.name} kann es nicht gewesen sein! 🛡️`);
      alibiFuer.set(s, a);
    }
    s.alibi = null;
    // ✨ Wen hat es bei einer Beweis-Aufgabe gesehen?
    if (!s.istWolf) for (const [b, nr] of s.sicher) {
      if (!b.lebt || teile.length > 1) continue;
      teile.push(b.istSpieler && !mp.aktiv ? `Ich hab DICH ${ORTE[nr].bei} leuchten sehen – du bist ein echtes Schaf! ✨` : `Ich hab ${b.name} ${ORTE[nr].bei} leuchten sehen – echtes Schaf! ✨`);
      break;
    }
    if (!teile.length && s.rolle === 'ziege') {
      s.verraten = true;   // 🔪 (Die Ziege verrät sich selbst ...)
      teile.push(zufall(['Hihi, vielleicht war ich\'s ja ... 😏', 'Ich sag nicht, wo ich war! 🙊', 'Määäck ... äh, ich meine: Mäh! 🐑']));
    }
    if (!teile.length) {
      let ort = s.letzterOrt;
      // Der Wolf schwindelt oft!
      if (s.istWolf && Math.random() < 0.6) ort = zufall([...ORTE, GLOCKE].filter(o => o !== s.letzterOrt));
      teile.push(zufall([`Ich war ${ort.bei}.`, `Ich war gerade ${ort.bei}, ehrlich!`, `Ich hab ${ort.bei} gearbeitet.`]));
    }
    aussagen.set(s, teile.join(' '));
  }

  // Wer beschuldigt wird, wehrt sich
  const gegen = [];   // 🐺 Wölfe, die zurück beschuldigen
  const du1 = x => x.istSpieler && !mp.aktiv ? 'DU' : x.name, du4 = x => x.istSpieler && !mp.aktiv ? 'DICH' : x.name;
  for (const a of anklaeger) {
    const b = a.verdacht.wer;
    if (b.istSpieler || b.mensch || b === melder) continue;
    if (b.rolle === 'ziege') aussagen.set(b, 'Hihi ... vielleicht war ich\'s ja! 😏');
    else if (b.istWolf) {   // 🧠 Der Wolf schlägt zurück!
      const ort = (b.letzterOrt || GLOCKE).bei;
      aussagen.set(b, zufall([
        `Was?! ${du1(a)} lügt! ${du1(a)} will nur von sich ablenken – ich glaub, ${du1(a)} ist der Wolf! 😤`,
        `Quatsch! Ich war die ganze Zeit ${ort}! Wieso schleicht ${du1(a)} eigentlich die ganze Zeit hinter mir her?! 🤨`,
        `Ich?! Ich hab ${ort} gearbeitet! ${du1(a)} beschuldigt mich nur, weil ${du1(a)} SELBST der Wolf ist! 😤`,
      ]));
      gegen.push({ von: b, wer: a });
      // Ein anderer Wolf gibt ihm schnell ein Alibi
      const freund = lebende.find(o => o.istWolf && o !== b && !o.istSpieler && !o.mensch && !anklaeger.some(x => x.verdacht.wer === o) && !alibiFuer.has(o));
      if (freund && Math.random() < 0.5) { aussagen.set(freund, `Stimmt nicht! ${b.name} war die ganze Zeit bei mir ${ort}! 🛡️`); alibiFuer.set(freund, b); }
    }
    else aussagen.set(b, `Was?! Das war ich nicht! 😢 Ich war ${b.letzterOrt.bei}, ehrlich!`);
  }
  // 🗣️ Ein Computer-Wolf schwärzt ein echtes Schaf an – am liebsten eins, das wirklich in der Nähe vom Tatort war!
  let wolfTipp = null;
  const tippWolf = mischen(lebende.filter(w => w.istWolf && !w.istSpieler && !w.mensch && w.rolle !== 'luegner' && !alibiFuer.has(w)
    && !anklaeger.some(a => a.verdacht.wer === w) && !gegen.some(g => g.von === w)))[0];
  if (tippWolf && Math.random() < WOLF_TIPP_CHANCE) {
    const unschuldig = lebende.filter(o => !o.istWolf && o !== tippWolf);
    let wer = null, satz = '';
    const petzer = anklaeger.filter(a => a.verdacht.wer.istWolf && a.lebt && a !== tippWolf);
    if (petzer.length) {   // Wer einen Wolf verpetzt, wird angeschwärzt
      wer = zufall(petzer);
      satz = `Ich trau ${du4(wer)} nicht! Wer so schnell auf andere zeigt, will doch nur von sich ablenken! 🤨`;
    } else if (fund && fund.wo) {   // Wer war beim HAPS am nächsten dran? (Das stimmt sogar – darum glauben es manche!)
      const nah = unschuldig.map(o => ({ o, p: fund.wo[schafe.indexOf(o)] })).filter(x => x.p && dist(x.p, fund) < 450).sort((a, b) => dist(a.p, fund) - dist(b.p, fund))[0];
      if (nah) { wer = nah.o; satz = `Ich hab ${du4(wer)} vorhin ganz nah ${fund.ort.bei} gesehen – genau da, wo die Wolle lag! 🤨`; }
    }
    if (!wer && unschuldig.length && Math.random() < 0.5) {
      wer = zufall(unschuldig);
      satz = zufall([`${du1(wer)} ist mir vorhin die ganze Zeit hinterhergeschlichen ... voll komisch! 🤨`, `Ich hab ${du4(wer)} ${zufall(ORTE).bei} gesehen – aber da hat gar nichts geklappt mit der Aufgabe! 🤨`]);
    }
    if (wer) {
      const alt = aussagen.get(tippWolf);
      aussagen.set(tippWolf, (tippWolf === melder && fund ? alt + ' ' : '') + satz);
      if (!wer.istSpieler && !wer.mensch && wer.rolle !== 'ziege') aussagen.set(wer, `${aussagen.get(wer)} Und ich war's NICHT, ${tippWolf.name}! 😢`);
      wolfTipp = { von: tippWolf, wer };
    }
  }

  let grund;
  if (!fund) grund = melder.istSpieler ? 'Du hast die Glocke geläutet!' : `${melder.name} ist zur Glocke gerannt und hat geläutet! 🔔`;
  else if (melder.istSpieler) grund = `Du hast Wolle von ${fund.opfer.name} gefunden!`;
  else if (fund.opfer.istSpieler) grund = `${melder.name} hat deine Wolle gefunden! 👻`;
  else grund = `${melder.name} hat Wolle von ${fund.opfer.name} gefunden!`;

  wolle = [];
  treffen = { grund, lebende, aussagen, anklaeger, alibiFuer, phase: 'waehlen', stimmen: null, raus: null, skip: 0, ergebnis: '', luege: null,
    pakete: [], hinweise: [], wolfTipp, gegen };
  notizOffen = false;
  treffenPopup = { t: zeit, fund: !!fund, melder, opfer: fund ? fund.opfer : null, text: grund };   // 💥
  if (fund) treffenAkten(melder, fund);   // 📒 Die Mordschafe bekommen alle Infos
  treffenGeschenke();   // 📦 Wer hat ein Geheim-Geschenk bekommen?
  for (const s of lebende) {   // Bot-Schafe erzählen von ihrem Geschenk
    const g = s.geschenk;
    if (!g || s.istSpieler || s.mensch) continue;
    s.geschenk = null;
    if (s.istWolf) continue;   // (Ein Wolf behält das lieber für sich ...)
    const k = g.kandidaten.filter(o => o.lebt);
    const namen = du => k.map(o => o.istSpieler && !mp.aktiv ? du : o.name).join(' und ');
    const was = g.art === 'wolle' ? `Wolle, halb ${g.farben.map(x => FARB_NAMEN[x] || '?').join(' und halb ')} gefärbt!`
      : g.art === 'tinte' ? `ein Tinten-Bild: Der Wolf war ${ortVon(g.ortNr).bei}! Da waren ${namen('DU')}.`
      : `Pfotenspuren! Sie führten zu ${namen('DIR')}!`;
    aussagen.set(s, `👻 ${g.vonDu ? 'DEIN Geist' : 'Der Geist von ' + g.von} hat mir heimlich was geschickt: ${was}`);
    s.erzaehlt = true;
    if (k.length) treffen.hinweise.push(k);
  }
  if (treffen.hinweise.length) {   // 🕵️ Wer kann aus dem Beweis etwas schließen?
    const liste = treffen.hinweise[treffen.hinweise.length - 1];
    for (const s of lebende) {
      if (s.istSpieler || s.mensch || liste.length < 2 || s.erzaehlt) continue;
      const nameV = o => o.istSpieler && !mp.aktiv ? 'DU' : o.name;
      if (s.istWolf) { if (liste.includes(s)) aussagen.set(s, 'Ich steh im Beweis?! Das ist eine FALLE! Ich war\'s nicht! 😤'); continue; }
      const k = beweisRest(s, treffen);
      if (k.length !== 1 || (s.verdacht && s.verdacht.wer.lebt)) continue;
      const grund2 = liste.includes(s) ? 'Ich steh im Beweis, aber ICH war\'s nicht!' : 'Die anderen hab ich leuchten sehen!';
      aussagen.set(s, `${grund2} Also war es ${nameV(k[0])}! 🕵️`);
    }
  }
  for (const s of lebende) s.erzaehlt = false;
  luegeWahl = false; schlachtWahl = null; hammerWahl = false;

  // 🤥 Ein Computer-Lügenbaron schwindelt die Herde an
  for (const w of lebende) {
    if (treffen.luege || !w.istWolf || w.rolle !== 'luegner' || w.istSpieler || w.mensch || Math.random() > LUEGE_BOT_CHANCE) continue;
    const opfer = lebende.filter(o => !o.istWolf && o.rolle !== 'ziege');
    const raecher = anklaeger.filter(a => a.verdacht.wer.istWolf && a.lebt);   // Wer einen Wolf verpetzt, wird zurück angeschwärzt!
    const ziel = raecher.length ? zufall(raecher) : zufall(opfer);
    if (ziel) luegen(w, ziel, (w === melder && fund) || anklaeger.some(a => a.verdacht.wer === w));
  }
  schlachtBotPlanen(treffen);   // 🔪 Rät ein Computer-Schlachter?
  if (mp.rolle === 'host') mpTreffenGestartet(melder, fund);
  for (const s of lebende) {   // 📸 Ein Computer-Fotograf hat jemanden erwischt!
    if (s.istSpieler || s.mensch || s.rolle !== 'fotograf' || !s.foto || !s.foto.fang || treffen.foto) continue;
    fotoZeigen(s, null);
  }
}

// 🤥 Der Lügenbaron "von" erzählt eine Lüge über "wer"
// behalten = true: Was er vorher gesagt hat, bleibt stehen (z. B. "Ich hab Wolle gefunden!")
function luegen(von, wer, behalten) {
  const t = treffen;
  if (!t || t.luege || !von.lebt || !wer || !wer.lebt || wer === von || wer.istWolf) return false;
  const ort = zufall(ORTE);
  const du = wer.istSpieler && !mp.aktiv;   // Lügt er über DICH?
  const name = du ? 'DU' : wer.name;
  const satz = zufall(du ? [
    `Ich hab gesehen, wie DU ${ort.bei} in eine Grube gesprungen bist! Das können nur Wölfe! 🕳️`,
    `Ich hab gesehen, wie DU dich ${ort.bei} an jemanden rangeschlichen hast! 😨`,
    `DU hattest ${ort.bei} lauter Wolle im Maul! Ich hab's genau gesehen! 😱`,
  ] : [
    `Ich hab gesehen, wie ${name} ${ort.bei} in eine Grube gesprungen ist! Das können nur Wölfe! 🕳️`,
    `Ich hab gesehen, wie ${name} sich ${ort.bei} an jemanden rangeschlichen hat! 😨`,
    `${name} hatte ${ort.bei} lauter Wolle im Maul! Ich hab's genau gesehen! 😱`,
  ]);
  t.luege = { von, wer, satz };

  // Was steht auf der Karte vom Lügner?
  if (von.istSpieler) t.aussagen.set(von, `🤥 Du hast gelogen: „${satz}“`);
  else t.aussagen.set(von, (behalten && !von.mensch ? t.aussagen.get(von) + ' ' : '') + satz);

  const vonName = von.istSpieler && !mp.aktiv ? 'DU' : von.name;
  const luegt = vonName === 'DU' ? 'DU lügst' : `${vonName} lügt`;
  // Das angeschwärzte Schaf wehrt sich
  if (!wer.istSpieler && !wer.mensch) {
    if (wer.rolle === 'ziege') t.aussagen.set(wer, 'Hihi ... vielleicht war ich\'s ja wirklich! 😏');
    else if ((t.aussagen.get(wer) || '').startsWith('👻')) t.aussagen.set(wer, `${t.aussagen.get(wer)} Und: ${luegt}! 😢`);   // (Geschenk nicht vergessen!)
    else t.aussagen.set(wer, `Was?! ${luegt}! 😢 Ich war ${wer.letzterOrt.bei}, ehrlich!`);
  }
  // ✨ Wer "wer" bei einer Beweis-Aufgabe gesehen hat, weiß: Das ist gelogen!
  for (const s of t.lebende) {
    if (s.istSpieler || s.mensch || s.istWolf || s === wer || s === von || !s.sicher.has(wer)) continue;
    t.luege.entlarvt = true;
    const o = ORTE[s.sicher.get(wer)];
    t.aussagen.set(s, du
      ? `Quatsch! Ich hab DICH ${o.bei} leuchten sehen – ${luegt}! 🤨`
      : `Quatsch! Ich hab ${wer.name} ${o.bei} leuchten sehen – ${luegt}! 🤨`);
  }
  return true;
}
// Was macht die Lüge mit einem Bot-Schaf? (Gibt zurück, wen es wählt – oder undefined)
function luegenStimme(s, t) {
  const l = t.luege;
  if (!l || s === l.von || !l.wer.lebt || !l.von.lebt) return undefined;
  if (s === l.wer || s.sicher.has(l.wer)) return l.von;   // "Der lügt doch!"
  if (l.entlarvt) return Math.random() < LUEGE_ENTLARVT ? l.von : undefined;   // Jemand hat "Quatsch!" gerufen – aufgeflogen!
  if (Math.random() < LUEGE_GLAUBEN) return l.wer;        // Reingefallen ...
  return undefined;
}

// 📦 Treffen fängt an: Dein Geheim-Geschenk siehst nur DU
function treffenGeschenke() {
  beweisWahl = null; geschenkAnzeige = null; verkleidWahl = false;
  for (const s of schafe) s.laden = 0;   // 👻 (Beim Treffen wird keiner mehr unsichtbar)
  meinTreffenPaket = spieler.geschenk ? { text: `👻 Nur für dich – ${geschenkText(spieler.geschenk)}`, art: spieler.geschenk.art, farben: spieler.geschenk.farben } : null;
  spieler.geschenk = null;
  if (treffen) treffen.pakete = meinTreffenPaket ? [meinTreffenPaket] : [];
}
// 📦 Wer aus dem Beweis kann es noch sein – aus Sicht von Schaf s?
// (Sich selbst und Schafe, die es leuchten gesehen hat, streicht es durch – wie ein Detektiv!)
function beweisRest(s, t) {
  if (!t.hinweise || !t.hinweise.length) return [];
  return t.hinweise[t.hinweise.length - 1].filter(o => o.lebt && o !== s && !s.sicher.has(o));
}
// Wen aus dem Beweis wählt ein Bot-Schaf? (undefined = der Beweis hilft ihm nicht)
function beweisStimme(s, t, wahl) {
  const k = beweisRest(s, t);
  if (k.length === 1) return k[0];   // Nur einer bleibt übrig: Der war's!
  if (wahl && k.includes(wahl) && Math.random() < BEWEIS_FOLGEN) return wahl;   // Du bist der Detektiv – die Herde folgt dir
  return undefined;
}
// Echte Schafe, die in einem Beweis stehen (auf die zeigen die Wölfe gern!)
function beweisUnschuldige(t) {
  return (t.hinweise || []).flat().filter(o => o.lebt && !o.istWolf);
}

function abstimmen(wahl) {
  const t = treffen;
  const stimmen = new Map();
  if (mp.rolle === 'host') {   // Multiplayer: Die Stimmen aller echten Spieler
    for (const [s, z] of mp.stimmen) if (s.lebt) stimmen.set(s, z);
    wahl = mp.stimmen.get(spieler) || null;
  } else if (spieler.lebt) stimmen.set(spieler, wahl);   // Geister dürfen nicht abstimmen

  for (const s of t.lebende) {
    if (s.istSpieler || s.mensch) continue;
    const andere = t.lebende.filter(o => o !== s);
    let ziel;
    if (s.istWolf) {
      const gegenUns = t.anklaeger.filter(a => a.verdacht.wer.istWolf);   // Wer verpetzt einen Wolf?
      if (t.foto && t.foto.fang && t.foto.fang.istWolf && t.foto.von.lebt) gegenUns.push(t.foto.von);   // 📸 Der Fotograf muss weg!
      const beschuldigt = t.anklaeger.map(a => a.verdacht.wer).filter(b => !b.istWolf && b.lebt);
      // 🧠 Ist ein anderer Wolf sowieso dran? Dann stimmt er mit – so fällt er selbst nicht auf!
      const dran = t.lebende.find(o => o.istWolf && o !== s && (o.entlarvt || (t.foto && t.foto.fang === o) || t.anklaeger.filter(a => a.verdacht.wer === o).length >= 2));
      if (dran && Math.random() < 0.6) ziel = dran;
      else if (gegenUns.length) ziel = zufall(gegenUns);
      else if (t.luege && t.luege.wer.lebt) ziel = t.luege.wer;   // 🤥 Wölfe halten zusammen
      else if (t.wolfTipp && t.wolfTipp.wer.lebt) ziel = t.wolfTipp.wer;   // 🗣️ Auf den, den ein Wolf angeschwärzt hat!
      else if (beweisUnschuldige(t).length) ziel = zufall(beweisUnschuldige(t));   // 📦 Auf die falsche Spur zeigen!
      else if (beschuldigt.length) ziel = zufall(beschuldigt);
      else if (wahl && !wahl.istWolf) ziel = wahl;
      else ziel = zufall(andere.filter(o => !o.istWolf));
    } else if (t.foto && t.foto.fang && t.foto.fang.lebt && t.foto.fang !== s) {
      ziel = t.foto.fang;   // 📸 Auf dem Foto sieht man's doch!
    } else if (t.lebende.some(o => o.entlarvt && o.istWolf)) {
      ziel = t.lebende.find(o => o.entlarvt && o.istWolf);   // 🤠 Der ROTE da – das ist der Wolf!
    } else if (s.verdacht && s.verdacht.wer.lebt) {
      ziel = s.verdacht.wer;
    } else if ((ziel = beweisStimme(s, t, wahl)) !== undefined) {
      // 📦 Der Beweis hat entschieden
    } else if ((ziel = luegenStimme(s, t)) !== undefined) {
      // 🤥 Die Lüge hat entschieden
    } else if (t.wolfTipp && t.wolfTipp.wer !== s && t.wolfTipp.wer.lebt && Math.random() < WOLF_TIPP_GLAUBEN) {
      ziel = t.wolfTipp.wer;   // 🗣️ Reingefallen auf den Wolf ...
    } else if (t.gegen && t.gegen.some(g => g.wer !== s && g.wer.lebt) && Math.random() < GEGEN_GLAUBEN) {
      ziel = t.gegen.find(g => g.wer !== s && g.wer.lebt).wer;   // 🐺 Der Wolf hat zurück beschuldigt – und ich glaub's ...
    } else {
      const r = Math.random();
      if (wahl && wahl !== s && r < (spielerIstWolf ? 0.4 : 0.55)) ziel = wahl;   // Folgt deiner Stimme
      else if (r < 0.8) ziel = null;                     // Überspringen
      else ziel = zufall(andere);
    }
    if (ziel && !ziel.lebt) ziel = null;   // (🔪 Schon gefressen!)
    if (ziel && !s.istWolf && t.alibiFuer && [...t.alibiFuer.values()].includes(ziel) && !(s.verdacht && s.verdacht.wer === ziel)
      && (t.alibiFuer.get(s) === ziel || Math.random() < 0.6)) ziel = null;   // 👥 „Der hat doch ein Alibi!“
    if (ziel && ((s.sicher && s.sicher.has(ziel)) || ziel.lassoEcht) && !s.istWolf) ziel = null;   // (🤠 Das Lasso hat's gezeigt!)   // ✨ Das ist ein echtes Schaf – das hab ich gesehen!
    stimmen.set(s, ziel);
  }

  // Stimmen zählen
  const zaehler = new Map();
  let skip = 0;
  for (const z of stimmen.values()) {
    if (z) zaehler.set(z, (zaehler.get(z) || 0) + 1); else skip++;
  }
  let max = 0, raus = null, gleich = false;
  for (const [s, n] of zaehler) {
    if (n > max) { max = n; raus = s; gleich = false; }
    else if (n === max) gleich = true;
  }
  if (gleich || max <= skip) raus = null;

  t.stimmen = stimmen; t.raus = raus; t.skip = skip; t.phase = 'ergebnis';
  if (raus && raus.istWolf && stimmen.get(spieler) === raus) kosmetikPunkt('wolfErwischt');   // 🪙 🕵️
  if (!raus) sound.hmm(); else sound.trommel();
  if (!raus) t.ergebnis = 'Niemand wurde vom Hof gejagt. 🤷';
  else if (raus.istSpieler && !mp.aktiv) t.ergebnis = 'Die Herde jagt DICH vom Hof ... 😱';
  else t.ergebnis = `${raus.name} wird vom Hof gejagt ... 😱`;
  lassoBotPlanen(t);   // 🤠 Wirft ein Computer-Lassoschaf?
  if (mp.rolle === 'host') mpErgebnis();
}

// ===== 🤠 Lassoschaf =====
function lassoUebrig(s) { return (E.lassoAnzahl ?? 1) - (s.lassoBenutzt || 0); }
// Darf s gerade das Lasso werfen?
function kannLasso(s) {
  const t = treffen;
  return !!(t && t.phase === 'ergebnis' && t.raus && !t.lasso && !jagdZ && s && s.lebt && !s.istWolf
    && s.rolle === 'lasso' && s !== t.raus && lassoUebrig(s) > 0 && !(mp.rolle === 'gast' && t.lassoGesendet));
}
// YIIIHAAA! (nur Gastgeber / Einzelspieler)
function lassoWerfen(von) {
  const t = treffen, wer = t.raus;
  von.lassoBenutzt = (von.lassoBenutzt || 0) + 1;
  von.verraten = true;   // 🔪 (Jetzt weiß jeder: Das ist das Lassoschaf!)
  t.lasso = { von, wer, t0: zeit, wolf: wer.istWolf, ziege: wer.rolle === 'ziege' };
  t.lassoBot = null;
  t.raus = null;   // Keiner fliegt raus!
  lassoErgebnis(t);
  koennen('lasso', 'lasso');
  if (mp.rolle === 'host') { mp.ergebnisZeit = zeit + LASSO_DAUER; mpTreffenSenden(); chatSystem(`🤠 ${von.name} hat ${wer.name} mit dem Lasso zurückgeholt!`); }
}
// Was passiert, wenn man sieht, was im Lasso hängt?
function lassoErgebnis(t) {
  const { von, wer } = t.lasso;
  const hat = von.istSpieler && !mp.aktiv ? 'Du hast' : `${von.name} hat`;
  if (t.lasso.wolf) {
    wer.entlarvt = true;   // Ab jetzt sehen ihn ALLE rot!
    if (von === spieler) kosmetikPunkt('lassoWolf');   // 🪙
    t.ergebnis = `🤠 ${hat} ${wer.name} geangelt – ES IST EIN WOLF! 🐺`;
  } else {
    wer.lassoEcht = true;  // Die Bots wissen jetzt: echt!
    t.ergebnis = t.lasso.ziege ? `🤠 ${hat} ${wer.name} geangelt – kein Wolf, aber eine ZIEGE! 🐐`
                               : `🤠 ${hat} ${wer.name} geangelt – ein echtes Schaf! 🐑`;
  }
}
// Computer-Lassoschafe überlegen: Lohnt sich das Lasso?
function lassoBotPlanen(t) {
  if (!t.raus || jagdZ) return;
  for (const s of mischen(t.lebende.filter(x => !x.istSpieler && !x.mensch && kannLasso(x)))) {
    let chance = t.stimmen.get(s) === t.raus ? 0.1 : 0.45;   // Hab ich selbst gegen ihn gestimmt?
    if (s.sicher.has(t.raus) || t.raus.lassoEcht) chance = 1;  // ✨ Den kenn ich – der ist echt!
    if (s.verdacht && s.verdacht.wer === t.raus) chance = 0;
    if (Math.random() < chance) { t.lassoBot = { s, wann: zeit + 1.2 + Math.random() }; return; }
  }
}
function lassoUpdate() {
  const t = treffen;
  if (!t || zustand !== 'treffen' || !t.lassoBot || mp.rolle === 'gast') return;
  if (!kannLasso(t.lassoBot.s)) { t.lassoBot = null; return; }
  if (zeit >= t.lassoBot.wann) lassoWerfen(t.lassoBot.s);
}
// Klick auf "Vote stoppen". true = Klick wurde benutzt
function lassoKlick(p) {
  if (!kannLasso(spieler) || !imRechteck(p, LASSO_KNOPF)) return false;
  if (mp.rolle === 'gast') { treffen.lassoGesendet = true; mpSende({ t: 'lasso' }); koennen('lasso', 'lasso'); }
  else lassoWerfen(spieler);
  return true;
}
// Darf man schon weiter? (Erst wenn die Lasso-Show vorbei ist)
function lassoFertig() {
  const t = treffen;
  return !t || (!t.lassoBot && !(t.lasso && zeit - t.lasso.t0 < LASSO_DAUER));
}
// Das Lasso fliegt von Karte zu Karte und zieht den Rausgeworfenen zurück
function zeichneLasso() {
  const t = treffen, l = t.lasso;
  if (!l) return;
  const karten = kartenRechtecke();
  const a = karten.find(k => k.s === l.von), b = karten.find(k => k.s === l.wer);
  if (!a || !b) return;
  const w = zeit - l.t0;
  const ax = a.x + a.w / 2, ay = a.y + a.h / 2, bx = b.x + b.w / 2, by = b.y + b.h / 2;
  const f = Math.min(1, w / 0.8);   // Das Lasso fliegt ...
  const hx = ax + (bx - ax) * f, hy = ay + (by - ay) * f - Math.sin(f * Math.PI) * 90;
  // Seil
  ctx.strokeStyle = '#c8954a'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(ax, ay);
  ctx.quadraticCurveTo((ax + hx) / 2, Math.min(ay, hy) - 60 * (1 - f) - 20, hx, hy); ctx.stroke();
  ctx.strokeStyle = '#8a5a22'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 6]); ctx.stroke(); ctx.setLineDash([]);
  // Schlinge: dreht sich in der Luft, dann zieht sie sich um die Karte zu
  if (f < 1) {
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(zeit * 14);
    ctx.strokeStyle = '#c8954a'; ctx.lineWidth = 4;
    ellipse(0, 0, 26, 12); ctx.stroke();
    ctx.restore();
  } else {
    const zu = Math.min(1, (w - 0.8) / 0.4);
    ctx.strokeStyle = '#c8954a'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(bx, by, b.w / 2 + 14 - zu * 10, b.h / 2 + 14 - zu * 10, 0, 0, Math.PI * 2); ctx.stroke();
  }
  text('🤠', ax, a.y + 4 + Math.sin(zeit * 10) * 3, 30, '#fff', 'center', false);
  if (w > 0.8 && w < LASSO_ZEIGEN) text('HAB DICH!', bx, b.y - 6, 18, '#ffd166');
  if (w >= LASSO_ZEIGEN) {   // Und? Was ist es?
    const gr = 1 + Math.max(0, 0.4 - (w - LASSO_ZEIGEN)) * 2;
    ctx.fillStyle = l.wolf ? 'rgba(255,40,40,0.35)' : 'rgba(74,222,128,0.28)';
    rundesRechteck(b.x, b.y, b.w, b.h, 12); ctx.fill();
    text(l.wolf ? '🐺' : (l.ziege ? '🐐' : '🐑'), bx, by, 50 * gr, '#fff', 'center', false);
    text(l.wolf ? 'WOLF!' : (l.ziege ? 'ZIEGE!' : 'ECHT!'), bx, b.y + b.h - 16, 20, l.wolf ? '#ff4d4d' : '#4ade80');
  }
}

// ===== 🔪 Schlachter =====
// Wie oft darf s bei DIESEM Treffen noch raten? (Idee von Tobias: unendlich oft im Spiel,
// aber pro Treffen nur 1-mal – und für jedes gefressene Schaf 1-mal mehr: 1 Kill = 2-mal)
function schlachtProTreffen(s) { return 1 + (s.kills || 0); }
function schlachtUebrig(s) {
  const t = treffen;
  if (!t) return 0;
  if (mp.rolle === 'gast' && s === spieler) return t.schlachtRest ?? 1;   // (Das weiß der Gastgeber)
  return schlachtProTreffen(s) - ((t.geraten && t.geraten.get(s)) || 0);
}
// Welche Rollen kann man raten? (Nur die, die es in diesem Spiel geben kann)
function schlachtRollen() {
  return ['normal', ...SCHAF_ROLLEN, 'ziege', 'geier'].filter(r => r === 'normal' || (E.anzahl ? (E.anzahl[r] || 0) > 0 : (r !== 'ziege' && r !== 'geier') || E.ziege));
}
// Läuft gerade die Rate-Show?
function schlachtLaeuft() {
  const s = treffen && treffen.schlacht;
  return !!(s && (zeit - s.t0 < SCHLACHT_DAUER || (mp.rolle !== 'gast' && !s.fertig)));
}
// Darfst DU gerade raten?
function kannSchlachten() {
  const t = treffen;
  return !!(t && t.phase === 'waehlen' && !jagdZ && spieler.lebt && spieler.istWolf && spieler.rolle === 'schlachter'
    && schlachtUebrig(spieler) > 0 && !schlachtLaeuft() && !(zeit - (t.schlachtGesendet ?? -99) < 2) && !(mp.aktiv && mp.gewaehlt));
}
// Der Schlachter "von" rät: "wer" ist "rolle" (nur Gastgeber / Einzelspieler)
function schlachten(von, wer, rolle) {
  const t = treffen;
  if (!t || t.phase !== 'waehlen' || schlachtLaeuft() || !von || !von.lebt || !von.istWolf || von.rolle !== 'schlachter' || schlachtUebrig(von) <= 0) return false;
  if (!wer || wer === von || !wer.lebt || wer.istWolf || !t.lebende.includes(wer) || !schlachtRollen().includes(rolle)) return false;
  if (!t.geraten) t.geraten = new Map();
  t.geraten.set(von, (t.geraten.get(von) || 0) + 1);
  const richtig = wer.rolle === rolle;
  if (richtig && von === spieler) kosmetikPunkt('geraten');   // 🪙
  const opfer = richtig ? wer : von;
  opfer.lebt = false;
  geistAufgaben(opfer);   // 👻
  opfer.aufgabeAktiv = null;
  if (richtig && opfer.rolle === 'beweiser') {   // 📦 Der Beweiser weiß jetzt, wer der Schlachter ist!
    opfer.beweisWolf = von;
    if (opfer.istSpieler) opfer.beweisBereit = true;
    else if (!opfer.mensch) opfer.beweisFlug = 3 + Math.random() * 6;
  }
  if (opfer === spieler) beweisWahl = null;
  if (mp.stimmen) mp.stimmen.delete(opfer);   // (Gefressene stimmen nicht mehr ab)
  t.schlachtNr = (t.schlachtNr || 0) + 1;
  t.schlacht = { von, wer, rolle, richtig, t0: zeit, nr: t.schlachtNr };
  t.schlachtBot = null;
  schlachtWahl = null;
  sound.trommel(); koennen('schlachten');
  if (mp.rolle === 'host') mpTreffenSenden();
  return true;
}
// Was steht nach der Show oben im Treffen?
function schlachtText(s) {
  const r = ROLLEN[s.rolle];
  const name = x => x && x.istSpieler && !mp.aktiv ? 'DU' : (x ? x.name : '?');
  if (s.richtig) return `🔪 Ein Schlachter hat richtig geraten: ${name(s.wer)} war ${r.emoji} ${r.name} – HAPS! 😱`;
  return `🔪 ${name(s.von)} hat falsch geraten (${name(s.wer)} ist kein ${r.emoji} ${r.name}) und sich selbst gefressen! 🐺`;
}
// Computer-Schlachter überlegen: Wen kenne ich? Wo rate ich?
function schlachtBotPlanen(t) {
  if (!t || jagdZ || mp.rolle === 'gast') return;
  t.schlachtBot = null;
  const rollen = schlachtRollen();
  for (const w of mischen(t.lebende.filter(x => x.istWolf && x.rolle === 'schlachter' && !x.istSpieler && !x.mensch && schlachtUebrig(x) > 0))) {
    const ziele = t.lebende.filter(o => !o.istWolf && o.lebt);
    const bekannt = ziele.filter(o => o.verraten && rollen.includes(o.rolle));   // Hat sich verraten!
    let wer = null, rolle = null;
    if (bekannt.length && Math.random() < SCHLACHT_BOT_KENNT) { wer = zufall(bekannt); rolle = wer.rolle; }
    else if (ziele.length && Math.random() < SCHLACHT_BOT_RATEN) {   // Einfach mal raten ... (gefährlich!)
      const petzen = t.anklaeger.filter(a => a.lebt && a.verdacht && a.verdacht.wer.istWolf);   // Am liebsten den, der uns verpetzt
      wer = petzen.length && Math.random() < 0.6 ? zufall(petzen) : zufall(ziele);
      rolle = zufall(rollen);
    }
    if (wer) { t.schlachtBot = { w, wer, rolle, wann: zeit + 1.5 + Math.random() * 2 }; return; }
  }
  // 🔨 Haut ein Computer-Hammerschwinger zu? (Nur wenn er jemanden verdächtigt – und manchmal liegt er falsch!)
  for (const h of mischen(t.lebende.filter(x => kannHammern(x) && !x.istSpieler && !x.mensch))) {
    const v = h.verdacht && h.verdacht.wer;
    if (!v || v === h || !v.lebt || !t.lebende.includes(v) || Math.random() > (h.verdacht.nase ? 0.9 : HAMMER_BOT)) continue;
    t.schlachtBot = { w: h, wer: v, hammer: true, wann: zeit + 2 + Math.random() * 3 };
    return;
  }
}
// Jedes Bild: Computer-Schlachter raten lassen + Show beenden (Gastgeber / Einzelspieler)
function schlachtUpdate() {
  const t = treffen;
  if (!t || zustand !== 'treffen' || mp.rolle === 'gast') return;
  if (t.schlachtBot && t.phase === 'waehlen' && !schlachtLaeuft() && zeit >= t.schlachtBot.wann) {
    const b = t.schlachtBot;
    t.schlachtBot = null;
    if (b.hammer) hammern(b.w, b.wer); else schlachten(b.w, b.wer, b.rolle);
  }
  const s = t.schlacht;
  if (!s || s.fertig || zeit - s.t0 < SCHLACHT_DAUER) return;
  s.fertig = true;
  if (s.art === 'hammer') { hammerFertig(t, s); return; }
  t.grund = schlachtText(s);
  t.lebende = t.lebende.filter(o => o.lebt);   // Die Karte verschwindet
  const opfer = s.richtig ? s.wer : s.von;
  if (!s.richtig && opfer.istSpieler && !mp.aktiv) { beende('schafe', 'Du hast falsch geraten ... und dich selbst gefressen! 🔪😵'); return; }
  if (!s.richtig && !woelfe.some(w => w.lebt)) { beende('schafe', woelfe.length > 1 ? 'Der letzte Wolf hat falsch geraten und sich selbst gefressen! 🔪' : 'Der Wolf hat falsch geraten und sich selbst gefressen! 🔪'); return; }
  if (s.richtig && pruefeWolfSieg()) return;
  const text2 = s.richtig
    ? (opfer.rolle === 'beweiser' ? '🔪 Der Schlachter hat dich erraten! 👻📦 Nach dem Treffen fliegst du als Geist los!' : '🔪 Der Schlachter hat deine Rolle erraten! 👻 Jetzt bist du ein Geist.')
    : '🔪 Falsch geraten! Du hast dich selbst gefressen ... 👻 Jetzt bist du ein Geist.';
  if (opfer === spieler) zeigeNachricht(text2, 4);
  if (opfer.mensch) mpNachrichtAn(opfer, text2);
  schlachtBotPlanen(t);   // Darf ein Computer-Schlachter nochmal?
  if (mp.rolle === 'host') { mpTreffenSenden(); mpAbstimmungPruefen(); }
}
// Klicks für den Schlachter. true = Klick wurde benutzt
function schlachtKnoepfe() {
  return schlachtRollen().map((r, i) => ({ r, x: 185 + (i % 4) * 150, y: 200 + Math.floor(i / 4) * 66, w: 140, h: 56 }));
}
function schlachtKlick(p) {
  if (!kannSchlachten()) { schlachtWahl = null; return false; }
  if (schlachtWahl && schlachtWahl.wer) {   // Rolle aussuchen
    const k = schlachtKnoepfe().find(k => imRechteck(p, k));
    if (k) {
      const wer = schlachtWahl.wer;
      schlachtWahl = null;
      if (mp.rolle === 'gast') { treffen.schlachtGesendet = zeit; mpSende({ t: 'schlacht', z: schafe.indexOf(wer), r: k.r }); sound.trommel(); }
      else schlachten(spieler, wer, k.r);
    } else if (!imRechteck(p, SCHLACHT_FENSTER)) schlachtWahl = null;   // Daneben = abbrechen
    return true;
  }
  if (imRechteck(p, SCHLACHT_KNOPF)) { schlachtWahl = schlachtWahl ? null : {}; ton(schlachtWahl ? 520 : 380, 0, 0.08, 'triangle', 0.1); return true; }
  if (!schlachtWahl) return false;
  for (const k of kartenRechtecke()) {
    if (!imRechteck(p, k)) continue;
    if (k.s.istSpieler || k.s.istWolf || !k.s.lebt || k.s.entlarvt) { ton(200, 0, 0.15, 'square', 0.06); return true; }   // (Nicht dich und keinen Wolf!)
    schlachtWahl = { wer: k.s };
    ton(600, 0, 0.08, 'triangle', 0.1);
    return true;
  }
  return true;   // Daneben geklickt: Rate-Modus bleibt an
}
// Das Fenster: Welche Rolle hat das Schaf?
function zeichneSchlachtFenster() {
  const f = SCHLACHT_FENSTER, wer = schlachtWahl.wer;
  ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#2b1a2e'; rundesRechteck(f.x, f.y, f.w, f.h, 16); ctx.fill();
  ctx.strokeStyle = '#ff6b6b'; ctx.lineWidth = 3; ctx.stroke();
  zeichneSchafKoerper(f.x + 40, f.y + 42, wer.farbe, 1, 0, false, 0.7);
  text(`🔪 Was ist ${wer.name}?`, W / 2, f.y + 34, 24, '#ffd166');
  text('Richtig = HAPS, gefressen! · Falsch = du frisst DICH selbst!', W / 2, f.y + 62, 13, '#ffb3b3', 'center', false);
  for (const k of schlachtKnoepfe()) {
    const r = ROLLEN[k.r], hover = imRechteck(maus, k);
    ctx.fillStyle = hover ? '#ffd166' : '#4a2f50';
    rundesRechteck(k.x, k.y, k.w, k.h, 10); ctx.fill();
    text(r.emoji, k.x + k.w / 2, k.y + 18, 22, '#fff', 'center', false);
    text(r.name, k.x + k.w / 2, k.y + 42, 13, hover ? '#2b1a2e' : '#fff', 'center', false);
  }
  text('Daneben klicken = doch nicht raten', W / 2, f.y + f.h - 14, 12, '#c9c3ff', 'center', false);
}
// ===== 🩺 Tierarzt, 🍀 Glücksschaf, 🚨 Alarm-Schaf (Ideen von Tobias) =====
const ALARM_RADIUS = 260;    // 🚨 So nah muss ein Wolf an der Alarm-Glocke fressen
const ALARM_ZEIGEN = 10;     // So lange sehen alle, wo es war
let alarmMeldung = null;     // { x, y, t, ort } = Hier hat's geschrillt!
// 🩺 Der Tierarzt t belebt das Tier wieder, dessen Wolle w ist (nur Gastgeber / Einzelspieler)
function wiederbeleben(t, w) {
  if (!t.lebt || t.rolle !== 'tierarzt' || t.tierarztBenutzt || !wolle.includes(w) || !w.opfer || w.opfer.lebt) return false;
  const o = w.opfer;
  t.tierarztBenutzt = true;
  wolle = wolle.filter(x => x !== w);
  o.lebt = true; o.x = w.x; o.y = w.y; o.inGrube = null;
  o.beweisBereit = false; o.beweisFlug = undefined; o.geschenk = null;
  if (o === spieler) beweisWahl = null;
  funken(w.x, w.y, 35, ['#ffffff', '#ff6b6b', '#9be89b'], 160, 6, 1, -60);
  effektAn(o, 'icon', 2, { text: '💖' }); effektAn(t, 'icon', 1.5, { text: '🩺' });
  if (dist(w, spieler) < sicht + 40 || t.istSpieler || o.istSpieler) koennen('beleben', 'geschafft');
  const wolf = w.wolf, wn = wolf ? (wolf.istSpieler && !mp.aktiv ? 'DU' : wolf.name) : '?';
  if (wolf && !o.istSpieler && !o.mensch) o.verdacht = { wer: wolf, ort: naechsterOrt(o), nase: true };   // Ich weiß, wer's war!
  const anO = wolf ? `🩺 Der Tierarzt hat dich wiederbelebt! 💖 Du weißt: ${wn} hat dich gefressen – ${wn} ist ein WOLF! 🐺` : '🩺 Der Tierarzt hat dich wiederbelebt! 💖';
  if (o.istSpieler) { zeigeNachricht(anO, 5); if (wolf) spieler.kenntWolf = wolf; }
  if (o.mensch) { mpNachrichtAn(o, anO); if (wolf) mpSendeAn(mpGastVon(o), { t: 'kenntWolf', z: schafe.indexOf(wolf) }); }
  const anT = `🩺 Du hast ${o.istSpieler && !mp.aktiv ? 'dich' : o.name} wiederbelebt! 💖`;
  if (t.istSpieler) zeigeNachricht(anT, 3); else if (t.mensch) mpNachrichtAn(t, anT);
  if (wolf && wolf.istSpieler) zeigeNachricht(`😱 ${o.name} lebt wieder – und weiß, dass DU es warst!`, 3.5);
  else if (wolf && wolf.mensch) mpNachrichtAn(wolf, `😱 ${o.name} lebt wieder – und weiß, dass DU es warst!`);
  return true;
}
// 🍀 Glück gehabt? (wird ganz am Anfang von fressen() gefragt) – true = Der Wolf hat daneben gebissen!
function gluecksRettung(opfer, w) {
  if (opfer.rolle !== 'gluecksschaf' || opfer.glueckWeg) return false;
  opfer.glueckWeg = true;
  w.jagt = null; w.ziel = null; w.cooldown = 10;
  const weg = Math.atan2(opfer.y - w.y, opfer.x - w.x) || 0;   // Weg vom Wolf!
  opfer.x = begrenzt(opfer.x + Math.cos(weg) * 120, 60, WELT_B - 60); opfer.y = begrenzt(opfer.y + Math.sin(weg) * 120, 70, WELT_H - 60);
  if (KARTE.waende && inWand(opfer.x, opfer.y)) { opfer.x = w.x; opfer.y = w.y; }
  funken(opfer.x, opfer.y, 30, ['#4ade80', '#9be89b', '#ffd166'], 150, 6, 0.9, -40);
  effektAn(opfer, 'icon', 1.8, { text: '🍀' });
  if (w.istSpieler || opfer.istSpieler || dist(opfer, spieler) < sicht + 20) koennen('glueck', 'boing');
  const wn = w.istSpieler && !mp.aktiv ? 'DU' : w.name;
  if (opfer.istSpieler) { zeigeNachricht(`🍀 GLÜCK GEHABT! ${wn} hat daneben gebissen – ${wn} ist der WOLF! 🐺`, 5); spieler.kenntWolf = w; }
  else if (opfer.mensch) { mpNachrichtAn(opfer, `🍀 GLÜCK GEHABT! ${w.name} hat daneben gebissen – ${w.name} ist der WOLF! 🐺`); mpSendeAn(mpGastVon(opfer), { t: 'kenntWolf', z: schafe.indexOf(w) }); }
  else opfer.verdacht = { wer: w, ort: naechsterOrt(opfer), nase: true };
  if (w.istSpieler) zeigeNachricht(`🍀 Daneben! ${opfer.name} hatte Glück – und weiß jetzt, wer du bist! 😱`, 3.5);
  else if (w.mensch) mpNachrichtAn(w, `🍀 Daneben! ${opfer.name} hatte Glück – und weiß jetzt, wer du bist! 😱`);
  return true;
}
// 🚨 Frisst ein Wolf in der Nähe einer Alarm-Glocke? (wird nach dem Fressen gefragt)
function alarmPruefen(haufen) {
  for (const s of schafe) {
    if (!s.alarm || dist(s.alarm, haufen) > ALARM_RADIUS) continue;
    s.alarm = null;
    alarmAusloesen(haufen.x, haufen.y, haufen.ort);
    return;
  }
}
function alarmAusloesen(x, y, ort) {
  alarmMeldung = { x, y, t: zeit, ort };
  koennen('alarm', 'alarm');
  zeigeNachricht(`🚨 ALARM! ${ort ? 'Bei ' + ort.name : 'Irgendwo'} hat ein Wolf zugeschlagen!`, 4);
  for (const s of schafe) {   // Die Computer-Schafe rennen hin!
    if (s.istSpieler || s.mensch || !s.lebt || s.istWolf || s.rolle === 'geier') continue;
    s.ziel = { x: x + (Math.random() - 0.5) * 60, y: y + (Math.random() - 0.5) * 60, ort: null }; s.warte = 0; s.amOrt = null;
  }
  if (mp.rolle === 'host') mpAnAlle({ t: 'alarm', x, y, ort: ORTE.indexOf(ort) });
}
function alarmLegen(s) {
  s.alarm = { x: s.x, y: s.y };
  if (s.istSpieler) { zeigeNachricht('🚨 Alarm-Glocke versteckt! Frisst hier ein Wolf, schrillt sie.', 3); sound.klack(); }
}
// Computer-Tierärzte und Alarm-Schafe
function neueRollenBots() {
  for (const s of schafe) {
    if (s.istSpieler || s.mensch || !s.lebt || s.istWolf || gebannt(s)) continue;
    if (s.rolle === 'alarm' && !s.alarm && !(s.faehigkeit > 0) && Math.random() < 0.01) { alarmLegen(s); s.faehigkeit = 40; }
    if (s.rolle === 'mordschaf') mordschafBot(s);   // 🕵️
    if (s.rolle === 'tierarzt' && !s.tierarztBenutzt) {
      const w = wolle.find(w => dist(s, w) < 70 && w.opfer && !w.opfer.lebt);
      if (w) wiederbeleben(s, w);
    }
  }
}
// 🚨 Wo hat's geschrillt? Und wo liegt meine eigene Glocke?
function zeichneAlarm() {
  if (zustand !== 'spiel' || d3Aktiv()) return;
  const punkt = (p, icon, farbe) => {
    let x = p.x - kamera.x, y = p.y - kamera.y;
    const drin = x > 20 && x < W - 20 && y > 20 && y < H - 20;
    x = begrenzt(x, 30, W - 30); y = begrenzt(y, 70, H - 30);
    if (!drin) { ctx.fillStyle = farbe; ellipse(x, y, 20, 20); ctx.fill(); }
    text(icon, x, y, drin ? 30 : 20, '#fff', 'center', false);
    return drin;
  };
  if (spieler.alarm && spieler.lebt) { const p = spieler.alarm; if (punkt(p, '🔔', 'rgba(255,209,102,0.7)')) { ctx.strokeStyle = 'rgba(255,209,102,0.35)'; ctx.setLineDash([8, 8]); ctx.lineWidth = 2; ellipse(p.x - kamera.x, p.y - kamera.y, ALARM_RADIUS, ALARM_RADIUS); ctx.stroke(); ctx.setLineDash([]); } }
  // 🔍 v79: Pfeile zum Snitch (für Wölfe) bzw. zu den entlarvten Wölfen (für alle anderen)
  if (spieler.lebt || !spielerIstWolf) for (const o of schafe) {
    if (!o.lebt || o.inGrube != null) continue;
    if (spielerIstWolf && o.snitchVerraten && !o.istWolf && !o.snitchFertig) punkt(o, '🔍', 'rgba(255,224,102,0.8)');
    if (!spielerIstWolf && o.gesnitcht && o.istWolf && o !== spieler) punkt(o, '🐺', 'rgba(255,60,60,0.8)');
  }
  if (alarmMeldung && zeit - alarmMeldung.t < ALARM_ZEIGEN) {
    const p = alarmMeldung, blink = 0.5 + Math.sin(zeit * 10) * 0.5;
    if (punkt(p, '🚨', `rgba(255,40,40,${0.5 + blink * 0.4})`)) { ctx.strokeStyle = `rgba(255,40,40,${blink})`; ctx.lineWidth = 5; ellipse(p.x - kamera.x, p.y - kamera.y, 60 + blink * 15, 60 + blink * 15); ctx.stroke(); }
  }
}

// ===== 🕵️ Mordschaf (Idee von Tobias): Spur aufnehmen → Verhör → Wo warst du beim HAPS? =====
const VERHOER_NAH = 90;      // So nah am Tatort = verdächtig!
const VERHOER_ZEIGEN = 7;    // So lange sieht man das Verhör
let verhoerAnzeige = null;   // { name, opferName, ort, x, y, tx, ty, nah, opfer, t }
function spurWolle(s, max) { return wolle.find(w => dist(s, w) < max && w.opfer && !w.opfer.lebt && (mp.rolle === 'gast' || w.wo)); }
// Bei der Wolle: Spur aufnehmen (Foto vom Tatort, wer wo stand)
function spurAufnehmen(s, w) {
  s.spur = neueAkte(s, w, null);
  effektAn(s, 'icon', 1.5, { text: '🔎' });
  const nachricht = `🔎 Spur aufgenommen: Wer hat ${w.opfer.istSpieler && s.istSpieler ? 'dich' : w.opfer.name} gefressen? 📒 N = Notizbuch · Geh zu einem Schaf → Q = Verhör!`;
  if (s.istSpieler) { zeigeNachricht(nachricht, 3.5); koennen('schnuppern2', 'schnuppern'); }
  else if (s.mensch) mpNachrichtAn(s, nachricht);
}
// 📒 Wie in Among Us (Detektiv): Jeder Fall bekommt einen Eintrag im Notizbuch – mit allem, was man weiß
const AKTE_VERHOERE = 3;   // So viele Verhöre pro Fall (wie in Among Us)
const AKTE_NAH = 450;      // Wer beim HAPS so nah dran war, kommt auf die Verdächtigen-Liste
let notizOffen = false, notizSeite = 0;
function neueAkte(s, w, melder) {
  s.akten ||= [];
  const alt = s.akten.find(a => a.opfer === w.opfer);
  if (alt) { if (melder && !alt.melderName) alt.melderName = melder.name; return alt; }
  const verd = [];
  (w.wo || []).forEach((p, i) => { const o = schafe[i]; if (p && o && o !== w.opfer && o !== s && dist(p, w) < AKTE_NAH) verd.push(o); });
  const ort = w.ort || naechsterOrt(w);
  const a = { nr: s.akten.length + 1, opfer: w.opfer, opferName: w.opfer.name, opferFarbe: w.opfer.farbe, opferRolle: w.opfer.rolle, bei: ort.bei, x: w.x, y: w.y, wo: w.wo || null,
    vor: Math.max(0, Math.round(zeit - (w.t ?? zeit))), melderName: melder ? melder.name : null,
    verdaechtige: mischen(verd).map(o => ({ name: o.name, farbe: o.farbe })), verhoert: [], verhoere: [],
    spuren: w.spuren || [],   // 🔎 v70
    wahr: { ort: ortNummer(ort), rolle: w.wolf ? w.wolf.rolle : null, taeter: w.wolf ? w.wolf.name : null },   // (Wird erst am Ende verraten!)
    tipps: { ort: null, rolle: null, marken: {} } };   // ✏️ Das trägt das Mordschaf selbst ein
  s.akten.push(a);
  return a;
}
function akteDaten(a) {   // (Für Mitspieler im Internet: ohne die Schaf-Objekte)
  return { nr: a.nr, opferName: a.opferName, opferFarbe: a.opferFarbe, opferRolle: a.opferRolle, bei: a.bei, x: a.x, y: a.y, vor: a.vor, melderName: a.melderName, verdaechtige: a.verdaechtige, verhoere: a.verhoere.map(v => ({ name: v.name, ort: v.ort, x: v.x, y: v.y, nah: v.nah, opfer: v.opfer, weg: v.weg })), spuren: a.spuren, wahr: a.wahr };
}
function akteFertig(s) { return s.spur && s.spur.verhoert.length >= AKTE_VERHOERE; }
// Beim Herden-Treffen: Jedes Mordschaf bekommt die ganze Akte zum Fund!
function treffenAkten(melder, fund) {
  for (const s of schafe) {
    if (!s.lebt || s.rolle !== 'mordschaf' || s.istWolf) continue;
    const a = neueAkte(s, fund, melder);
    s.spur = a;   // (Nach dem Treffen kannst du gleich verhören – die Wolle ist ja weg)
    if (s.istSpieler) { notizOffen = true; notizSeite = s.akten.indexOf(a); notizReiter = 'fall'; }
    else if (s.mensch) mpSendeAn(mpGastVon(s), { t: 'akte', a: akteDaten(a) });
    else if (treffen && a.verdaechtige.length) {   // Ein Computer-Mordschaf liest aus dem Notizbuch vor
      const namen = a.verdaechtige.map(v => v.name === spieler.name && !mp.aktiv ? 'DU' : v.name);
      const satz = `🕵️ Mein Notizbuch: Als ${a.opferName} gefressen wurde, waren in der Nähe: ${namen.join(', ')}. Einer davon war's!`;
      const alt = treffen.aussagen.get(s);
      treffen.aussagen.set(s, alt ? alt + ' ' + satz : satz);
    }
  }
}
// Das Verhör: Wo war z, als das Opfer gefressen wurde?
function verhoeren(s, z) {
  const sp = s.spur;
  if (!sp || !sp.wo || !z || akteFertig(s)) return null;
  const p = sp.wo[schafe.indexOf(z)];
  const erg = { name: z.name, opferName: sp.opferName, t: zeit, tx: sp.x, ty: sp.y, opfer: z === sp.opfer };
  if (p) { erg.x = p.x; erg.y = p.y; erg.ort = naechsterOrt(p).name; erg.nah = !erg.opfer && dist(p, sp) < VERHOER_NAH; }
  else erg.weg = true;   // (Damals gab's den noch nicht – oder er lag schon als Wolle herum)
  sp.verhoert.push(z);
  (sp.verhoere ||= []).push(erg);   // 📒 Ins Notizbuch!
  effektAn(z, 'icon', 2, { text: erg.nah ? '😰' : '🗣️' });
  if (s.istSpieler) { verhoerAnzeige = erg; koennen('verhoer2', 'pling'); }   // (v70: Ob das nah am Tatort war, musst du SELBST rausfinden!)
  else if (s.mensch) mpSendeAn(mpGastVon(s), { t: 'verhoer', ...erg, z: schafe.indexOf(z) });
  else if (erg.nah && z.lebt) s.verdacht = { wer: z, ort: naechsterOrt(z), nase: true };   // Computer-Mordschaf merkt sich das!
  return erg;
}
function mordschafBot(s) {
  if (!s.spur) { const w = spurWolle(s, 70); if (w) spurAufnehmen(s, w); return; }
  if (s.faehigkeit > 0 || akteFertig(s)) return;
  const z = schafe.find(o => o !== s && o.lebt && dist(o, s) < 80 && !s.spur.verhoert.includes(o));
  if (z) { verhoeren(s, z); s.faehigkeit = 25; }
}
// Die kleine Karte im Verhör
function verhoerZeichnen() {
  const v = verhoerAnzeige;
  if (!v || zustand !== 'spiel') return;
  const alt = zeit - v.t;
  if (alt > VERHOER_ZEIGEN) { verhoerAnzeige = null; return; }
  const a = Math.min(1, alt * 4, (VERHOER_ZEIGEN - alt) * 2);
  ctx.save(); ctx.globalAlpha = a;
  const B = 420, Hh = 300, x0 = W / 2 - B / 2, y0 = 66;
  ctx.fillStyle = 'rgba(20,16,36,0.94)'; rundesRechteck(x0, y0, B, Hh, 14); ctx.fill();
  ctx.strokeStyle = '#c9a0ff'; ctx.lineWidth = 3; ctx.stroke();
  text(`🕵️ VERHÖR: ${v.name}`, W / 2, y0 + 24, 20, '#ffd166');
  text(`„Wo warst du, als ${v.opferName} gefressen wurde?“`, W / 2, y0 + 50, 13, '#fff', 'center', false);
  // Karte
  const M = { x: x0 + 20, y: y0 + 66, w: B - 40, h: 160 }, sx = M.w / WELT_B, sy = M.h / WELT_H, P = p => [M.x + p.x * sx, M.y + p.y * sy];
  ctx.fillStyle = KARTE.boden; ctx.fillRect(M.x, M.y, M.w, M.h);
  if (KARTE.waende) { for (const w of KARTE.waende) { ctx.fillStyle = w.wasser ? (w.lava ? '#ff6b3d' : '#3a9ad9') : '#1b2030'; const [x, y] = P(w); ctx.fillRect(x, y, w.b * sx, w.h * sy); } }
  else { ctx.strokeStyle = KARTE.weg; ctx.lineWidth = 3; for (const o of ORTE) { ctx.beginPath(); ctx.moveTo(...P(GLOCKE)); ctx.lineTo(...P(o)); ctx.stroke(); } }
  ORTE.forEach(o => { const [x, y] = P(o); ctx.fillStyle = '#6b5b4a'; ctx.beginPath(); ctx.arc(x, y, 3, 0, 7); ctx.fill(); });
  if (!v.weg) {
    const k = Math.min(1, alt / 1.2);   // Der Punkt „fliegt“ zum Ort – spannend!
    const sx0 = WELT_B / 2, sy0 = WELT_H / 2;   // (v70: fliegt von der Mitte los – nicht vom Tatort, sonst wäre es verraten!)
    const [px, py] = P({ x: sx0 + (v.x - sx0) * k, y: sy0 + (v.y - sy0) * k });
    if (k < 1) { ctx.fillStyle = '#ffffff'; text('❓', px, py, 16, '#fff', 'center', false); }
    else { ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(px, py, 7 + Math.sin(zeit * 8) * 1.5, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke(); text(v.name, px, py - 14, 11, '#fff', 'center', false); }
  }
  // Antwort
  if (alt > 1.2) {
    const y = y0 + 248;
    if (v.opfer) { text(`„Ich WAR das Opfer! 😵“`, W / 2, y, 15, '#fff'); text('(Der Tierarzt hat es wiederbelebt)', W / 2, y + 26, 13, '#c9c3ff', 'center', false); }
    else if (v.weg) text(`„Da war ich gar nicht mehr da …“ 👻`, W / 2, y, 15, '#fff');
    else {
      text(`„Ich war hier: ${v.ort}!“`, W / 2, y, 15, '#fff');
      text('📒 Steht jetzt im Notizbuch (Taste N) – war das nah am Tatort? 🤔', W / 2, y + 26, 13, '#c9c3ff', 'center', false);
    }
  }
  ctx.restore();
}

// ===== 👥 Doppelwolf (Idee von Tobias): Eine Kopie verschafft dir ein Alibi! =====
const KOPIE_ZEIT = 20;        // So lange läuft eine Kopie herum
let kopien = [];              // Die Kopien (sehen aus wie ein Wolf, sind aber keine echten Tiere)
// Wolf w macht eine Kopie von als (sich selbst oder einem anderen Wolf)
function kopieMachen(w, als) {
  if (!w.lebt || !als || !als.lebt || !als.istWolf) return;
  kopien = kopien.filter(k => k.macher !== w);   // (Jeder Doppelwolf hat nur 1 Kopie)
  const k = macheSchaf(als.name, als.farbe, false);
  k.outfit = als.outfit; k.kopieVon = als; k.macher = w;
  k.x = w.x + 15; k.y = w.y + 5; k.rest = KOPIE_ZEIT; k.ziel = null; k.warte = 0.6;
  kopien.push(k);
  funken(w.x, w.y, 30, ['#c9a0ff', '#ffffff', '#8fd3ff'], 120, 7, 0.9, -40);
  effektAn(w, 'icon', 1.5, { text: '👥' });
  if (w.istSpieler || dist(w, spieler) < sicht + 20) koennen('kopie', 'plopp');
  const t = als === w ? '👥 Deine Kopie läuft zu den Schafen – die denken jetzt, DU bist bei ihnen! Alibi! 😈' : `👥 Eine Kopie von ${als.name} läuft zu den Schafen – ${als.name} hat jetzt ein Alibi! 😈`;
  if (w.istSpieler) zeigeNachricht(t, 3.5); else if (w.mensch) mpNachrichtAn(w, t);
  // 👀 Hat das jemand gesehen? Dann ist es kein Alibi, sondern ein Beweis!
  for (const b of schafe) {
    if (b.istSpieler || b.mensch || !b.lebt || b.istWolf || dist(b, w) > 230 || !sichtOk(b, w)) continue;
    b.verdacht = { wer: w, ort: naechsterOrt(w), doppelt: true };
  }
}
function kopieWahl(als) {   // Du hast ausgesucht, wen du kopierst
  verkleidWahl = false;
  if (!spieler.lebt || spieler.rolle !== 'doppelwolf' || spieler.faehigkeit > 0) return;
  if (mp.rolle === 'gast') { mpSende({ t: 'faehigkeit', z: schafe.indexOf(als) }); spieler.faehigkeitZeit = zeit; zeigeNachricht('👥 PUFF! Kopie gemacht!', 2); koennen('kopie', 'plopp'); }
  else kopieMachen(spieler, als);
  spieler.faehigkeit = faehigkeitsPause();
}
function doppelQ() {   // Q: Nur du? Dann sofort. Gibt's noch andere Wölfe? Dann aussuchen!
  if (woelfe.filter(w => w.lebt && w !== spieler).length) verkleidWahl = !verkleidWahl;
  else kopieWahl(spieler);
}
function kopienUpdate(dt) {   // (Gastgeber / Einzelspieler)
  for (const k of kopien) {
    k.rest -= dt;
    if (k.rest <= 0 || !k.kopieVon.lebt || !k.macher.lebt) {
      k.weg = true;
      if (dist(k, spieler) < sicht + 20) { funken(k.x, k.y, 20, RAUCH, 80, 8, 0.7, -50); sound.plopp(); }
      continue;
    }
    // 👀 Zweimal gleichzeitig gesehen? Das ist verdächtig!
    const echt = k.kopieVon;
    if (Math.random() < dt && echt.inGrube == null && !(echt.unsichtbar > 0) && !echt.verkleidet) {
      for (const b of schafe) {
        if (b.istSpieler || b.mensch || !b.lebt || b.istWolf || b.verdacht) continue;
        if (dist(b, k) < 260 && dist(b, echt) < 260 && sichtOk(b, k) && sichtOk(b, echt)) b.verdacht = { wer: echt, ort: naechsterOrt(b), doppelt: true, zweimal: true };
      }
    }
    if (k.warte > 0) { k.warte -= dt; k.laeuft = false; continue; }
    if (!k.ziel) {   // Dahin, wo die meisten Schafe sind (da hat man die besten Zeugen!)
      const zeugen = o => schafe.filter(s => s.lebt && !s.istWolf && dist(s, o) < 260).length + Math.random();
      const o = [...ORTE].sort((a, b) => zeugen(b) - zeugen(a))[0];
      k.ziel = { x: o.x + (Math.random() - 0.5) * 60, y: o.y + (Math.random() - 0.5) * 40 };
    }
    if (laufeZu(k, k.ziel, TEMPO_SCHAF, dt)) { k.warte = 3 + Math.random() * 3; k.ziel = null; }
  }
  kopien = kopien.filter(k => !k.weg);
}
// Beim Fressen: Wer hat gerade die Kopie gesehen? Der gibt dem Wolf ein Alibi!
function kopieAlibis(w, zeugen) {
  for (const k of kopien) {
    if (k.kopieVon !== w) continue;
    for (const b of schafe) {
      if (b.istSpieler || b.mensch || !b.lebt || b.istWolf || zeugen.includes(b)) continue;
      if (dist(b, k) < 300 && sichtOk(b, k)) b.alibi = { wer: w, ort: naechsterOrt(k) };
    }
  }
}

// ===== 📸 Fotograf (Idee von Tobias) =====
// Q = KLICK! Ein echtes Foto vom Bildschirm. Beim Treffen zeigt er es allen. Frisst darauf gerade ein Wolf: ERWISCHT!
const FOTO_KNOPF = { x: 80, y: 450, w: 230, h: 44 };   // (Da, wo bei anderen der Hammer-/Lügen-Knopf ist)
const FOTO_FRISCH = 2.5;    // So kurz nach dem Fressen sieht man den Wolf auf dem Foto noch „beim Fressen“
const FOTO_ZEIGEN = 6;      // So lange ist das Foto beim Treffen groß zu sehen
const FOTO_B = 320, FOTO_H = 200;
let fotoAnfrage = false, fotoBlitz = -99;
// Wer frisst auf dem Foto? (Ein verkleideter Wolf sieht aus wie das Schaf, als das er verkleidet ist!)
function fotoAnalyse(s) {
  for (const w of woelfe) {
    if (!w.lebt || w.unsichtbar > 0 || zeit - (w.frassZeit ?? -99) > FOTO_FRISCH) continue;
    if (Math.abs(w.x - s.x) > 420 || Math.abs(w.y - s.y) > 270 || !sichtOk(s, w)) continue;
    return w.verkleidet ? w.verkleidet.als : w;
  }
  return null;
}
function fotoMachen(s) {
  s.foto = { fang: mp.rolle === 'gast' ? null : fotoAnalyse(s), t: zeit, bild: null };
  if (s.istSpieler) { fotoAnfrage = true; zeigeNachricht('📸 KLICK! Foto gemacht. Zeig es beim nächsten Herden-Treffen!', 2.5); }
  if (s.istSpieler || dist(s, spieler) < sicht) koennen('foto', 'foto');
  effektAn(s, 'icon', 1, { text: '📸' });
}
function fotoAufnehmen() {   // Das echte Bild: die Mitte vom Bildschirm (ohne die Ränder mit den Anzeigen)
  fotoAnfrage = false;
  fotoBlitz = zeit;
  if (!spieler.foto) return;
  try {
    const ganz = document.createElement('canvas'); ganz.width = W; ganz.height = H;
    const g = ganz.getContext('2d');
    if (D3.an && D3.renderer) g.drawImage(D3.renderer.domElement, 0, 0, W, H);
    g.drawImage(canvas, 0, 0, W, H);
    const bild = document.createElement('canvas'); bild.width = FOTO_B; bild.height = FOTO_H;
    bild.getContext('2d').drawImage(ganz, 200, 125, 560, 350, 0, 0, FOTO_B, FOTO_H);
    spieler.foto.bild = bild;
  } catch (e) { /* Dann eben ohne Bild */ }
}
function fotoBlitzZeichnen() {
  const k = (zeit - fotoBlitz) / 0.35;
  if (k < 0 || k > 1) return;
  ctx.fillStyle = `rgba(255,255,255,${0.85 * (1 - k)})`; ctx.fillRect(0, 0, W, H);
}
function fotoOffen() { return !!(treffen && treffen.foto && !treffen.foto.zu && zeit - treffen.foto.t0 < FOTO_ZEIGEN && zeit >= treffen.foto.t0); }
function kannFotoZeigen() {
  return !!(treffen && treffen.phase === 'waehlen' && !treffen.foto && spieler.lebt && spieler.rolle === 'fotograf' && spieler.foto && !(mp.aktiv && mp.gewaehlt) && !schlachtLaeuft());
}
function fotoKlick(p) {
  if (!kannFotoZeigen() || !imRechteck(p, FOTO_KNOPF)) return false;
  let daten = null;
  try { if (spieler.foto.bild) daten = spieler.foto.bild.toDataURL('image/jpeg', 0.6); } catch (e) { /* egal */ }
  if (mp.rolle === 'gast') { mpSende({ t: 'fotoZeigen', bild: daten }); treffen.foto = { von: spieler, fang: null, bild: spieler.foto.bild, t0: zeit, warte: true }; spieler.foto = null; sound.foto(); }
  else fotoZeigen(spieler, daten);
  return true;
}
// s zeigt sein Foto beim Treffen (nur Gastgeber / Einzelspieler)
function fotoZeigen(s, daten) {
  const t = treffen;
  if (!t || t.foto || !s.foto) return;
  const fang = s.foto.fang && s.foto.fang.lebt ? s.foto.fang : null;
  let bild = s.istSpieler ? s.foto.bild : null;
  if (!bild && daten && typeof Image !== 'undefined') { bild = new Image(); bild.src = daten; }   // (Das Foto vom Mitspieler)
  t.foto = { von: s, fang, bild, t0: zeit + (s.istSpieler || s.mensch ? 0 : 0.8) };
  s.foto = null;
  const name = x => x.istSpieler && !mp.aktiv ? 'DU' : x.name;
  if (fang) {
    t.aussagen.set(s, `📸 Ich hab ein FOTO! Da sieht man ${name(fang)} beim Fressen! 😱`);
    for (const o of t.lebende) if (!o.istWolf && o !== fang && !o.istSpieler && !o.mensch) o.verdacht = { wer: fang, ort: naechsterOrt(fang), foto: true };
  } else t.aussagen.set(s, '📸 Hier ist mein Foto ... aber da ist nichts Verdächtiges drauf. 🤷');
  sound.foto();
  if (mp.rolle === 'host') { mpAnAlle({ t: 'foto', von: schafe.indexOf(s), fang: fang ? schafe.indexOf(fang) : -1, bild: daten }); mpTreffenSenden(); }
}
// Das Foto groß in der Mitte – wie ein Polaroid
function zeichneFotoShow() {
  const f = treffen.foto, k = Math.min(1, (zeit - f.t0) / 0.35);
  ctx.fillStyle = `rgba(0,0,0,${0.6 * k})`; ctx.fillRect(0, 0, W, H);
  const b = 480, h = 300, x = W / 2 - b / 2, y = 120;
  ctx.save(); ctx.translate(W / 2, y + h / 2 + 40); ctx.rotate(-0.04 + (1 - k) * 0.4); ctx.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k); ctx.translate(-W / 2, -(y + h / 2 + 40));
  ctx.fillStyle = '#fbf8ee'; rundesRechteck(x - 16, y - 16, b + 32, h + 92, 6); ctx.fill();
  if (f.bild && (f.bild.width || f.bild.naturalWidth)) { try { ctx.drawImage(f.bild, x, y, b, h); } catch (e) { /* egal */ } }
  else {   // Kein echtes Bild (Computer-Fotograf): gemaltes Foto
    ctx.fillStyle = '#5a9a40'; ctx.fillRect(x, y, b, h);
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(x, y, b, 70);
    if (f.fang) {
      zeichneSchafKoerper(x + 200, y + 190, f.fang.farbe, 1, 0, false, 2.2);
      zeichneSchafKoerper(x + 330, y + 205, '#dddddd', -1, 0, false, 1.6);
      text('HAPS! 😋', x + 260, y + 90, 34, '#ff4d4d');
    } else zeichneSchafKoerper(x + b / 2, y + 200, '#ffffff', 1, 0, false, 2);
  }
  ctx.strokeStyle = '#ccc'; ctx.lineWidth = 2; ctx.strokeRect(x, y, b, h);
  const name = s => s.istSpieler && !mp.aktiv ? 'DU' : s.name;
  if (f.fang) {
    text(`🐺 ERWISCHT: ${name(f.fang)} beim Fressen!`, W / 2, y + h + 34, 24, '#c0392b');
    ctx.strokeStyle = `rgba(255,40,40,${0.6 + Math.sin(zeit * 8) * 0.4})`; ctx.lineWidth = 6; ctx.strokeRect(x - 6, y - 6, b + 12, h + 12);
  } else text(f.warte ? '📸 Dein Foto ...' : '📸 Nichts Verdächtiges drauf ...', W / 2, y + h + 34, 22, '#555');
  text(`Foto von ${name(f.von)}`, W / 2, y + h + 62, 14, '#888', 'center', false);
  ctx.restore();
  text('Klicken = weiter', W / 2, 580, 13, '#c9c3ff', 'center', false);
}

// ===== 🦅 Geier =====
// Der Geier g frisst die Wolle w. Wer es sieht, hält ihn für den Wolf! (nur Gastgeber / Einzelspieler)
function geierFrisst(g, w) {
  if (!g.lebt || g.rolle !== 'geier' || !wolle.includes(w)) return;
  wolle = wolle.filter(x => x !== w);
  g.geierWolle = (g.geierWolle || 0) + 1;
  funken(w.x, w.y, 26, [w.opfer ? w.opfer.farbe : '#fff', '#ffffff', '#8a5a2b'], 140, 6, 0.8, -40);
  effektAn(g, 'icon', 1.2, { text: '🦅' });
  if (g.istSpieler || dist(g, spieler) < sicht + 20) { if (!koennen('geier')) { fressTon.mampf ? fressTon.mampf() : sound.haps(); } }
  // Wer hat es gesehen?
  const zeugen = [];
  for (const s of schafe) {
    if (s === g || !s.lebt || s.istWolf || s.mensch) continue;
    if (!sichtOk(s, g) || dist(s, g) > GEIER_SICHT) continue;
    if (s.istSpieler) { zeigeNachricht(`😨 Hast du das gesehen?! ${g.name} hat die Wolle aufgefressen!`, 3.5); continue; }
    s.verdacht = { wer: g, ort: naechsterOrt(g) };
    zeugen.push(s);
  }
  const n = g.geierWolle, ziel = geierZiel();
  const satz = n >= ziel ? '' : `🦅 MAMPF! Wolle ${n}/${ziel}` + (zeugen.length ? ` – 👀 ${zeugen.map(z => z.name).join(', ')} hat dich gesehen!` : ' – niemand hat dich gesehen.');
  if (g.istSpieler && satz) zeigeNachricht(satz, 3);
  if (g.mensch) { mpSendeAn(mpGastVon(g), { t: 'geier', n }); if (satz) mpNachrichtAn(g, satz); }
  if (n >= ziel) beende('geier', g.istSpieler && !mp.aktiv ? `Du hast ${ziel} Wolle gefressen – und gewinnst ganz allein! 🦅` : `${g.name} war der Geier und hat ${ziel} Wolle gefressen! 🦅`);
}

// ===== 🔨 Hammerschwinger =====
function hammerSpaeter(s) {   // Hat er den Hammer noch nicht, weil die Aufgabe fehlt?
  return !!(treffen && treffen.phase === 'waehlen' && !jagdZ && s.lebt && !s.istWolf && s.rolle === 'hammer' && !s.hammerBenutzt && s.erledigt < HAMMER_AUFGABEN);
}
function kannHammern(s) {
  const t = treffen;
  if (!t || t.phase !== 'waehlen' || jagdZ || !s || !s.lebt || s.istWolf || s.rolle !== 'hammer' || s.hammerBenutzt) return false;
  if (s.erledigt < HAMMER_AUFGABEN || schlachtLaeuft()) return false;
  if (s === spieler) return !(zeit - (t.schlachtGesendet ?? -99) < 2) && !(mp.aktiv && mp.gewaehlt);
  return true;
}
// Der Hammerschwinger "von" haut auf "wer" (nur Gastgeber / Einzelspieler)
function hammern(von, wer) {
  const t = treffen;
  if (!kannHammern(von) || !wer || wer === von || !wer.lebt || !t.lebende.includes(wer)) return false;
  von.hammerBenutzt = true;
  const richtig = !!wer.istWolf;
  const opfer = richtig ? wer : von;
  opfer.lebt = false;
  geistAufgaben(opfer);   // 👻
  opfer.aufgabeAktiv = null;
  if (opfer === spieler) beweisWahl = null;
  if (mp.stimmen) mp.stimmen.delete(opfer);
  t.schlachtNr = (t.schlachtNr || 0) + 1;
  t.schlacht = { art: 'hammer', von, wer, rolle: 'hammer', richtig, t0: zeit, nr: t.schlachtNr };
  t.schlachtBot = null;
  hammerWahl = false; schlachtWahl = null;
  sound.trommel();
  if (mp.rolle === 'host') mpTreffenSenden();
  return true;
}
function hammerText(s) {
  const name = x => x && x.istSpieler && !mp.aktiv ? 'DU' : (x ? x.name : 'Ein Hammerschwinger');
  if (s.richtig) return `🔨 BONK! Ein Hammerschwinger hat zugehauen: ${name(s.wer)} war ein WOLF und fliegt raus! 🐺💥`;
  if (name(s.von) === 'DU') return `🔨 BONK! Du hast ${name(s.wer)} gehauen – aber das ist kein Wolf! Du fliegst selbst raus! 😵`;
  return `🔨 BONK! ${name(s.von)} hat ${name(s.wer)} gehauen – aber das ist kein Wolf! ${name(s.von)} fliegt selbst raus! 😵`;
}
// Die Hammer-Show ist vorbei: Was passiert jetzt?
function hammerFertig(t, s) {
  t.grund = hammerText(s);
  t.lebende = t.lebende.filter(o => o.lebt);
  const opfer = s.richtig ? s.wer : s.von;
  if (s.richtig) {
    if (opfer.istSpieler && !mp.aktiv) { beende('schafe', 'BONK! Der Hammerschwinger hat dich erwischt! 🔨'); return; }
    if (!woelfe.some(w => w.lebt)) { beende('schafe', woelfe.length > 1 ? 'BONK! Der Hammerschwinger hat den letzten Wolf rausgehauen! 🔨' : 'BONK! Der Hammerschwinger hat den Wolf rausgehauen! 🔨'); return; }
  } else if (pruefeWolfSieg()) return;
  const text2 = s.richtig ? '🔨 BONK! Der Hammerschwinger hat dich erwischt! 👻 Jetzt bist du ein Geist.'
    : '🔨 Das war kein Wolf ... du bist selbst rausgeflogen! 👻 Jetzt bist du ein Geist.';
  if (opfer === spieler) zeigeNachricht(text2, 4);
  if (opfer.mensch) mpNachrichtAn(opfer, text2);
  schlachtBotPlanen(t);
  if (mp.rolle === 'host') { mpTreffenSenden(); mpAbstimmungPruefen(); }
}
// Klicks für den Hammerschwinger. true = Klick wurde benutzt
function hammerKlick(p) {
  if (!kannHammern(spieler)) { hammerWahl = false; return false; }
  if (imRechteck(p, HAMMER_KNOPF)) { hammerWahl = !hammerWahl; ton(hammerWahl ? 520 : 380, 0, 0.08, 'triangle', 0.1); return true; }
  if (!hammerWahl) return false;
  for (const k of kartenRechtecke()) {
    if (!imRechteck(p, k)) continue;
    if (k.s.istSpieler || !k.s.lebt) { ton(200, 0, 0.15, 'square', 0.06); return true; }   // (Nicht dich selbst!)
    hammerWahl = false;
    if (mp.rolle === 'gast') { treffen.schlachtGesendet = zeit; mpSende({ t: 'hammer', z: schafe.indexOf(k.s) }); sound.trommel(); }
    else hammern(spieler, k.s);
    return true;
  }
  return true;   // Daneben geklickt: Hammer-Modus bleibt an
}
// Ein großer Holzhammer. winkel 0 = Kopf zeigt nach oben, Drehpunkt = Griff-Ende (x, y)
function zeichneHammerDing(x, y, winkel, gr = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(winkel); ctx.scale(gr, gr);
  ctx.fillStyle = '#8a5a2b'; rundesRechteck(-6, -110, 12, 115, 5); ctx.fill();
  ctx.fillStyle = '#5e3c1c'; ctx.fillRect(-7, -30, 14, 26);
  ctx.fillStyle = '#7a7f8c'; rundesRechteck(-38, -140, 76, 40, 8); ctx.fill();
  ctx.fillStyle = '#9aa0ad'; rundesRechteck(-38, -140, 76, 12, 6); ctx.fill();
  ctx.strokeStyle = '#3c3f48'; ctx.lineWidth = 3; rundesRechteck(-38, -140, 76, 40, 8); ctx.stroke();
  ctx.restore();
}
// Die Hammer-Show: Hammer holt aus → BONK! → Wolf fliegt (oder der Hammerschwinger selbst)
function zeichneHammerShow() {
  const t = treffen, s = t.schlacht, w = zeit - s.t0;
  if (w >= SCHLACHT_DAUER) return;
  const karten = kartenRechtecke();
  const kw = karten.find(k => k.s === s.wer);
  const opfer = s.richtig ? s.wer : s.von;
  const ko = opfer && karten.find(k => k.s === opfer);
  const zeigen = w >= SCHLACHT_ZEIGEN;
  if (zeigen && !s.tonGespielt) {
    s.tonGespielt = true;
    if (!koennen('hammer')) { ton(90, 0, 0.35, 'square', 0.25, 40); rauschen(0.25, 200, 1500, 0.4); }   // BONK!
    setTimeout(() => { sound.boing(); if (!s.richtig) sound.traurig(); }, 350);
  }
  if (kw) {   // Der Hammer
    const cx = kw.x + kw.w / 2, cy = kw.y + kw.h / 2;
    let winkel;
    if (w < 1.1) winkel = -0.3 - Math.min(1, w / 0.8) * 1.2 + Math.sin(zeit * 14) * 0.04;   // ausholen ... zittern
    else if (w < SCHLACHT_ZEIGEN) winkel = -1.5 + ((w - 1.1) / (SCHLACHT_ZEIGEN - 1.1)) * 2.9;   // ZACK!
    else winkel = 1.4 - Math.min(0.5, (w - SCHLACHT_ZEIGEN) * 2) * (s.richtig ? 0.3 : 1);
    if (!zeigen) {
      ctx.strokeStyle = `rgba(255,179,71,${0.6 + Math.sin(zeit * 12) * 0.4})`; ctx.lineWidth = 5;
      rundesRechteck(kw.x - 3, kw.y - 3, kw.w + 6, kw.h + 6, 14); ctx.stroke();
    }
    if (zeigen && !s.richtig) {   // Kein Wolf!
      ctx.fillStyle = 'rgba(74,222,128,0.3)'; rundesRechteck(kw.x, kw.y, kw.w, kw.h, 12); ctx.fill();
      text(s.wer.rolle === 'ziege' ? '🐐' : s.wer.rolle === 'geier' ? '🦅' : '🐑', cx, cy, 44, '#fff', 'center', false);
    }
    zeichneHammerDing(cx - 160, cy + 40, winkel, Math.min(1.2, kw.h / 110));
    if (zeigen && w < SCHLACHT_ZEIGEN + 0.5) {   // Sterne + BONK
      const k = (w - SCHLACHT_ZEIGEN) / 0.5;
      for (let i = 0; i < 8; i++) { const a = i * 0.785; text('⭐', cx + Math.cos(a) * 30 * (1 + k * 2), cy + Math.sin(a) * 20 * (1 + k * 2), 18, '#fff', 'center', false); }
      text('BONK!', cx, kw.y - 10, 34 * (1 + (1 - k) * 0.6), '#ffd166');
    }
  }
  if (ko && zeigen) {   // Wer rausfliegt, fliegt weg!
    const p = Math.min(1, (w - SCHLACHT_ZEIGEN - 0.25) / 1.4);
    if (p > 0) {
      ctx.fillStyle = 'rgba(20,20,30,0.75)'; rundesRechteck(ko.x, ko.y, ko.w, ko.h, 12); ctx.fill();
      text('💨', ko.x + ko.w / 2, ko.y + ko.h / 2, 30, '#fff', 'center', false);
      ctx.save();
      ctx.translate(ko.x + ko.w / 2 + p * 520, ko.y + ko.h / 2 - Math.sin(p * Math.PI) * 220 - p * 120);
      ctx.rotate(p * 9); ctx.scale(1 - p * 0.5, 1 - p * 0.5);
      if (s.richtig) { ctx.fillStyle = 'rgba(255,60,60,0.5)'; ellipse(0, 0, 60, 60); ctx.fill(); }
      zeichneSchafKoerper(0, 10, opfer.farbe, 1, 0, false, 1);
      if (s.richtig) text('🐺', 0, -40, 34, '#fff', 'center', false);
      ctx.restore();
    }
  }
  // Unten: Was passiert gerade?
  ctx.fillStyle = 'rgba(20,10,30,0.88)'; rundesRechteck(W / 2 - 330, 426, 660, 84, 14); ctx.fill();
  ctx.strokeStyle = zeigen ? (s.richtig ? '#4ade80' : '#ff4d4d') : '#ffb347'; ctx.lineWidth = 3; ctx.stroke();
  const ich = s.von === spieler;
  const werName = s.wer === spieler && !mp.aktiv ? 'DICH' : s.wer.name;
  text(`${ich ? '🔨 Du holst aus' : '🔨 Ein Hammerschwinger holt aus'} ... auf ${werName}!`, W / 2, 452, 18, '#ffb347', 'center', false);
  if (!zeigen) text('Wolf oder nicht? ' + '.'.repeat(1 + Math.floor(w * 3) % 3) + ' 🥁', W / 2, 484, 20, '#fff', 'center', false);
  else if (s.richtig) text('BONK! WOLF ERWISCHT – er fliegt raus! 🐺💥', W / 2, 484, 21, '#4ade80');
  else text(`BONK! Kein Wolf ... ${ich ? 'DU fliegst' : (s.von ? s.von.name + ' fliegt' : 'Der Hammerschwinger fliegt')} selbst raus! 😵`, W / 2, 484, 20, '#ff6b6b');
}
// Wolfsmaul: zu = 0 (offen) ... 1 (zu)
function zeichneMaul(cx, cy, b, h, zu) {
  const off = (1 - zu) * h * 0.55;
  for (const seite of [-1, 1]) {
    const y = cy + seite * off;
    ctx.fillStyle = '#5a5566';
    ctx.beginPath(); ctx.ellipse(cx, y + seite * h * 0.32, b * 0.55, h * 0.32, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#2a2633'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#fff';
    const n = 6;
    for (let i = 0; i < n; i++) {
      const x = cx - b * 0.42 + (i + 0.5) * b * 0.84 / n;
      ctx.beginPath(); ctx.moveTo(x - b * 0.06, y); ctx.lineTo(x + b * 0.06, y); ctx.lineTo(x, y - seite * 16); ctx.closePath(); ctx.fill();
    }
  }
}
// Die Rate-Show: Frage → RICHTIG/FALSCH → Maul schnappt zu → Geist
function zeichneSchlacht() {
  const t = treffen, s = t.schlacht;
  if (!s) return;
  if (s.art === 'hammer') { zeichneHammerShow(); return; }
  const w = zeit - s.t0;
  if (w >= SCHLACHT_DAUER) return;
  const karten = kartenRechtecke();
  const opfer = s.richtig ? s.wer : s.von;
  const kw = karten.find(k => k.s === s.wer), ko = opfer && karten.find(k => k.s === opfer);
  const r = ROLLEN[s.rolle];
  const zeigen = w >= SCHLACHT_ZEIGEN;
  if (zeigen && !s.tonGespielt) { s.tonGespielt = true; sound.haps(); if (!s.richtig) sound.traurig(); }
  // Das Schaf, um das es geht, blinkt
  if (kw && !zeigen) {
    ctx.strokeStyle = `rgba(255,209,102,${0.6 + Math.sin(zeit * 12) * 0.4})`; ctx.lineWidth = 5;
    rundesRechteck(kw.x - 3, kw.y - 3, kw.w + 6, kw.h + 6, 14); ctx.stroke();
    text(`${r.emoji}?`, kw.x + kw.w / 2, kw.y + kw.h / 2, 40 + Math.sin(zeit * 8) * 4, '#fff', 'center', false);
  }
  // Maul schnappt zu
  if (ko && zeigen) {
    const p = (w - SCHLACHT_ZEIGEN) / (SCHLACHT_DAUER - SCHLACHT_ZEIGEN);
    const cx = ko.x + ko.w / 2, cy = ko.y + ko.h / 2;
    if (p > 0.45) {   // Jetzt ist es ein Geist
      ctx.fillStyle = 'rgba(20,20,30,0.7)'; rundesRechteck(ko.x, ko.y, ko.w, ko.h, 12); ctx.fill();
      text('👻', cx, cy - (p - 0.45) * 60, 40, '#fff', 'center', false);
      for (let i = 0; i < 12; i++) {   // Wolle fliegt!
        const a = i * 0.52, d = (p - 0.45) * 160;
        ctx.globalAlpha = Math.max(0, 1 - (p - 0.45) * 1.8);
        ctx.fillStyle = i % 2 ? '#ffffff' : opfer.farbe;
        ellipse(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.7, 7, 6); ctx.fill();
      }
      ctx.globalAlpha = 1;
    } else {
      zeichneMaul(cx, cy, Math.min(ko.w, 200), Math.min(ko.h, 130), Math.min(1, p * 3.5));
    }
    if (p > 0.25 && p < 0.8) text('HAPS!', cx, ko.y - 4, 22, '#ff4d4d');
  }
  // Unten: Was passiert gerade?
  ctx.fillStyle = 'rgba(20,10,30,0.88)'; rundesRechteck(W / 2 - 330, 426, 660, 84, 14); ctx.fill();
  ctx.strokeStyle = zeigen ? (s.richtig ? '#ff4d4d' : '#4ade80') : '#ffd166'; ctx.lineWidth = 3; ctx.stroke();
  const ich = s.von === spieler;
  const werName = s.wer === spieler && !mp.aktiv ? 'DU' : s.wer.name;
  const ist = werName === 'DU' ? 'bist' : 'ist';
  text(`${ich ? '🔪 Du rätst' : '🔪 Ein Schlachter rät'}: ${ist[0].toUpperCase() + ist.slice(1)} ${werName} ${r.emoji} ${r.name}?`, W / 2, 452, 18, '#ffd166', 'center', false);
  if (!zeigen) text('.'.repeat(1 + Math.floor(w * 3) % 3) + ' 🥁', W / 2, 484, 20, '#fff', 'center', false);
  else if (s.richtig) text(ich ? 'RICHTIG! HAPS! 😋' : 'RICHTIG! HAPS! 😱', W / 2, 484, 22, '#ff4d4d');
  else text(`FALSCH! ${ich ? 'Du frisst' : (s.von ? s.von.name + ' frisst' : 'Der Schlachter frisst')} sich selbst! 🐺`.replace('Du frisst sich', 'Du frisst dich'), W / 2, 484, 20, '#4ade80');
}

function treffenWeiter() {
  const raus = treffen.raus;
  treffen = null;
  if (raus) {
    raus.lebt = false;
    geistAufgaben(raus);   // 👻
    if (raus.rolle === 'ziege') { beende('ziege', raus.istSpieler ? 'Du wolltest verjagt werden – und es hat geklappt! 😏' : `${raus.name} war die Ziege und wollte verjagt werden!`); return; }
    if (raus.istWolf) {
      if (raus.istSpieler && !mp.aktiv) { beende('schafe', 'Die Herde hat dich durchschaut!'); return; }
      if (!woelfe.some(w => w.lebt)) { beende('schafe', woelfe.length > 1 ? 'Ihr habt alle Wölfe erwischt!' : 'Ihr habt den Wolf erwischt!'); return; }
    }
    if (raus.istSpieler && !mp.aktiv) { beende('wolf', 'Die Herde hat dich rausgeworfen, obwohl du ein echtes Schaf bist!'); return; }
    if (pruefeWolfSieg()) return;
  }
  for (const s of schafe) {
    if (!(s.verdacht && s.verdacht.nase)) s.verdacht = null;   // Was die Nase weiß, bleibt!
    s.geschuetzt = false;
  }
  botsBeschuetzen();
  for (const w of woelfe) w.cooldown = 15;
  sabotagePause = Math.max(sabotagePause, 20);
  alleZurGlocke();
  zustand = 'spiel';
}

// 💥 Das Pop-up-Kästchen, wenn ein Treffen anfängt (wie „Emergency Meeting!“ / „Dead Body Reported!“ in Among Us)
const POPUP_ZEIT = 2.3;
const POPUP_GROESSE = 1.4;   // 💥 So groß ist das Pop-up-Fenster (1 = klein, 1.5 = fast der ganze Bildschirm)
let treffenPopup = null;
function popupAktiv() { return !!treffenPopup && zeit - treffenPopup.t < POPUP_ZEIT && zeit >= treffenPopup.t; }
function zeichneTreffenPopup() {
  if (!popupAktiv()) return;
  const P = treffenPopup, k = zeit - P.t, fund = P.fund;
  const sk = k < 0.22 ? (k / 0.22) * 1.15 : k < 0.36 ? 1.15 - (k - 0.22) / 0.14 * 0.15 : k > POPUP_ZEIT - 0.2 ? Math.max(0, (POPUP_ZEIT - k) / 0.2) : 1;
  ctx.save();
  ctx.fillStyle = `rgba(0,0,0,${Math.min(0.75, k * 3)})`; ctx.fillRect(0, 0, W, H);
  ctx.translate(W / 2, H / 2 + Math.sin(k * 30) * Math.max(0, 0.4 - k) * 20); ctx.scale(sk * POPUP_GROESSE, sk * POPUP_GROESSE); ctx.rotate(-0.03);
  // Das Kästchen mit drehenden Strahlen
  const farbe = fund ? '#e8323c' : '#ff9f1c';
  ctx.save(); rundesRechteck(-300, -160, 600, 320, 26); ctx.clip();
  ctx.fillStyle = mischFarbe(farbe, '#000000', 0.35); ctx.fillRect(-300, -160, 600, 320);
  ctx.fillStyle = farbe;
  for (let i = 0; i < 16; i += 2) { const a = zeit * 0.8 + i * Math.PI / 8; ctx.beginPath(); ctx.moveTo(0, 20); ctx.arc(0, 20, 500, a, a + Math.PI / 8); ctx.fill(); }
  ctx.restore();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 7; rundesRechteck(-300, -160, 600, 320, 26); ctx.stroke();
  // Überschrift
  text(fund ? '🧶 WOLLE GEFUNDEN! 🧶' : '🔔 HERDEN-TREFFEN! 🔔', 0, -105, 44, '#ffffff');
  // Wer hat gemeldet? Und was?
  if (P.melder) zeichneSchafKoerper(fund ? -130 : -60, 75, P.melder.farbe, 1, 0, false, 1.7, false, P.melder.outfit);
  if (fund && P.opfer) { ctx.save(); ctx.translate(130, 70); ctx.scale(2.4, 2.4); zeichneWollHaufen({ x: 0, y: 0, opfer: P.opfer }); ctx.restore(); }
  else if (!fund) { ctx.save(); ctx.translate(P.melder ? 90 : 0, 40); ctx.rotate(Math.sin(zeit * 14) * 0.35); text('🔔', 0, 20, 90, '#fff', 'center', false); ctx.restore(); }
  if (fund && P.melder) text('📢', -30, 10, 40, '#fff', 'center', false);
  text(P.text || '', 0, 142, 18, '#ffffff');
  ctx.restore();
}

// 📒 Das Notizbuch vom Mordschaf – v70: mit SEITEN wie beim Detektiv in Among Us.
// Das Spiel verrät NICHT, wo es war und welcher Wolf – du musst es selbst aus den Spuren rausfinden! Am Ende wird aufgelöst.
const SPUREN = {
  pfoten:  '🐾 Große Wolfs-Pfotenabdrücke',
  haare:   '🐺 Graue Wolfshaare',
  geruch:  '👃 Es riecht nach nassem Wolf',
  saeure:  '🟢 Grüne Flecken – es zischt noch!',
  nichts:  '👻 Pfotenspuren kommen aus dem NICHTS',
  fasern:  '🧶 Wollfasern in einer FREMDEN Farbe:',
  doppel:  '👣 Zwei GLEICHE Spuren nebeneinander',
  blitz:   '⚡ Riesige Sprungspuren – war in Eile!',
  kratzer: '🔪 Feine Kratzer, wie von einem Messer',
  zettel:  '📜 Ein Zettel: „Das war {n}!“',
  schleif: '🧶 Schleifspuren – hier wurde etwas WEGGEZOGEN!',
};
const NORMALE_SPUREN = ['pfoten', 'haare', 'geruch'];
const WOLF_ARTEN = [   // Die Seite „Täter-Art“ – mit Spuren-Lexikon
  { rolle: 'wolf', spur: null, hinweis: 'nur normale Spuren' },
  { rolle: 'schlange', spur: 'saeure', hinweis: 'grüne Säure-Flecken' },
  { rolle: 'schleicher', spur: 'nichts', hinweis: 'Spuren aus dem Nichts' },
  { rolle: 'verkleider', spur: 'fasern', hinweis: 'fremde Wollfasern' },
  { rolle: 'doppelwolf', spur: 'doppel', hinweis: 'doppelte Spuren' },
  { rolle: 'turbo', spur: 'blitz', hinweis: 'riesige Sprünge' },
  { rolle: 'schlachter', spur: 'kratzer', hinweis: 'Messer-Kratzer' },
  { rolle: 'luegner', spur: 'zettel', hinweis: 'ein Lügen-Zettel' },
  { rolle: 'traeger', spur: 'schleif', hinweis: 'Schleifspuren' },   // 🧶
];
const SPUR_CHANCE = 0.8;   // So oft lässt ein besonderer Wolf seine besondere Spur liegen (sonst sieht es aus wie ein normaler Wolf!)
function spurenMachen(w, opfer) {
  const liste = [], art = WOLF_ARTEN.find(a => a.rolle === w.rolle);
  if (art && art.spur && Math.random() < SPUR_CHANCE) {
    const sp = { k: art.spur };
    if (art.spur === 'fasern') { const als = w.verkleidet ? w.verkleidet.als : mischen(schafe.filter(o => o !== w && o !== opfer))[0]; sp.farbe = als ? als.farbe : '#ff6fb5'; }
    if (art.spur === 'zettel') { const z = mischen(schafe.filter(o => o.lebt && !o.istWolf && o !== opfer))[0]; sp.n = !z ? '???' : z.istSpieler && !mp.aktiv ? 'DU' : z.name; }
    liste.push(sp);
  }
  const normale = mischen(NORMALE_SPUREN);
  while (liste.length < 2) liste.push({ k: normale.pop() });
  return mischen(liste);
}
function spurText(sp) { return (SPUREN[sp && sp.k] || '❓ Komische Spur').replace('{n}', (sp && sp.n) || '???'); }
function ortNummer(o) { const i = ORTE.indexOf(o); return i >= 0 ? i : ORTE.length; }   // (ORTE.length = die Glocke)
function tatortListe() { return [...ORTE, GLOCKE]; }
const ORT_FARBEN = ['#e74c3c', '#3498db', '#f1c40f', '#2ecc71', '#9b59b6', '#e67e22', '#1abc9c', '#ff6fb5', '#8d6e63', '#00bcd4', '#cddc39', '#5c6bc0'];
function ortFarbe(i) { return i >= ORTE.length ? '#ffffff' : ORT_FARBEN[i % ORT_FARBEN.length]; }

const NOTIZ_KNOPF = { x: W - 310, y: 450, w: 230, h: 44 };
const NOTIZ = { x: 140, y: 26, w: 680, h: 552 };
const NOTIZ_REITER = [
  { k: 'fall', name: '📄 Fall' }, { k: 'tatort', name: '🗺️ Tatort' }, { k: 'taeter', name: '🐺 Täter-Art' },
  { k: 'leute', name: '🐑 Verdächtige' }, { k: 'verhoere', name: '🗣️ Verhöre' },
];
let notizReiter = 'fall', notizZonen = [];
function kannNotiz() { return !!spieler && spieler.rolle === 'mordschaf' && (spieler.akten || []).length > 0; }
function notizAkte() { const A = spieler.akten; return A[begrenzt(notizSeite, 0, A.length - 1)]; }
function notizZone(x, y, w, h, f) { notizZonen.push({ x, y, w, h, f }); }
function notizUmschalten() {   // Taste N
  if (!spieler || spieler.rolle !== 'mordschaf') return;
  if (!kannNotiz()) { zeigeNachricht('📒 Noch kein Fall! Drück Q bei Wolle, um eine Spur aufzunehmen.', 3); sound.nein && sound.nein(); return; }
  notizOffen = !notizOffen; if (notizOffen) notizSeite = begrenzt(notizSeite, 0, spieler.akten.length - 1);
  if (notizOffen && document.pointerLockElement) document.exitPointerLock();   // (In 3D: Maus freilassen, damit du klicken kannst)
  sound.klack();
}
function notizKlick(p) {
  if (!kannNotiz() || (zustand !== 'treffen' && zustand !== 'spiel')) return false;
  if (!notizOffen) {
    if (zustand === 'treffen' && imRechteck(p, NOTIZ_KNOPF)) { notizOffen = true; notizSeite = spieler.akten.length - 1; sound.klack(); return true; }
    return false;
  }
  for (const z of notizZonen) if (imRechteck(p, z)) { z.f(); return true; }
  if (!imRechteck(p, NOTIZ)) notizOffen = false;   // Daneben geklickt = zu
  return true;
}
// Eine kleine Karte malen (für Tatort-Foto und Tatort-Seite). bereich = Welt-Ausschnitt {x, y, b, h}
function notizKarte(M, bereich, mitNamen) {
  const sx = M.w / bereich.b, sy = M.h / bereich.h, P = p => [M.x + (p.x - bereich.x) * sx, M.y + (p.y - bereich.y) * sy];
  ctx.save(); ctx.beginPath(); ctx.rect(M.x, M.y, M.w, M.h); ctx.clip();
  ctx.fillStyle = KARTE.boden; ctx.fillRect(M.x, M.y, M.w, M.h);
  if (KARTE.waende) { for (const w of KARTE.waende) { ctx.fillStyle = w.wasser ? (w.lava ? '#ff6b3d' : '#3a9ad9') : '#1b2030'; const [x, y] = P(w); ctx.fillRect(x, y, w.b * sx, w.h * sy); } }
  else { ctx.strokeStyle = KARTE.weg; ctx.lineWidth = Math.max(2, 26 * sx); for (const o of ORTE) { ctx.beginPath(); ctx.moveTo(...P(GLOCKE)); ctx.lineTo(...P(o)); ctx.stroke(); } }
  tatortListe().forEach((o, i) => {
    const [x, y] = P(o), r = mitNamen ? 8 : 9;
    ctx.fillStyle = ortFarbe(i); ellipse(x, y, r, r); ctx.fill(); ctx.strokeStyle = '#222'; ctx.lineWidth = 2; ctx.stroke();
    if (i === ORTE.length) text('🔔', x, y, 10, '#000', 'center', false);
    if (mitNamen) text(o.name, x, y + 17, 11, '#fff');
  });
  ctx.restore();
  return P;
}
function zeichneNotizbuch() {
  notizZonen = [];
  if (!kannNotiz() || (zustand !== 'treffen' && zustand !== 'spiel')) return;
  if (zustand === 'treffen' && popupAktiv()) return;
  if (!notizOffen) { if (zustand === 'treffen') zeichneKnopf(NOTIZ_KNOPF, `📒 Notizbuch (${spieler.akten.length})`, '#c9b8ff'); return; }
  const A = spieler.akten, a = notizAkte(), N = NOTIZ, D = '#3a2a1a';
  a.tipps ||= { ort: null, rolle: null, marken: {} };
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, W, H);
  // Papier, Linien, Ringe
  ctx.fillStyle = '#f5ecd2'; rundesRechteck(N.x, N.y, N.w, N.h, 14); ctx.fill();
  ctx.strokeStyle = '#8a6d3b'; ctx.lineWidth = 4; ctx.stroke();
  ctx.strokeStyle = 'rgba(90,120,200,0.22)'; ctx.lineWidth = 1.5;
  for (let y = N.y + 84; y < N.y + N.h - 40; y += 26) { ctx.beginPath(); ctx.moveTo(N.x + 10, y); ctx.lineTo(N.x + N.w - 10, y); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(220,60,60,0.45)'; ctx.beginPath(); ctx.moveTo(N.x + 54, N.y + 56); ctx.lineTo(N.x + 54, N.y + N.h - 8); ctx.stroke();
  ctx.fillStyle = '#2a2350'; for (let y = N.y + 80; y < N.y + N.h - 20; y += 60) { ellipse(N.x + 24, y, 9, 9); ctx.fill(); }
  // Reiter oben (die Seiten!)
  const rb = (N.w - 70) / NOTIZ_REITER.length;
  NOTIZ_REITER.forEach((r, i) => {
    const x = N.x + 14 + i * rb, an = notizReiter === r.k;
    ctx.fillStyle = an ? '#8a7bd8' : '#e2d4ad'; rundesRechteck(x, N.y + 10, rb - 6, 36, 9); ctx.fill();
    ctx.strokeStyle = '#8a6d3b'; ctx.lineWidth = 2; ctx.stroke();
    text(r.name, x + (rb - 6) / 2, N.y + 28, 15, an ? '#fff' : '#5a2d0c', 'center', false);
    notizZone(x, N.y + 10, rb - 6, 36, () => { notizReiter = r.k; sound.klack(); });
  });
  // ✖ Schließen
  const zx = N.x + N.w - 50; ctx.fillStyle = '#c0392b'; rundesRechteck(zx, N.y + 10, 38, 36, 9); ctx.fill(); text('✖', zx + 19, N.y + 28, 18, '#fff', 'center', false);
  notizZone(zx, N.y + 10, 38, 36, () => { notizOffen = false; });
  // Fälle blättern
  const uy = N.y + N.h - 22;
  if (A.length > 1) {
    text('◀ Fall davor', N.x + 90, uy, 15, '#5a2d0c', 'center', false); notizZone(N.x + 20, uy - 16, 140, 32, () => { notizSeite = (notizSeite - 1 + A.length) % A.length; sound.klack(); });
    text('nächster Fall ▶', N.x + N.w - 90, uy, 15, '#5a2d0c', 'center', false); notizZone(N.x + N.w - 160, uy - 16, 140, 32, () => { notizSeite = (notizSeite + 1) % A.length; sound.klack(); });
  }
  text(`🕵️ Fall ${notizSeite + 1} von ${A.length}: ${a.opferName}`, N.x + N.w / 2, uy, 14, '#8a6d3b', 'center', false);
  const L = N.x + 70, oben = N.y + 64;
  ({ fall: notizSeiteFall, tatort: notizSeiteTatort, taeter: notizSeiteTaeter, leute: notizSeiteLeute, verhoere: notizSeiteVerhoere }[notizReiter] || notizSeiteFall)(a, L, oben, D);
}
function notizTaeterTipp(a) { const n = Object.keys(a.tipps.marken).find(k => a.tipps.marken[k] === 'boese'); return n || null; }
function notizSeiteFall(a, L, y, D) {
  const N = NOTIZ;
  text(`🕵️ Fall #${a.nr}: ${a.opferName}`, L, y + 8, 24, '#5a2d0c', 'left', false);
  ctx.fillStyle = a.opferFarbe || '#fff'; ellipse(N.x + N.w - 40, y + 8, 12, 12); ctx.fill(); ctx.strokeStyle = D; ctx.lineWidth = 2; ctx.stroke();
  y += 44;
  const zeile = (t, f = D, g = 15) => { text(t, L, y, g, f, 'left', false); y += 26; };
  const r = ROLLEN[a.opferRolle];
  zeile(`🐑 Opfer: ${a.opferName}${r ? ` (${r.emoji} ${r.name})` : ''}`);
  zeile(`📢 Gemeldet von: ${a.melderName || 'mir selbst'}`);
  zeile(`⏱️ Gefressen: vor ${a.vor} Sekunden`);
  zeile('🔎 Spuren am Tatort:', '#7a1f1f', 16);
  for (const sp of a.spuren || []) {
    text('   ' + spurText(sp), L, y, 13, D, 'left', false);
    if (sp.k === 'fasern') { ctx.font = 'bold 13px system-ui, sans-serif'; const b = ctx.measureText('   ' + spurText(sp)).width; ctx.fillStyle = sp.farbe || '#f0f'; ellipse(L + b + 14, y, 8, 8); ctx.fill(); ctx.strokeStyle = D; ctx.lineWidth = 1.5; ctx.stroke(); }
    y += 26;
  }
  zeile('👀 War in der Nähe:', '#7a1f1f', 16);
  if (!a.verdaechtige.length) zeile('   Niemand! Der Wolf hat gut aufgepasst … 🤔', '#6b5a4a', 14);
  else {
    let x = L + 14;
    for (const v of a.verdaechtige) {
      ctx.font = 'bold 14px system-ui, sans-serif'; const b = ctx.measureText(v.name).width;
      if (x + b + 30 > N.x + 400) { x = L + 14; y += 24; }
      ctx.fillStyle = v.farbe; ellipse(x + 7, y, 7, 7); ctx.fill(); ctx.strokeStyle = D; ctx.lineWidth = 1.5; ctx.stroke();
      text(v.name, x + 18, y, 14, D, 'left', false); x += b + 36;
    }
    y += 30;
  }
  // ✏️ Was du schon eingetragen hast
  const t = a.tipps, liste = tatortListe(), ort = t.ort != null ? liste[t.ort] : null, wa = t.rolle ? ROLLEN[t.rolle] : null, boese = notizTaeterTipp(a);
  zeile('✏️ Meine Tipps:', '#1f4a7a', 16);
  zeile(`   📍 Tatort: ${ort ? ort.name : '?'}`, '#1f4a7a', 14);
  zeile(`   🐺 Wolf-Art: ${wa ? wa.emoji + ' ' + wa.name : '?'}`, '#1f4a7a', 14);
  zeile(`   😈 Täter: ${boese || '?'}`, '#1f4a7a', 14);
  // 📷 Tatort-Foto (ohne Namen!)
  const F = { x: N.x + N.w - 268, y: N.y + 108, w: 240, h: 170 };
  ctx.save(); ctx.translate(F.x + F.w / 2, F.y + F.h / 2); ctx.rotate(0.03); ctx.translate(-(F.x + F.w / 2), -(F.y + F.h / 2));
  ctx.fillStyle = '#fff'; ctx.fillRect(F.x - 8, F.y - 8, F.w + 16, F.h + 40); ctx.strokeStyle = '#bbb'; ctx.lineWidth = 1; ctx.strokeRect(F.x - 8, F.y - 8, F.w + 16, F.h + 40);
  const bb = 820, bh = bb * F.h / F.w;
  const bereich = { x: begrenzt(a.x - bb / 2, 0, Math.max(0, WELT_B - bb)), y: begrenzt(a.y - bh / 2, 0, Math.max(0, WELT_H - bh)), b: bb, h: bh };
  const P = notizKarte(F, bereich, false);
  const [wx, wy] = P(a);
  ctx.fillStyle = '#fff'; for (const [dx, dy] of [[-5, 0], [5, 0], [0, -4], [0, 4], [0, 0]]) { ellipse(wx + dx, wy + dy, 6, 6); ctx.fill(); }
  ctx.strokeStyle = '#ff3b3b'; ctx.lineWidth = 2.5; ellipse(wx, wy, 15 + Math.sin(zeit * 4) * 2, 15 + Math.sin(zeit * 4) * 2); ctx.stroke();
  text('📷 Tatort-Foto', F.x + F.w / 2, F.y + F.h + 16, 14, '#333', 'center', false);
  ctx.restore();
  text('Welcher Ort ist das? → Seite 🗺️ Tatort', F.x + F.w / 2, F.y + F.h + 48, 12, '#8a6d3b', 'center', false);
}
function notizSeiteTatort(a, L, y, D) {
  const N = NOTIZ;
  text('🗺️ Wo ist es passiert? Klick den Ort an! (Vergleich die Farben mit dem Tatort-Foto)', N.x + N.w / 2 + 10, y + 6, 14, '#5a2d0c', 'center', false);
  const maxB = N.w - 100, maxH = N.h - 140, f = Math.min(maxB / WELT_B, maxH / WELT_H);
  const M = { x: N.x + 60 + (maxB - WELT_B * f) / 2, y: y + 24, w: WELT_B * f, h: WELT_H * f };
  const P = notizKarte(M, { x: 0, y: 0, b: WELT_B, h: WELT_H }, true);
  ctx.strokeStyle = '#5a2d0c'; ctx.lineWidth = 3; ctx.strokeRect(M.x, M.y, M.w, M.h);
  // Wo die Verhörten waren
  for (const v of a.verhoere || []) {
    if (v.weg || v.opfer || v.x == null) continue;
    const [x, yy] = P(v), s = schafe.find(o => o.name === v.name);
    ctx.fillStyle = s ? s.farbe : '#ffd166'; ellipse(x, yy, 6, 6); ctx.fill(); ctx.strokeStyle = '#000'; ctx.lineWidth = 1.5; ctx.stroke();
    text(`🗣️ ${v.name}`, x, yy - 13, 10, '#ffd166');
  }
  tatortListe().forEach((o, i) => {
    const [x, yy] = P(o);
    if (a.tipps.ort === i) { ctx.strokeStyle = '#ff2d2d'; ctx.lineWidth = 4; ellipse(x, yy, 18, 18); ctx.stroke(); text('📍 Mein Tipp', x, yy - 26, 13, '#ff6b6b'); }
    notizZone(x - 20, yy - 20, 40, 40, () => { a.tipps.ort = a.tipps.ort === i ? null : i; sound.pling(); });
  });
}
function notizSeiteTaeter(a, L, y, D) {
  const N = NOTIZ;
  text('🐺 Welcher Wolf war das? Schau die Spuren an!', N.x + N.w / 2 + 10, y + 6, 17, '#5a2d0c', 'center', false);
  text('Gefunden: ' + ((a.spuren || []).map(spurText).join('  ·  ') || 'keine Spuren'), N.x + N.w / 2 + 10, y + 32, 12, '#7a1f1f', 'center', false);
  const kb = 140, kh = 150, x0 = N.x + 70, y0 = y + 52;
  WOLF_ARTEN.forEach((w, i) => {
    const x = x0 + (i % 4) * (kb + 10), yy = y0 + Math.floor(i / 4) * (kh + 12), r = ROLLEN[w.rolle], an = a.tipps.rolle === w.rolle;
    ctx.fillStyle = an ? '#ffd166' : '#efe2bd'; rundesRechteck(x, yy, kb, kh, 12); ctx.fill();
    ctx.strokeStyle = an ? '#c0392b' : '#8a6d3b'; ctx.lineWidth = an ? 4 : 2; ctx.stroke();
    ctx.fillStyle = ROLLEN_FARBE[w.rolle] || '#999'; ellipse(x + kb / 2, yy + 38, 28, 28); ctx.fill();
    text(r.emoji, x + kb / 2, yy + 40, 30, '#fff', 'center', false);
    text(r.name, x + kb / 2, yy + 84, 14, D, 'center', false);
    text('Spur:', x + kb / 2, yy + 106, 11, '#8a6d3b', 'center', false);
    text(w.hinweis, x + kb / 2, yy + 124, 12, '#7a1f1f', 'center', false);
    if (an) text('✅ Mein Tipp', x + kb / 2, yy + kh - 4, 12, '#c0392b', 'center', false);
    notizZone(x, yy, kb, kh, () => { a.tipps.rolle = an ? null : w.rolle; sound.pling(); });
  });
  text('Achtung: Manchmal lässt auch ein besonderer Wolf nur normale Spuren da!', N.x + N.w / 2 + 10, y0 + 2 * (kh + 12) + 10, 12, '#6b5a4a', 'center', false);
}
const MARKEN = [{ k: null, e: '❓' }, { k: 'gut', e: '😇' }, { k: 'boese', e: '😈' }];
function notizSeiteLeute(a, L, y, D) {
  const N = NOTIZ;
  text('🐑 Wer war es? Kreuz an: ❓ weiß nicht · 😇 unschuldig · 😈 TÄTER', N.x + N.w / 2 + 10, y + 6, 15, '#5a2d0c', 'center', false);
  const leute = schafe.filter(o => o !== spieler && o.name !== a.opferName);
  const sp = 2, zb = (N.w - 90) / sp, zh = 36, x0 = N.x + 66, y0 = y + 30;
  leute.forEach((o, i) => {
    const x = x0 + (i % sp) * zb, yy = y0 + Math.floor(i / sp) * zh, m = a.tipps.marken[o.name] || null;
    if (m === 'boese') { ctx.fillStyle = 'rgba(255,80,80,0.25)'; rundesRechteck(x - 4, yy, zb - 10, zh - 4, 8); ctx.fill(); }
    ctx.fillStyle = o.farbe; ellipse(x + 12, yy + 16, 10, 10); ctx.fill(); ctx.strokeStyle = D; ctx.lineWidth = 1.5; ctx.stroke();
    const nah = a.verdaechtige.some(v => v.name === o.name), verh = (a.verhoere || []).some(v => v.name === o.name);
    text(`${o.name}${o.lebt ? '' : ' 💀'}${nah ? ' 👀' : ''}${verh ? ' 🗣️' : ''}`, x + 28, yy + 16, 14, D, 'left', false);
    MARKEN.forEach((M, j) => {
      const bx = x + zb - 128 + j * 38, an = m === M.k;
      ctx.fillStyle = an ? '#8a7bd8' : '#e2d4ad'; rundesRechteck(bx, yy + 2, 32, 28, 7); ctx.fill();
      text(M.e, bx + 16, yy + 16, 16, '#000', 'center', false);
      notizZone(bx, yy + 2, 32, 28, () => {
        if (M.k === 'boese') for (const n in a.tipps.marken) if (a.tipps.marken[n] === 'boese') delete a.tipps.marken[n];   // Nur EIN Täter pro Fall
        if (M.k) a.tipps.marken[o.name] = M.k; else delete a.tipps.marken[o.name];
        sound.klack();
      });
    });
  });
  text('👀 = war in der Nähe · 🗣️ = schon verhört · 💀 = gefressen', N.x + N.w / 2 + 10, N.y + N.h - 52, 12, '#6b5a4a', 'center', false);
}
function notizSeiteVerhoere(a, L, y, D) {
  text(`🗣️ Verhöre (${a.verhoere.length} / ${AKTE_VERHOERE})`, L, y + 8, 22, '#1f4a7a', 'left', false);
  y += 46;
  const zeile = (t, f = D) => { text(t, L, y, 15, f, 'left', false); y += 28; };
  if (!a.verhoere.length) zeile('Noch keine. Geh zu einem Schaf und drück Q!', '#6b5a4a');
  for (const v of a.verhoere) {
    if (v.opfer) zeile(`${v.name}: „Ich WAR das Opfer!“ 😵`, '#6b5a4a');
    else if (v.weg) zeile(`${v.name}: „Da war ich gar nicht da …“ ❓`, '#6b5a4a');
    else zeile(`${v.name}: „Ich war ${v.ort}!“`);
  }
  y += 10;
  zeile('🤔 Tipp: Schau auf der Seite 🗺️ Tatort, wo die Verhörten waren.', '#8a6d3b');
  zeile('Wer ganz nah am Tatort war, ist verdächtig!', '#8a6d3b');
}
// 🏁 Am Ende: Wie gut war dein Notizbuch?
function notizAufloesen() {
  if (!spieler || spieler.rolle !== 'mordschaf' || !spieler.akten) return null;
  const erg = [];
  for (const a of spieler.akten) {
    if (!a.wahr || !a.tipps) continue;
    const t = a.tipps, boese = notizTaeterTipp(a);
    if (t.ort == null && !t.rolle && !boese) continue;
    erg.push({ nr: a.nr, opfer: a.opferName,
      ort: t.ort == null ? null : t.ort === a.wahr.ort, rolle: t.rolle ? t.rolle === a.wahr.rolle : null, taeter: boese ? boese === a.wahr.taeter : null,
      wahrOrt: (tatortListe()[a.wahr.ort] || {}).name, wahrRolle: a.wahr.rolle, wahrTaeter: a.wahr.taeter });
  }
  return erg.length ? erg : null;
}
function zeichneNotizErgebnis(liste) {
  const z = v => v === null ? '➖' : v ? '✅' : '❌';
  liste.slice(0, 2).forEach((e, i) => {
    const r = ROLLEN[e.wahrRolle];
    text(`📒 Fall #${e.nr} (${e.opfer}): 📍 ${z(e.ort)} ${e.wahrOrt || '?'} · 🐺 ${z(e.rolle)} ${r ? r.emoji + ' ' + r.name : '?'} · 😈 ${z(e.taeter)} ${e.wahrTaeter || '?'}`, W / 2, 246 + i * 24, 15, '#c9b8ff');
  });
}

function kartenRechtecke() {
  const n = treffen.lebende.length;
  const spalten = n <= 8 ? 4 : 5;
  const reihen = Math.ceil(n / spalten);
  const abstand = reihen > 2 ? 8 : 12;
  const breite = spalten === 4 ? 205 : 166;
  const extra = Math.min(2, (treffen.pakete || []).length) * 20;   // 📦 Platz für die Beweise
  const hoehe = (reihen > 2 ? 98 : 150) - extra / reihen;
  const x0 = 30 + (900 - spalten * breite - (spalten - 1) * abstand) / 2;
  return treffen.lebende.map((s, i) => ({
    s,
    x: x0 + (i % spalten) * (breite + abstand),
    y: 115 + extra + Math.floor(i / spalten) * (hoehe + abstand),
    w: breite, h: hoehe,
  }));
}
const SKIP_KNOPF = { x: W / 2 - 100, y: 450, w: 200, h: 44 };
const WEITER_KNOPF = { x: W / 2 - 80, y: 510, w: 160, h: 44 };
const imRechteck = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
const LUEGE_KNOPF = { x: 80, y: 450, w: 230, h: 44 };
// 🤥 Darfst du gerade lügen?
function kannLuegen() {
  return treffen && treffen.phase === 'waehlen' && !treffen.luege && spieler.lebt && spieler.istWolf
    && spieler.rolle === 'luegner' && !(mp.aktiv && mp.gewaehlt);
}
// Klicks für den Lügenbaron. true = Klick wurde benutzt
function luegeKlick(p) {
  if (!kannLuegen()) { luegeWahl = false; return false; }
  if (imRechteck(p, LUEGE_KNOPF)) { luegeWahl = !luegeWahl; ton(luegeWahl ? 520 : 380, 0, 0.08, 'triangle', 0.1); return true; }
  if (!luegeWahl) return false;
  for (const k of kartenRechtecke()) {
    if (!imRechteck(p, k)) continue;
    if (k.s.istSpieler || k.s.istWolf) { ton(200, 0, 0.15, 'square', 0.06); return true; }   // (Nicht dich selbst und keinen Wolf!)
    luegeWahl = false;
    koennen('luegen', 'hmm');
    if (mp.rolle === 'gast') { mpSende({ t: 'luege', z: schafe.indexOf(k.s) }); treffen.luege = { von: spieler, wer: k.s, satz: '' }; }
    else { luegen(spieler, k.s, false); if (mp.rolle === 'host') mpTreffenSenden(); }
    return true;
  }
  return true;   // Daneben geklickt: Lügen-Modus bleibt an
}

function klickTreffen(p) {
  if (popupAktiv()) return;   // 💥 Erst das Pop-up
  if (notizKlick(p)) return;  // 📒
  if (fotoOffen()) { treffen.foto.zu = true; return; }   // 📸 Foto weg
  if (fotoKlick(p)) return;
  if (mp.aktiv) { mpKlickTreffen(p); return; }   // Multiplayer: Stimme an den Gastgeber
  if (treffen.phase === 'waehlen' && schlachtLaeuft()) return;   // 🔪 Erst die Rate-Show!
  if (treffen.phase === 'waehlen' && !spieler.lebt) {   // Geist: nur zuschauen
    if (imRechteck(p, SKIP_KNOPF)) abstimmen(null);
  } else if (treffen.phase === 'waehlen') {
    if (schlachtKlick(p)) return;
    if (luegeKlick(p)) return;
    if (hammerKlick(p)) return;
    for (const k of kartenRechtecke()) {
      if (!k.s.istSpieler && imRechteck(p, k)) { abstimmen(k.s); return; }
    }
    if (imRechteck(p, SKIP_KNOPF)) abstimmen(null);
  } else if (lassoKlick(p)) {
    // 🤠 Vote gestoppt!
  } else if (imRechteck(p, WEITER_KNOPF)) {
    weiterNachAbstimmung();
  }
}

// ===== Fähigkeiten der Rollen =====
function naechstesSchaf(max) {
  const z = schafe.filter(s => s.lebt && !s.istSpieler).sort((a, b) => dist(a, spieler) - dist(b, spieler))[0];
  return z && dist(z, spieler) < max ? z : null;
}

// Was kann deine Rolle gerade machen?
function rollenAktion() {
  if (!spieler.lebt) return null;   // Geister haben keine Fähigkeit mehr
  if (gebannt(spieler) && ROLLEN[spieler.rolle].knopf) return { text: '🌀 Gebannt!', moeglich: false, hinweis: '🌀 Wolfsfluch! Deine Rolle kann gerade nichts.' };
  const z = naechstesSchaf(70);
  switch (spieler.rolle) {
    case 'spuernase': return {
      text: z ? `Schnuppern (${z.name})` : 'Schnuppern', moeglich: !!z, ziel: z, hinweis: 'Geh näher an ein Schaf heran!',
      tun() {
        z.geruch = z.istWolf ? 'wolf' : 'schaf';
        effektAn(z, 'schnuppern', 1.8, { wolf: z.istWolf });
        zeigeNachricht(z.istWolf ? `👃 ${z.name} riecht nach WOLF! 🐺` : `👃 ${z.name} riecht nach Schaf. 🐑`, 3);
        koennen('schnuppern2', 'schnuppern');
      } };
    case 'flitzer': return {
      text: 'Sprinten', moeglich: true,
      tun() {
        spieler.sprint = E.sprint; koennen('sprint', 'sprint'); zeigeNachricht('💨 Wuuusch!', 1.5);
        funken(spieler.x, spieler.y + 15, 18, RAUCH, 140, 7, 0.6);
        effektAn(spieler, 'icon', 1, { text: '💨' });
      } };
    case 'beschuetzer': return {
      text: z ? `Beschützen (${z.name})` : 'Beschützen', moeglich: !!z, ziel: z, hinweis: 'Geh näher an ein Schaf heran!',
      tun() {
        for (const s of schafe) if (s.beschuetztVonDir) { s.geschuetzt = false; s.beschuetztVonDir = false; }
        z.geschuetzt = true; z.beschuetztVonDir = true;
        effektAn(z, 'schildAuf', 1);
        funken(z.x, z.y, 20, BLAU, 110, 4, 0.8);
        zeigeNachricht(`🛡️ Du beschützt jetzt ${z.name}!`, 3);
        koennen('beschuetzen', 'schild');
      } };
    case 'bastler': return {
      text: 'Reparieren', moeglich: !!sabotage, hinweis: 'Gerade ist nichts kaputt.',
      tun() {
        const p = sabotagePunkt();
        funken(p.x, p.y - 50, 30, GOLD, 170, 4, 0.9, 200);
        effektAn(spieler, 'werkzeug', 1.3);
        funken(spieler.x, spieler.y - 55, 15, GOLD, 120, 3, 0.6, 150);
        repariert(spieler); koennen('reparieren');
      } };
    case 'ziege': {
      const hoerer = schafe.filter(s => s.lebt && !s.istSpieler && !s.istWolf && dist(s, spieler) < 220);
      return {
        text: 'Meckern', moeglich: hoerer.length > 0, hinweis: 'Niemand ist in der Nähe, der dich hören könnte!',
        tun() {
          for (const h of hoerer) {
            if (!h.verdacht) h.verdacht = { wer: spieler, ort: naechsterOrt(spieler), komisch: true };
            effektAn(h, 'icon', 1.6, { text: '🤨', warte: 0.3 });
          }
          effektAn(spieler, 'meckern', 1.3);
          koennen('meckern', 'meckern');
          zeigeNachricht(`🐐 Määäck! ${hoerer.map(h => h.name).join(', ')} findet dich jetzt verdächtig!`, 3);
        } };
    }
    case 'schaefer': return {
      text: zielModus ? 'Tier antippen!' : 'Hirtenstab', moeglich: !!naechstesSchaf(SCHAEFER_REICHWEITE), hinweis: 'Kein Tier in der Nähe!',
      tun() {} };
    case 'schleicher': return {
      text: spieler.laden > 0 ? 'Wird unsichtbar ...' : 'Unsichtbar', moeglich: !(spieler.laden > 0) && !(spieler.unsichtbar > 0), hinweis: 'Du bist doch schon (fast) unsichtbar!',
      tun() {   // 👻 Erst aufladen: Du wirst langsam durchsichtig (laufen darfst du dabei)
        spieler.laden = SCHLEICH_LADEN; spieler.ladenDauer = 0;
        zeigeNachricht('👻 Du machst dich unsichtbar ...', SCHLEICH_LADEN);
        koennen('unsichtbar', 'plopp');
      } };
    case 'tierarzt': {   // 🩺
      const w = wolle.find(w => dist(spieler, w) < 80 && w.opfer && !w.opfer.lebt);
      return {
        text: spieler.tierarztBenutzt ? 'Schon benutzt' : (w ? `Beleben (${w.opfer.istSpieler ? 'dich' : w.opfer.name})` : 'Beleben'),
        moeglich: !!w && !spieler.tierarztBenutzt, ziel: w ? w.opfer : null,
        hinweis: spieler.tierarztBenutzt ? 'Du hast schon jemanden wiederbelebt (nur 1-mal pro Spiel).' : 'Geh zur Wolle von einem gefressenen Tier!',
        tun() { if (mp.rolle === 'gast') { spieler.tierarztBenutzt = true; effektAn(spieler, 'icon', 1.5, { text: '🩺' }); } else wiederbeleben(spieler, w); } };
    }
    case 'mordschaf': {   // 🕵️
      const w = spurWolle(spieler, 80);
      if (w && !(spieler.spur && spieler.spur.opfer === w.opfer)) return { text: `Spur (${w.opfer.istSpieler ? 'du' : w.opfer.name})`, moeglich: true, keinePause: true, tun() { spurAufnehmen(spieler, w); } };
      if (!spieler.spur) return { text: 'Spur suchen', moeglich: false, hinweis: '🔎 Geh zuerst zur Wolle von einem gefressenen Tier!' };
      if (akteFertig(spieler)) return { text: 'Fall verhört', moeglich: false, hinweis: `📒 ${AKTE_VERHOERE} Verhöre für ${spieler.spur.opferName} sind fertig – schau ins Notizbuch beim Treffen!` };
      return { text: z ? `Verhör (${z.name})` : 'Verhör', moeglich: !!z, ziel: z, hinweis: `🕵️ Geh zu einem Schaf, um es zu verhören! (Fall: ${spieler.spur.opferName})`,
        tun() { if (mp.rolle === 'gast') { effektAn(z, 'icon', 1.5, { text: '🗣️' }); zeigeNachricht('🕵️ Verhör läuft …', 1.5); } else verhoeren(spieler, z); } };
    }
    case 'alarm': return {   // 🚨
      text: spieler.alarm ? 'Glocke umsetzen' : 'Alarm verstecken', moeglich: true,
      tun() { alarmLegen(spieler); } };
    case 'fotograf': return {   // 📸
      text: spieler.foto ? 'Neues Foto' : 'Foto machen', moeglich: true,
      tun() { fotoMachen(spieler); } };
    case 'traeger': {   // 🧶
      if (spieler.traegt) {
        return { text: 'Ablegen', moeglich: true, keinePause: true, tun() { traegerAblegen(spieler); } };
      }
      const w = traegerWolle(spieler, 80);
      return { text: w ? 'Wolle tragen 🧶' : 'Tragen', moeglich: !!w, keinePause: true, hinweis: '🧶 Geh zur Wolle von einem gefressenen Tier!', tun() { traegerAufheben(spieler, w); } };
    }
    case 'doppelwolf': return { text: 'Kopie machen', moeglich: true };   // 👥 (Was passiert, steht in doppelQ)
    case 'verkleider': return {   // 🎭 Öffnet ein Menü mit allen Schafen
      text: 'Verkleiden', moeglich: verkleidZiele().length > 0, hinweis: 'Es gibt kein Schaf mehr, als das du dich verkleiden kannst!',
      tun() { verkleidWahl = true; } };
  }
  return null;
}

// Wie lange man nach einer Fähigkeit warten muss (im Eigenen Spiel kann man das pro Rolle einstellen)
function rollenPause(r) { return E['pause_' + r] ?? ROLLEN[r]?.pause ?? 0; }
function faehigkeitsPause() {
  return Math.max(1, Math.round(rollenPause(spieler.rolle) * STUFEN[E.faehigkeitPause].w));
}

// Welches Tier kann der Hirtenstab treffen?
function stabZiele(sch) {
  return schafe.filter(s => s.lebt && s !== sch && s.inGrube == null && !(s.unsichtbar > 0) && dist(s, sch) < SCHAEFER_REICHWEITE);
}

// 🧑‍🌾 Der Schäfer schlägt mit dem Hirtenstab zu!
function hirtenstab(sch, ziel) {
  sch.verraten = true;   // 🔪 (Jetzt weiß jeder: Das ist der Schäfer!)
  sch.faehigkeit = sch.istSpieler ? faehigkeitsPause() : sch.mensch ? Math.max(1, Math.round(rollenPause('schaefer') * STUFEN[E.faehigkeitPause].w)) : 30;
  if (sch.istSpieler) zielModus = false;
  koennen('hirtenstab', 'bonk');
  if (mp.rolle === 'gast') { mpSende({ t: 'stab', z: schafe.indexOf(ziel) }); return; }   // 🌐 Ob's der Wolf war, weiß nur der Gastgeber!
  if (ziel.istWolf) {
    // Erwischt! Cutscene: Der Schäfer wirft den Wolf raus
    miniSpiel = null; joystickLos();
    zustand = 'cutscene';
    cutscene = { t: 0, art: 'hirte', raus: ziel, hirte: sch };
    if (mp.rolle === 'host') mpAnAlle({ t: 'hirte', raus: schafe.indexOf(ziel), hirte: schafe.indexOf(sch) });   // Alle sehen die Cutscene!
    return;
  }
  // Oh nein, das war ein Schaf! Der Schäfer muss gehen.
  effektAn(ziel, 'icon', 1.2, { text: '💥' });
  funken(sch.x, sch.y, 25, RAUCH, 90, 9, 0.9, -50);
  sch.lebt = false;
  geistAufgaben(sch);   // 👻
  sound.traurig();
  if (sch.istSpieler && !mp.aktiv) { beende('wolf', `Oh nein! ${ziel.name} war ein Schaf. Du musstest den Hof verlassen! 😵`); return; }
  if (sch.istSpieler) zeigeNachricht(`😵 Oh nein! ${ziel.name} war ein Schaf. Du musst den Hof verlassen – jetzt bist du ein Geist!`, 4);
  if (sch.mensch) mpNachrichtAn(sch, `😵 Oh nein! ${ziel.name} war ein Schaf. Du musst den Hof verlassen – jetzt bist du ein Geist!`);
  if (sch.istSpieler || sch.mensch) { pruefeWolfSieg(); return; }
  zeigeNachricht(`😵 Schäfer ${sch.name} hat aus Versehen ${ziel.istSpieler ? 'DICH' : ziel.name} erwischt und muss gehen!`, 3.5);
  pruefeWolfSieg();
}

// Im Ziel-Modus auf ein Tier geklickt?
function hirtenKlick(p) {
  const welt = { x: p.x + kamera.x, y: p.y + kamera.y };
  const ziel = stabZiele(spieler).sort((a, b) => dist(a, welt) - dist(b, welt))[0];
  if (ziel && dist(ziel, welt) < 45) hirtenstab(spieler, ziel);
  else { zielModus = false; zeigeNachricht('Hirtenstab abgebrochen.', 1.5); }
}

function nutzeFaehigkeit() {
  if (zustand !== 'spiel' || miniSpiel || !spieler.lebt) return;
  if (gebannt(spieler) && ROLLEN[spieler.rolle].knopf) { zielModus = false; sound.fehler(); zeigeNachricht('🌀 Wolfsfluch! Deine Rolle kann gerade nichts.', 2); return; }
  if (spieler.rolle === 'schaefer') {
    if (spieler.faehigkeit > 0) { zeigeNachricht(`Noch ${Math.ceil(spieler.faehigkeit)} Sekunden warten ...`, 1.5); return; }
    const ziele = stabZiele(spieler).sort((a, b) => dist(a, spieler) - dist(b, spieler));
    if (zielModus) {   // Nochmal gedrückt: das nächste Tier!
      if (ziele.length) hirtenstab(spieler, ziele[0]); else zielModus = false;
      return;
    }
    if (!ziele.length) { zeigeNachricht('Kein Tier in der Nähe!', 2); return; }
    zielModus = true;
    zeigeNachricht(touchModus ? '🧑‍🌾 Tippe auf ein Tier im gelben Kreis!' : '🧑‍🌾 Klicke auf ein Tier im gelben Kreis! (Q = das nächste, Esc = abbrechen)', 3);
    return;
  }
  const a = rollenAktion();
  if (!a) return;
  if (spieler.faehigkeit > 0) { zeigeNachricht(`Noch ${Math.ceil(spieler.faehigkeit)} Sekunden warten ...`, 1.5); return; }
  if (!a.moeglich) { zeigeNachricht(a.hinweis, 2); return; }
  if (spieler.rolle === 'verkleider') { verkleidWahl = !verkleidWahl; return; }
  if (spieler.rolle === 'doppelwolf') { doppelQ(); return; }   // 👥   // 🎭 Menü auf/zu (die Pause kommt erst beim Aussuchen)
  if (mp.rolle === 'gast') {   // 🌐 Mitspieler: Der Gastgeber rechnet die Fähigkeit aus – hier zeigen wir schon mal, was passiert
    mpSende({ t: 'faehigkeit', z: a.ziel ? schafe.indexOf(a.ziel) : -1 });
    spieler.faehigkeitZeit = zeit;
    if (spieler.rolle === 'bastler') { effektAn(spieler, 'werkzeug', 1.3); funken(spieler.x, spieler.y - 55, 15, GOLD, 120, 3, 0.6, 150); zeigeNachricht('🔧 Repariert!', 2); koennen('reparieren'); }
    else if (spieler.rolle !== 'spuernase' && spieler.rolle !== 'traeger') a.tun();   // (Was die Spürnase riecht, sagt uns der Gastgeber)
    if (!a.keinePause) spieler.faehigkeit = faehigkeitsPause();
    return;
  }
  a.tun();
  if (!a.keinePause) spieler.faehigkeit = faehigkeitsPause();
}
// 🌐 Ein Mitspieler benutzt seine Fähigkeit – der Gastgeber prüft und rechnet sie aus
function gastFaehigkeit(s, z) {
  if (s.faehigkeit > 0.5 || zustand !== 'spiel' || !s.lebt || gebannt(s)) return;   // (🌀 Wolfsfluch: Schaf-Rollen gebannt)
  const nah = (o, max) => o && o.lebt && o !== s && dist(o, s) < max;
  switch (s.rolle) {
    case 'spuernase':
      if (!nah(z, 110)) return;
      mpSendeAn(mpGastVon(s), { t: 'geruch', z: schafe.indexOf(z), wolf: !!z.istWolf });
      break;
    case 'flitzer': s.sprint = E.sprint; break;   // (Laufen tut der Mitspieler selbst – das hier ist für die Staubwolken)
    case 'beschuetzer':
      if (!nah(z, 110)) return;
      for (const o of schafe) if (o.beschuetztVon === s) { o.geschuetzt = false; o.beschuetztVon = null; }
      z.geschuetzt = true; z.beschuetztVon = s;
      break;
    case 'bastler': if (!sabotage) return; repariert(s); break;
    case 'fotograf': s.foto = { fang: fotoAnalyse(s), t: zeit, bild: null }; break;
    case 'alarm': s.alarm = { x: s.x, y: s.y }; break;   // 🚨
    case 'mordschaf': {   // 🕵️ Erst Spur, dann Verhör
      const w = spurWolle(s, 130);
      if (w && !(s.spur && s.spur.opfer === w.opfer)) { spurAufnehmen(s, w); return; }   // (Spur kostet keine Pause)
      if (!s.spur || !z || !z.lebt || z === s || dist(z, s) > 130 || akteFertig(s)) return;
      verhoeren(s, z); break;
    }
    case 'tierarzt': { const w = wolle.find(w => dist(s, w) < 130 && w.opfer && !w.opfer.lebt); if (w) wiederbeleben(s, w); break; }   // 🩺   // 📸 Was ist auf dem Foto? (weiß nur der Gastgeber)
    case 'ziege':
      for (const h of schafe) if (h.lebt && !h.istSpieler && !h.mensch && !h.istWolf && h !== s && !h.verdacht && dist(h, s) < 220) h.verdacht = { wer: s, ort: naechsterOrt(s), komisch: true };
      effektAn(s, 'meckern', 1.3);
      if (dist(s, spieler) < sicht + 20) koennen('meckern', 'meckern');
      break;
    case 'traeger': if (!s.istWolf) return; if (s.traegt) traegerAblegen(s); else traegerAufheben(s, traegerWolle(s, 130)); break;   // 🧶
    case 'doppelwolf': if (!s.istWolf) return; kopieMachen(s, z && z.istWolf && z.lebt ? z : s); break;   // 👥
    case 'schleicher': if (!s.istWolf || s.laden > 0) return; s.laden = SCHLEICH_LADEN; s.ladenDauer = 0; break;
    case 'verkleider': if (!s.istWolf || !z || !z.lebt || z === s) return; verwandlungsZeugen(s, 'wechsel', s.verkleidet ? s.verkleidet.als : s, z); s.verkleidet = { als: z, t: E.verkleidung }; break;   // (Geht jetzt von überall – mit dem Menü)
    default: return;
  }
  s.faehigkeit = Math.max(1, Math.round(rollenPause(s.rolle) * STUFEN[E.faehigkeitPause].w));
}

// 👻 Schleich-Wolf lädt auf: erst durchsichtig, dann unsichtbar
function ladenUpdate(s, dt) {
  if (!(s.laden > 0)) return;
  if (!s.lebt || s.inGrube != null) { s.laden = 0; return; }
  s.laden -= dt;
  if (Math.random() < 0.5) partikel.push({ x: s.x + (Math.random() - 0.5) * 50, y: s.y + 10 - Math.random() * 30, vx: 0, vy: -50, t: 0.6, max: 0.6, farbe: zufall(LILA), groesse: 4, g: 0 });
  if (s.laden > 0) return;
  s.laden = 0;
  s.unsichtbar = s.ladenDauer || E.unsichtbar; s.ladenDauer = 0;
  if (s === spieler || dist(s, spieler) < sicht + 20) {
    funken(s.x, s.y, 30, LILA, 130, 4, 0.9, -40);
    effekte.push({ x: s.x, y: s.y, art: 'geist', t: 1.2, max: 1.2 });
  }
  if (s === spieler) {
    spieler.faehigkeitZeit = zeit;   // (Mitspieler: nicht gleich wieder sichtbar machen, bis der Gastgeber Bescheid weiß)
    sound.nebel(); zeigeNachricht(`👻 Du bist ${Math.round(s.unsichtbar)} Sekunden unsichtbar!`, 2);
  }
}

function updateFaehigkeiten(dt) {
  for (const s of schafe) {
    ladenUpdate(s, dt);
    const warUnsichtbar = s.unsichtbar > 0;
    s.faehigkeit -= dt; s.sprint -= dt; s.unsichtbar -= dt;
    if (warUnsichtbar && s.unsichtbar <= 0 && s.lebt && s.inGrube == null) funken(s.x, s.y, 20, LILA, 110, 4, 0.7, -40);   // wieder sichtbar!
    if (s.verkleidet) {
      s.verkleidet.t -= dt;
      if (s.verkleidet.t <= 0 || !s.verkleidet.als.lebt) {
        const vorher = s.verkleidet.als;
        s.verkleidet = null;
        if (s.istWolf) verwandlungsZeugen(s, 'puff', vorher, s);   // 💨 PUFF – wer das sieht, petzt!
      }
    }
    // Staubwolken beim Sprinten
    if (s.sprint > 0 && s.laeuft && Math.random() < 0.6) {
      partikel.push({ x: s.x - s.richtung * 18, y: s.y + 18, vx: -s.richtung * 40 + (Math.random() - 0.5) * 30, vy: -20 * Math.random(), t: 0.45, max: 0.45, farbe: '#d6c7a8', groesse: 6 + Math.random() * 4, g: 0 });
    }
    // Computer-Ziegen benehmen sich komisch
    if (!s.istSpieler && !s.mensch && s.lebt && s.rolle === 'ziege' && !gebannt(s)) {
      s.schnupperZeit -= dt;
      if (s.schnupperZeit <= 0) {
        s.schnupperZeit = 35;
        effektAn(s, 'meckern', 1.3);
        if (dist(s, spieler) < sicht + 20) koennen('meckern', 'meckern');
        for (const o of schafe) {
          if (o.lebt && !o.istSpieler && !o.istWolf && o !== s && !o.verdacht && dist(o, s) < 200) o.verdacht = { wer: s, ort: naechsterOrt(s), komisch: true };
        }
      }
    }
    // Computer-Schäfer jagen Tiere, die sie für den Wolf halten
    if (!s.istSpieler && !s.mensch && s.lebt && !s.istWolf && s.rolle === 'schaefer' && s.faehigkeit <= 0 && zustand === 'spiel' && !gebannt(s)) {
      const v = s.verdacht;
      if (v && !v.komisch && !v.entgegen && v.wer.lebt && v.wer.inGrube == null && !(v.wer.unsichtbar > 0)) {   // (🤨 Nur „entgegengekommen“ ist zu unsicher für den Hirtenstab)
        s.ziel = { x: v.wer.x, y: v.wer.y, ort: null }; s.warte = 0; s.amOrt = null;
        if (dist(s, v.wer) < 45) hirtenstab(s, v.wer);
      }
    }
    // Computer-Spürnasen schnuppern auch!
    if (!s.istSpieler && !s.mensch && s.lebt && !s.istWolf && s.rolle === 'spuernase' && !gebannt(s)) {
      s.schnupperZeit -= dt;
      if (s.schnupperZeit <= 0) {
        const z = schafe.find(o => o.lebt && o !== s && dist(o, s) < 120 && !(o.unsichtbar > 0));
        if (z) {
          s.schnupperZeit = 40;
          if (z.istWolf) s.verdacht = { wer: z, ort: naechsterOrt(s), nase: true };
        }
      }
    }
  }
}

// Computer-Beschützer passen auf ein Schaf auf
function botsBeschuetzen() {
  for (const s of schafe) {
    if (s.istSpieler || !s.lebt || s.istWolf || s.rolle !== 'beschuetzer') continue;
    const andere = schafe.filter(o => o.lebt && o !== s && !o.istWolf);
    if (andere.length) zufall(andere).geschuetzt = true;
  }
}

// ===== Cutscene: Ein Schaf wird vom Hof gejagt =====
let cutscene = null;

function weiterNachAbstimmung() {
  if (mp.rolle === 'gast') return;   // Weiter geht's, wenn der Gastgeber weitermacht
  if (!lassoFertig()) return;        // 🤠 Erst die Lasso-Show!
  if (mp.rolle === 'host') mpAnAlle({ t: 'weiter', raus: treffen.raus ? schafe.indexOf(treffen.raus) : -1 });
  if (treffen.raus) {
    zustand = 'cutscene';
    cutscene = { t: 0, raus: treffen.raus, herde: schafe.filter(s => s.lebt && s !== treffen.raus) };
  } else {   // ⏭️ Übersprungen: ein kurzes Video – da passiert einfach NICHTS
    zustand = 'cutscene'; cutscene = leereCutscene();
  }
}

function endeCutscene() {
  const c = cutscene;
  cutscene = null;
  if (mp.rolle === 'gast') {   // Gast: Danach einfach weiterspielen (das Spiel rechnet der Gastgeber)
    zustand = 'spiel';
    if (c.art === 'gefressen') zeigeNachricht(spieler.beweisBereit ? '👻📦 Du bist ein Geist! Flieg zu einem Schaf und schick ihm heimlich einen Beweis!' : (spieler.aufgaben.length && !spielerIstWolf ? '👻 Jetzt bist du ein Geist! Flieg durch die Wände und mach deine Aufgaben fertig – und red im Geister-Chat!' : '👻 Jetzt bist du ein Geist. Schau zu – und red im Geister-Chat!'), 4);
    if (c.art === 'hirte' && c.raus === spieler) zeigeNachricht('🧑‍🌾 Der Schäfer hat dich erwischt! Jetzt bist du ein Geist ...', 4);
    return;
  }
  if (c.art === 'gefressen') {   // Weiter geht's als Geist!
    zustand = 'spiel';
    if (!pruefeWolfSieg()) zeigeNachricht(spieler.beweisBereit ? '👻📦 Du bist ein Geist! Flieg zu einem Schaf und schick ihm heimlich einen Beweis!' : (spieler.aufgaben.length && !spielerIstWolf ? '👻 Jetzt bist du ein Geist! Flieg durch die Wände und mach deine Aufgaben fertig – das hilft der Herde!' : '👻 Jetzt bist du ein Geist. Schau zu, ob die Herde den Wolf findet!'), 4);
    return;
  }
  if (c.art === 'hirte') {
    const w = c.raus;
    w.lebt = false; geistAufgaben(w);   // 👻
    if (w.istSpieler && !mp.aktiv) { beende('schafe', 'Der Schäfer hat dich erwischt! 🧑‍🌾'); return; }
    if (!woelfe.some(x => x.lebt)) { beende('schafe', woelfe.length > 1 ? 'Alle Wölfe sind weg! 🧑‍🌾' : 'Der Schäfer hat den Wolf rausgeworfen! 🧑‍🌾'); return; }
    zustand = 'spiel';
    if (!pruefeWolfSieg()) zeigeNachricht('🐺 Ein Wolf weniger! Weiter geht\'s!', 2.5);
    return;
  }
  zustand = 'treffen';
  treffenWeiter();
}

function updateCutscene(dt) {
  const c = cutscene, vorher = c.t;
  c.t += dt;
  const ab = z => vorher < z && c.t >= z;
  if (c.art === 'gefressen') {
    const v = c.variante;
    if (ab(0.1)) sound.trippel();
    if (v === 'banane') { if (ab(2.0)) sound.rutsch(); if (ab(3.4)) ton(1800, 0, 0.4, 'sine', 0.12); }
    if (v === 'niesen' && ab(1.3)) sound.hatschi();
    if (v === 'kitzeln') { if (ab(1.0)) sound.kichern(); if (ab(2.1)) sound.kichern(); if (ab(3.0)) sound.poff(); }
    if (v === 'klavier') { if (ab(1.5)) sound.pfeifen(); if (ab(2.3)) sound.krach(); }
    if (v === 'moebel') {
      if (ab(1.0)) sound.schnipp();
      MOEBEL.forEach((m, i) => { if (ab(MOEBEL_START + i * MOEBEL_ABSTAND + MOEBEL_FALL)) sound.rumms(); });
    }
    if (v === 'riesenmaul') {
      if (ab(0.95)) fressTon.ratsch();
      if (ab(1.4)) fressTon.knurren();
      for (const z of [2.65, 2.85, 3.05]) if (ab(z)) fressTon.mampf();
      if (ab(3.4)) fressTon.ruelps();
    }
    if (v === 'nacht') {
      for (const z of [0.5, 1.0, 1.4, 1.7, 1.95, 2.15]) if (ab(z)) fressTon.herz();   // Bumm-bumm ... immer schneller!
      if (ab(1.2)) fressTon.knurren();
      if (ab(2.2)) fressTon.sprung();
      for (const z of [2.9, 3.15]) if (ab(z)) fressTon.mampf();
    }
    if (v === 'saeure') {
      if (ab(0.9)) fressTon.zischen(0.5);
      if (ab(SAEURE.spuck)) fressTon.ptui();
      if (ab(SAEURE.treffer)) { fressTon.platsch(); fressTon.zischen(1.8); }
      if (ab(SAEURE.knochen)) fressTon.klapper();
    }
    if (v === 'pistole') {
      if (ab(0.55)) fressTon.knurren();
      if (ab(PISTOLE_UMHAUEN)) fressTon.umhauen();
      if (ab(1.9)) fressTon.klick();
      if (ab(3.0)) fressTon.puh();
    }
    if (FRESS_AUFPRALL[v] !== undefined && ab(FRESS_AUFPRALL[v])) { if (v === 'pistole') fressTon.peng(); else { fressTon.krunsch(); sound.haps(); } }   // 💥
    if (ab(3.7)) sound.huuu();
    if (c.t > 8) endeCutscene();
    return;
  }
  if (c.art === 'hirte') {
    if (ab(1.15)) sound.bonk();
    if (ab(1.3)) sound.jaul();
    if (ab(3.8)) { if (!spielerIstWolf) sound.fanfare(); else sound.traurig(); }
    if (c.t > 8) endeCutscene();
    return;
  }
  if (c.kurz) {   // ⏭️ Kurzes Überspringen-Video: nur Grillen zirpen ...
    for (const z of [0.5, 0.65, 1.6, 1.75, 2.7, 2.85, 3.8, 3.95]) if (ab(z)) { ton(4300, 0, 0.05, 'sine', 0.05); ton(4300, 0.07, 0.05, 'sine', 0.05); }
    if (ab(2.2)) sound.hmm();
    if (c.t > SKIP_DAUER) endeCutscene();
    return;
  }
  const lang = langerRauswurf();                     // 🎬 Hat die Karte eine eigene lange Rauswurf-Animation?
  const wann = lang ? RW.enttarnt : 2.0;             // (Da wird erst später enttarnt)
  const v = lang ? RW.text : 0;                      // (und die Fanfare kommt später)
  if (lang) {
    const art = KARTE.rauswurf;
    if (ab(0.2)) sound.trippel();
    for (let i = 0; i < 3; i++) if (ab(RW.zu + i * (RW.auf - RW.zu) / 3)) sound.piep();
    if (ab(RW.draussen + 0.4) && !c.raus.istWolf && c.raus.rolle !== 'ziege' && !c.leer) sound.huuu();
    if (art === 'schleuse') {
      if (ab(RW.rein)) sound.schleuseZu();
      for (const z of [0, 1.2]) if (ab(RW.zu + z)) sound.klopf();
      if (ab(RW.zu + 0.1)) sound.alarm();
      if (ab(RW.auf)) sound.zisch();
      if (ab(RW.pling)) sound.pling();
    } else if (art === 'katapult') {
      if (ab(RW.rein) || ab(RW.zu + 1)) sound.knarz();
      if (ab(RW.auf)) sound.boing();
      if (ab(RW.pling)) sound.plumps();
    } else if (art === 'schlitten') {
      if (ab(RW.auf)) sound.schnee();
      if (ab(RW.draussen + 1.8)) sound.boing();   // Sprungschanze!
      if (ab(RW.pling)) sound.poff();
    } else if (art === 'lava') {
      if (ab(RW.auf)) sound.knarz();                 // KNACKS – die Planke kippt
      if (ab(RW.auf + LAVA_FALL)) sound.lavaPlatsch();
      if (ab(RW.draussen + 0.1)) sound.feuer();       // Zisch!
      for (const z of [9.0, 9.8, 10.4]) if (ab(z)) sound.blubb();
      if (ab(RW.pling)) { sound.lavaPlatsch(); sound.pling(); }   // BLUBB!
    } else if (art === 'blase') {   // 🌊
      if (ab(RW.zu)) sound.schleuseZu();
      if (ab(RW.zu + 0.3)) sound.zisch();               // Wasser läuft rein
      for (const z of [3.4, 3.9, 4.4]) if (ab(z)) sound.blubb();
      if (ab(RW.auf)) sound.blase();                    // Die Blase!
      if (ab(RW.draussen + 2.6)) sound.wal();
      if (ab(RW.pling)) { sound.plopp(); sound.pling(); }   // PLOPP – oben!
    } else if (art === 'floss') {
      if (ab(0.6)) sound.boing();          // Hau-ruck!
      if (ab(RW.rein)) sound.plumps();     // Plumps aufs Boot
      if (ab(RW.auf)) sound.welle();
      if (ab(RW.enttarnt)) sound.feuer();  // 🔥
      if (ab(RW.draussen + 2.6)) sound.wal();
      if (ab(RW.pling)) sound.pling();
    }
  } else if (ab(0.8)) sound.trippel();
  if (ab(wann) && c.raus.istWolf) sound.knurren();
  if (ab(wann) && c.raus.rolle === 'ziege') sound.meckern();
  if (c.leer && ab(4.0 + v)) sound.hmm();   // ⏭️
  else if (!c.leer && ab(4.0 + v)) {
    const gut = c.raus.rolle === 'ziege' ? c.raus.istSpieler : c.raus.rolle === 'geier' ? !c.raus.istSpieler : (spieler.rolle !== 'ziege' && c.raus.istWolf !== spielerIstWolf);
    if (gut) sound.fanfare(); else sound.traurig();
  }
  if (c.t > (lang ? RW.ende : 8)) endeCutscene();
}

// ⏭️ Übersprungen: Rauswurf-Animation mit einem "unsichtbaren" Schaf
// ⏭️ Das kurze Überspringen-Video: Die Gegend ist leer, es passiert NICHTS – und keiner fliegt raus
const SKIP_DAUER = 5;
function zeichneSkipVideo(c) {
  const t = c.t, himmel = KARTE.himmel || ['#3b2a6b', '#ff9a62'];
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, himmel[0]); g.addColorStop(1, KARTE.weltall ? himmel[0] : himmel[1]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // Sterne ziehen ganz langsam vorbei
  for (let i = 0; i < 70; i++) {
    const x = ((i * 137.5 + t * (KARTE.weltall ? 25 + (i % 3) * 15 : 4)) % (W + 20)) - 10, y = (i * 71.3) % (KARTE.weltall ? H : 300);
    ctx.globalAlpha = 0.3 + 0.5 * Math.abs(Math.sin(i * 1.7 + t * 1.5));
    ctx.fillStyle = '#ffffff'; ellipse(x, y, 1.2 + (i % 3) * 0.6, 1.2 + (i % 3) * 0.6); ctx.fill();
  }
  ctx.globalAlpha = 1;
  if (KARTE.tiefsee) {   // 🌊 Leerer Meeresgrund: Lichtstrahlen, Fische, Seetang – und KEIN Schaf
    ctx.fillStyle = 'rgba(160,220,255,0.08)';
    for (let i = 0; i < 4; i++) { const x = 120 + i * 230 + Math.sin(t * 0.5 + i) * 20; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 60, 0); ctx.lineTo(x + 160, H); ctx.lineTo(x + 40, H); ctx.fill(); }
    for (let i = 0; i < 5; i++) zeichneFischchen(((i * 230 + t * (30 + i * 8)) % (W + 80)) - 40, 140 + i * 55, 1, FISCH_FARBEN[i], 1.6);
    ctx.fillStyle = '#c2b28a'; ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= W; x += 20) ctx.lineTo(x, 470 - Math.sin(x / 150) * 18); ctx.lineTo(W, H); ctx.fill();
    for (let i = 0; i < 9; i++) zeichneSeetang({ x: 40 + i * 110, y: 490 + (i % 3) * 20, g: 1.4 });
    ctx.fillStyle = 'rgba(220,245,255,0.6)'; for (let i = 0; i < 14; i++) { const p = (t * 0.3 + i * 0.13) % 1; ellipse((i * 71) % W, H - p * H, 3, 3); ctx.fill(); }
  } else if (!KARTE.weltall) {   // Leere Wiese (bzw. Schnee, Sand ...) mit ein paar Hügeln – und KEIN Schaf weit und breit
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    for (let i = 0; i < 3; i++) { const x = ((i * 380 + t * 12) % (W + 300)) - 150; ellipse(x, 120 + i * 50, 90, 22); ctx.fill(); ellipse(x + 50, 110 + i * 50, 60, 18); ctx.fill(); }   // Wolken
    ctx.fillStyle = mischFarbe(KARTE.boden, '#000000', 0.25);
    ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= W; x += 20) ctx.lineTo(x, 430 - Math.sin(x / 160) * 30 - Math.sin(x / 70) * 8); ctx.lineTo(W, H); ctx.fill();
    ctx.fillStyle = KARTE.boden;
    ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= W; x += 20) ctx.lineTo(x, 480 - Math.sin(x / 210 + 1) * 22); ctx.lineTo(W, H); ctx.fill();
    ctx.strokeStyle = mischFarbe(KARTE.boden, '#000000', 0.3); ctx.lineWidth = 2;   // Grashalme wehen im Wind
    for (let i = 0; i < 40; i++) { const x = i * 27 + 10, y = 500 + (i * 37) % 120, w = Math.sin(t * 2 + i) * 4; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + w / 2, y - 8, x + w, y - 15); ctx.stroke(); }
  }
  // Dunkler Rand wie im Kino
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, 40); ctx.fillRect(0, H - 40, W, 40);
  // Text Buchstabe für Buchstabe
  const satz = 'Keiner wurde rausgeworfen.';
  if (t > 0.6) text([...satz].slice(0, Math.floor((t - 0.6) * 22)).join(''), W / 2, H / 2 - 30, 38, '#fff');
  if (t > 2.0) {
    ctx.globalAlpha = Math.min(1, (t - 2.0) * 2);
    text('(Übersprungen ⏭️)', W / 2, H / 2 + 15, 22, '#cfd6e6');
    ctx.globalAlpha = 1;
  }
  if (t > 1) text('Klicken zum Weiterspielen', W - 120, H - 18, 13, 'rgba(255,255,255,0.7)', 'center', false);
  const aus = Math.max(0, 1 - t * 2.5, (t - (SKIP_DAUER - 0.4)) / 0.4);   // Ein- und Ausblenden
  if (aus > 0) { ctx.fillStyle = `rgba(0,0,0,${Math.min(1, aus)})`; ctx.fillRect(0, 0, W, H); }
}
const LEER_FARBE = '#fe01fe';   // (Diese Farbe hat kein echtes Schaf – sie wird einfach nicht gemalt)
function leereCutscene() {
  return { t: 0, leer: true, kurz: true, raus: { name: '', farbe: LEER_FARBE, istWolf: false, rolle: 'leer', istSpieler: false }, herde: schafe.filter(s => s.lebt) };
}
let rwLeerFarben = null;   // Während der leeren Animation: nur diese Farben (die Herde) werden gemalt
const RW_LEER_STUMM = ['HUST! HUST! 🔥', 'HEISS! HEISS! 🔥', 'AUA! HEISS! HEISS! 🔥', 'HILFE! Ich versinke! 😱', 'KLOPF!', 'Lasst mich rein! 😢', 'Määäh?! 😰', 'Määääääh!', '😵', 'Tschüüüss ... 👋', 'blubb ... blubb ...', 'Los, auf die Planke!', 'HAU – RUCK!'];

// Wo ist das verjagte Schaf gerade?
function cutPos(t) {
  if (t < 0.8) return { x: 330 + Math.sin(t * 40) * 2, y: 540, s: 1.5 };   // zittert
  if (t < 2) { const k = (t - 0.8) / 1.2; return { x: 330 + k * 350, y: 540 - k * 60, s: 1.5 - k * 0.3 }; }
  const k = Math.min(1, (t - 2) / 2.5);
  return { x: 680 + k * 220, y: 480 - k * 135, s: 1.2 - k * 1.05 };
}

// Ein Hirtenstab (Haken oben)
function zeichneHirtenstab(x, y, groesse = 1, winkel = 0) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(winkel); ctx.scale(groesse, groesse);
  ctx.strokeStyle = '#8d5a2b'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 30); ctx.lineTo(0, -20);
  ctx.arc(8, -20, 8, Math.PI, 0);
  ctx.lineTo(16, -12);
  ctx.stroke();
  ctx.restore();
}

function zeichneHirtenCutscene() {
  const c = cutscene, t = c.t, w = c.raus, h = c.hirte;
  // Himmel, Hügel, Weg
  const himmel = KARTE.himmel || ['#3b2a6b', '#ff9a62'];
  const g = ctx.createLinearGradient(0, 0, 0, 360);
  g.addColorStop(0, himmel[0]); g.addColorStop(1, himmel[1]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,220,120,0.8)'; ellipse(800, 300, 55, 55); ctx.fill();
  ctx.fillStyle = KARTE.boden;
  ctx.beginPath(); ctx.moveTo(0, 360); ctx.quadraticCurveTo(480, 300, 960, 345); ctx.lineTo(960, 600); ctx.lineTo(0, 600); ctx.fill();
  ctx.fillStyle = KARTE.weg;
  ctx.beginPath(); ctx.moveTo(590, 600); ctx.lineTo(780, 600); ctx.lineTo(905, 342); ctx.lineTo(895, 342); ctx.fill();
  // Zaun mit offenem Tor
  ctx.strokeStyle = '#8d6e4c'; ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(0, 450); ctx.lineTo(610, 455); ctx.moveTo(0, 480); ctx.lineTo(610, 485);
  ctx.moveTo(760, 455); ctx.lineTo(960, 450); ctx.moveTo(760, 485); ctx.lineTo(960, 480);
  ctx.moveTo(610, 455); ctx.lineTo(560, 520); ctx.moveTo(610, 485); ctx.lineTo(560, 550);
  ctx.stroke();
  ctx.fillStyle = '#6e4b2a';
  for (let x = 20; x < 960; x += 90) if (x < 610 || x > 750) ctx.fillRect(x, 435, 9, 60);

  // Der Schäfer läuft hin
  const hx = 250 + Math.min(1, Math.max(0, (t - 0.4) / 0.6)) * 80, hy = 545;
  zeichneSchafKoerper(hx, hy, h.farbe, 1, t * 12, t > 0.4 && t < 1, 1.5);
  ctx.fillStyle = '#6b4226';   // Schäferhut
  ellipse(hx + 31, hy - 26, 20, 5); ctx.fill();
  ctx.fillRect(hx + 21, hy - 42, 20, 16);
  text(h.istSpieler ? 'DU' : h.name, hx, hy - 62, 16, h.istSpieler ? '#ffd166' : '#fff');
  // Hirtenstab schwingen
  let winkel = -0.3;
  if (t > 1 && t < 1.25) winkel = -0.8 + (t - 1) / 0.25 * 2;
  else if (t >= 1.25) winkel = 0.6;
  zeichneHirtenstab(hx + 50, hy - 5, 1.6, winkel);

  // Der Wolf
  const start = { x: 440, y: 545 };
  if (t < 1.25) {
    const zittern = t > 0.5 ? Math.sin(t * 50) * 2 : 0;
    zeichneSchafKoerper(start.x + zittern, start.y, w.farbe, -1, 0, false, 1.5);
    text(w.istSpieler ? 'DU' : w.name, start.x, start.y - 50, 16, w.istSpieler ? '#ffd166' : '#fff');
  } else {
    const k = Math.min(1, (t - 1.25) / 2.3);
    const x = start.x + k * 460, y = start.y - Math.sin(k * Math.PI) * 260 - k * 200;
    ctx.save(); ctx.translate(x, y); ctx.rotate(k * 12); ctx.scale(1.4 - k * 1.25, 1.4 - k * 1.25);
    text('🐺', 0, 0, 56, '#fff', 'center', false);
    ctx.restore();
    if (t < 2.6) {   // Wolle fliegt weg
      const kk = t - 1.25;
      for (let i = 0; i < 10; i++) {
        ctx.fillStyle = w.farbe;
        ellipse(start.x + Math.cos(i * 0.63) * kk * 90, start.y - 20 + Math.sin(i * 0.63) * kk * 40 + kk * kk * 80, 7, 7); ctx.fill();
      }
    }
  }
  if (t > 1.15 && t < 1.9) {
    const pop = Math.min(1.3, (t - 1.15) * 8);
    text('💥', start.x, start.y - 30, 60 * pop, '#fff', 'center', false);
    text('BONK!', start.x + 10, start.y - 95, 38 * pop, '#ffd166');
  }
  if (t > 3.5 && t < 4.5) text('✨', 900, 340, 30 + Math.sin(t * 20) * 6, '#fff', 'center', false);

  // Text
  if (t > 3.8) {
    const zeile1 = w.istSpieler ? 'Der Schäfer hat DICH erwischt! 🐺' : `${w.name} war ein Wolf! 🐺`;
    text([...zeile1].slice(0, Math.floor((t - 3.8) * 25)).join(''), W / 2, 110, 36, '#ff6b6b');
  }
  if (t > 5) {
    ctx.globalAlpha = Math.min(1, (t - 5) * 2);
    text(h.istSpieler ? 'Super gemacht, Schäfer! 🧑‍🌾' : `Schäfer ${h.name} hat ihn rausgeworfen! 🧑‍🌾`, W / 2, 165, 22, '#ffd166');
    ctx.globalAlpha = 1;
  }
  if (t > 1.5) text('Klicken zum Weiterspielen', W - 120, H - 18, 13, 'rgba(255,255,255,0.7)', 'center', false);
}

// ===== 🎬 Fress-Cutscene: Der Wolf erwischt dich auf dumme Art! =====
const FRESS_ARTEN = ['banane', 'niesen', 'kitzeln', 'klavier', 'moebel', 'riesenmaul', 'nacht', 'pistole', 'saeure'];   // 🐍 'saeure' nur beim Schlangenwolf
// 😈 Die BRUTALEN (Wunsch von Tobias) kommen öfter dran als die lustigen
const FRESS_BRUTAL = ['riesenmaul', 'nacht', 'pistole'];   // 🔫 Pistole: Idee von Tobias
const FRESS_BRUTAL_CHANCE = 0.6;
function fressArtWaehlen(w) {
  if (w && w.rolle === 'schlange') return 'saeure';   // 🐍 Der Schlangenwolf spuckt immer Säure!
  return Math.random() < FRESS_BRUTAL_CHANCE ? zufall(FRESS_BRUTAL) : zufall(FRESS_ARTEN.filter(a => !FRESS_BRUTAL.includes(a) && a !== 'saeure'));
}
// 💥 Wann kracht es? Dann wackelt der Bildschirm, es blitzt rot und es KNIRSCHT
const FRESS_AUFPRALL = { niesen: 1.3, kitzeln: 3.0, klavier: 2.3, moebel: 1.65, riesenmaul: 2.4, nacht: 2.4, pistole: 2.5 };
const PISTOLE_UMHAUEN = 1.1;   // 🔫 Da rennt dich der Wolf um
const FRESS_WOLLE = ['klavier', 'moebel', 'riesenmaul', 'nacht', 'pistole'];   // Hier explodiert die Wolle
// Die Rote-Augen-Paare im Dunkeln (Zeit, x, y)
const NACHT_AUGEN = [[0.6, 180, 330], [0.9, 820, 300], [1.2, 330, 440], [1.45, 760, 460], [1.7, 120, 470]];
const fressTon = {
  zischen(d = 1) { rauschen(d, 6000, 3000, 0.22); },   // 🐍 Tsssss!
  ptui() { ton(500, 0, 0.12, 'square', 0.12, 180); rauschen(0.15, 2000, 800, 0.3); },
  platsch() { rauschen(0.35, 900, 200, 0.5); ton(200, 0, 0.2, 'sine', 0.15, 80); },
  klapper() { for (let i = 0; i < 4; i++) ton(900 + i * 120, i * 0.08, 0.05, 'square', 0.1, 600); },
  knurren() { ton(70, 0, 1.1, 'sawtooth', 0.14, 52); ton(95, 0.1, 0.9, 'square', 0.05, 70); },
  krunsch() { rauschen(0.45, 3500, 300, 0.7); ton(130, 0, 0.25, 'square', 0.28, 35); ton(70, 0.04, 0.4, 'sawtooth', 0.25, 25); },
  mampf() { rauschen(0.12, 1800, 500, 0.35); ton(110, 0, 0.1, 'square', 0.1, 70); },
  ruelps() { ton(150, 0, 0.6, 'sawtooth', 0.22, 70); ton(75, 0.05, 0.6, 'square', 0.1, 40); },
  ratsch() { rauschen(0.35, 700, 5000, 0.5); },
  herz() { ton(58, 0, 0.13, 'sine', 0.35); ton(52, 0.17, 0.13, 'sine', 0.25); },
  sprung() { rauschen(0.3, 400, 2500, 0.4); ton(300, 0, 0.3, 'sawtooth', 0.12, 900); },
  peng() { rauschen(0.6, 2500, 120, 1); ton(160, 0, 0.35, 'square', 0.3, 35); ton(60, 0.02, 0.5, 'sine', 0.35, 30); },
  klick() { ton(2200, 0, 0.03, 'square', 0.12); ton(1500, 0.09, 0.04, 'square', 0.12); },
  umhauen() { ton(110, 0, 0.3, 'square', 0.25, 40); rauschen(0.25, 1500, 300, 0.5); },
  puh() { rauschen(0.5, 600, 300, 0.25); },
};
const FRESS_TITEL = {
  banane:  'Auf der Banane ausgerutscht! 🍌',
  niesen:  'Weggeniest! 🤧',
  kitzeln: 'Kaputtgekitzelt! 🪶',
  klavier: 'Plattgemacht! 🎹',
  moebel:  'Von Möbeln zerquetscht! 🛋️',
  riesenmaul: 'Mit Haut und Wolle verschlungen! 🦷',
  nacht:   'Aus dem Dunkeln geschnappt! 👀',
  pistole: 'Umgehauen und abgeknallt! 🔫',
  saeure:  'Von Säure aufgelöst! 🐍🦴',
};

// 🛋️ Möbel-Regen: Was runterfällt, wann und wohin (der Reihe nach von unten nach oben)
const MOEBEL = [
  { e: '🛋️', dx: -10 }, { e: '🛏️', dx: 30 }, { e: '🚽', dx: -45 }, { e: '📺', dx: 40 },
  { e: '🛁', dx: -15 }, { e: '🪑', dx: 35 }, { e: '🚪', dx: -35 }, { e: '🖼️', dx: 15 }, { e: '🧸', dx: 0 },
];
const MOEBEL_START = 1.3, MOEBEL_ABSTAND = 0.22, MOEBEL_FALL = 0.35;

// Ein Wolf im Schafspelz: Schafkörper mit Wolfskopf
function zeichneWolfFigur(x, y, w, richtung, phase, laeuft, groesse) {
  // Buschiger Wolfsschwanz schaut hinten aus dem Schafspelz raus
  ctx.save(); ctx.translate(x - richtung * 26 * groesse, y - 2 * groesse); ctx.rotate(-richtung * (0.5 + Math.sin(zeit * 6) * 0.15)); ctx.scale(richtung * groesse, groesse);
  ctx.fillStyle = '#5b5f6b'; ellipse(-10, 0, 13, 6); ctx.fill(); ctx.fillStyle = '#d9dce3'; ellipse(-20, 0, 5, 4); ctx.fill(); ctx.restore();
  zeichneSchafKoerper(x, y, w.farbe, richtung, phase, laeuft, groesse);
  zeichneWolfsKopf(x + richtung * 22 * groesse, y - 8 * groesse, richtung, 1.15 * groesse);
}

// 💥 Wolle fliegt in alle Richtungen (k = Sekunden seit dem Aufprall)
function fressWollExplosion(cx, cy, k, farbe) {
  if (k > 1.6) return;
  ctx.globalAlpha = Math.max(0, 1 - k / 1.6);
  for (let i = 0; i < 30; i++) {
    const a = i * 2.4, sp = 160 + (i * 37) % 170;
    ctx.fillStyle = i % 3 ? farbe : '#ffffff';
    ellipse(cx + Math.cos(a) * sp * k, cy + Math.sin(a) * sp * k * 0.8 + 280 * k * k, 11 - k * 4, 10 - k * 4); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
// 🦷 Ein RIESIGES Wolfsmaul (zu = 0 offen ... 1 zu)
function zeichneRiesenMaul(cx, cy, b, h, zu) {
  const off = (1 - zu) * h * 0.5;
  if (zu < 0.98) {   // Innen: dunkler Schlund
    ctx.fillStyle = '#2a0008'; ctx.fillRect(cx - b * 0.48, cy - off, b * 0.96, off * 2);
    ctx.fillStyle = '#c2185b'; ellipse(cx, cy + off - 10, b * 0.3, Math.min(off, 30)); ctx.fill();   // Zunge
  }
  const zahn = b / 9;
  for (const seite of [-1, 1]) {
    const y = cy + seite * off;
    ctx.fillStyle = '#3a3440'; ctx.beginPath(); ctx.ellipse(cx, y + seite * h * 0.3, b * 0.58, h * 0.3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d14a6a'; ctx.fillRect(cx - b * 0.5, y + (seite < 0 ? -14 : 0), b, 14);   // Zahnfleisch
    ctx.fillStyle = '#fffbe8';
    for (let i = 0; i < 8; i++) {
      const x = cx - b * 0.44 + (i + 0.5) * b * 0.88 / 8, lang = (i === 1 || i === 6) ? zahn * 1.9 : zahn * 1.1;   // Zwei dicke Reißzähne!
      ctx.beginPath(); ctx.moveTo(x - zahn * 0.42, y); ctx.lineTo(x + zahn * 0.42, y); ctx.lineTo(x, y - seite * lang); ctx.closePath(); ctx.fill();
    }
  }
}
function zeichneRiesenmaulSzene(t, SX, SY) {
  if (t > 1.5 && t < 3.6) {
    let zu;
    if (t < 2.3) zu = 0;                                   // Weit offen ...
    else if (t < 2.4) zu = (t - 2.3) / 0.1;                // ... SCHNAPP!
    else zu = 0.86 + Math.abs(Math.sin((t - 2.4) * 10)) * 0.14;   // Kauen
    const gr = t < 2.3 ? 0.7 + Math.min(1, (t - 1.5) / 0.8) * 0.3 : 1;
    ctx.globalAlpha = Math.min(1, (t - 1.5) * 3) * (t > 3.3 ? Math.max(0, 1 - (t - 3.3) / 0.3) : 1);
    zeichneRiesenMaul(SX, SY - 20, 420 * gr, 380 * gr, zu);
    ctx.globalAlpha = 1;
  }
  if (t > 2.4 && t < 3.0) text('KRRRAUNCH!', SX, SY - 260, 66 * Math.min(1.2, (t - 2.4) * 8), '#ff3030');
  if (t > 2.6 && t < 3.3) text('*mampf* *mampf*', SX + 60, SY - 200, 24, '#fff');
}
// 👀 Die Nacht: Alles dunkel, nur rote Augen ... dann SPRINGT er!
function zeichneNachtSzene(t, SX, SY, w) {
  const dunkel = t < 2.6 ? Math.min(0.93, t * 1.6) : Math.max(0.35, 0.93 - (t - 2.6) * 0.6);
  const licht = ctx.createRadialGradient(SX, SY - 20, 50, SX, SY - 20, 260);
  licht.addColorStop(0, `rgba(0,0,12,${dunkel * 0.25})`); licht.addColorStop(1, `rgba(0,0,12,${dunkel})`);
  ctx.fillStyle = licht; ctx.fillRect(-30, -30, W + 60, H + 60);
  const augenPaar = (x, y, gr, a) => {
    ctx.save(); ctx.globalAlpha = a; ctx.shadowColor = '#ff0000'; ctx.shadowBlur = 18 * gr; ctx.fillStyle = '#ff2a2a';
    ellipse(x - 11 * gr, y, 6 * gr, 3.5 * gr); ctx.fill(); ellipse(x + 11 * gr, y, 6 * gr, 3.5 * gr); ctx.fill();
    ctx.restore();
  };
  if (t < 1.9) for (const [z, x, y] of NACHT_AUGEN) {
    if (t < z) continue;
    const blinzeln = Math.sin((t - z) * 9) > 0.92 ? 0.1 : 1;
    augenPaar(x, y, 1, Math.min(1, (t - z) * 4) * blinzeln);
  }
  if (t > 0.8 && t < 1.9) text('W-wer ist da? 😰', SX + 40, SY - 120, 22, '#fff');
  if (t >= 1.9 && t < 2.2) {   // Die Augen rasen heran!
    const k = (t - 1.9) / 0.3;
    augenPaar(120 + k * (SX - 160), 470 - k * 60, 1 + k * 4, 1);
  }
  if (t >= 2.2 && t < 2.45) {   // SPRUNG! Ein schwarzer Schatten mit roten Augen
    const k = (t - 2.2) / 0.25;
    const x = SX - 380 + k * 380, y = SY - 30 - Math.sin(k * Math.PI) * 160;
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.4 + k * 0.5);
    zeichneSchafKoerper(0, 0, '#0d0b12', 1, 0, false, GR_NACHT);
    ctx.restore();
    augenPaar(x + 36, y - 22, 0.8, 1);
  }
  if (t >= 2.4 && t < 3.1) text('HAPS!!!', SX, SY - 200, 90 * Math.min(1.2, (t - 2.4) * 8), '#ff3030');
}
const GR_NACHT = 2;

// ===== 🔫 Pistole (Idee von Tobias): Der Wolf rennt dich um – und dann: PENG! =====
function pistoleWolfX(t, SX) {
  if (t < 0.5) return 130 + t / 0.5 * 60;                                     // schleicht ...
  if (t < PISTOLE_UMHAUEN) return 190 + (t - 0.5) / (PISTOLE_UMHAUEN - 0.5) * (SX - 110 - 190);   // ... und RENNT los!
  return SX - 110 - Math.min(1, (t - PISTOLE_UMHAUEN) / 0.3) * 20;            // prallt ein bisschen zurück
}
function zeichnePistoleSchaf(t, SX, SY, farbe) {
  const GR = 1.6;
  if (t < PISTOLE_UMHAUEN) {
    zeichneSchafKoerper(SX, SY, farbe, -1, 0, false, GR, false, spieler.outfit);
    if (t > 0.55) text('❗', SX - 20, SY - 80, 34, '#fff', 'center', false);
    return;
  }
  // Umgehauen! Du fliegst ein Stück und landest auf dem Rücken
  const k = Math.min(1, (t - PISTOLE_UMHAUEN) / 0.35);
  const x = SX + k * 60, y = SY + 10 - Math.sin(k * Math.PI) * 70;
  ctx.save(); ctx.translate(x, y); ctx.rotate(k * Math.PI);
  const zappeln = t < 2.5 ? Math.sin(t * 30) * 0.6 : 0;   // Zappelt noch ...
  zeichneSchafKoerper(0, 0, farbe, -1, t * 20 * (t < 2.5 ? 1 : 0), t < 2.5, GR, false, spieler.outfit);
  ctx.restore();
  if (k >= 1 && t < 2.5) {   // 💫 Sterne drehen sich über dir
    for (let i = 0; i < 3; i++) {
      const a = t * 5 + i * 2.1;
      text('⭐', x + Math.cos(a) * 40, y - 45 + Math.sin(a) * 10, 18, '#fff', 'center', false);
    }
    if (zappeln > 0.3) text('Uff!', x + 50, y - 70, 20, '#fff');
  }
  if (t >= 2.5) text('😵', x - 35, y - 5, 30, '#fff', 'center', false);   // X-Augen
  if (t >= PISTOLE_UMHAUEN && t < PISTOLE_UMHAUEN + 0.5) text('BUMM!', SX - 40, SY - 140, 52 * Math.min(1.2, (t - PISTOLE_UMHAUEN) * 8), '#ffd166');
}
// Comic-Pistole (zeigt nach rechts, Griff unten)
function zeichnePistole(x, y, winkel) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(winkel);
  ctx.fillStyle = '#2b2b33'; rundesRechteck(-6, -9, 46, 13, 3); ctx.fill();          // Lauf
  ctx.fillStyle = '#44444f'; ctx.fillRect(-6, -9, 46, 4);                              // Glanz
  ctx.fillStyle = '#5a3a22'; ctx.beginPath(); ctx.moveTo(-4, 2); ctx.lineTo(10, 2); ctx.lineTo(6, 22); ctx.lineTo(-8, 22); ctx.closePath(); ctx.fill();   // Griff
  ctx.strokeStyle = '#2b2b33'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(17, 6, 6, 0, Math.PI); ctx.stroke();   // Abzug-Bügel
  ctx.fillStyle = '#111'; ctx.fillRect(38, -6, 3, 6);                                  // Mündung
  ctx.restore();
}
function zeichnePistoleSzene(t, wx, wy, SX, SY) {
  if (t < 1.4) return;
  // Pistole raus ... zielen ... PENG!
  const hoch = Math.min(1, (t - 1.4) / 0.4);
  const rueckstoss = t > 2.5 && t < 2.8 ? Math.sin((t - 2.5) / 0.3 * Math.PI) * 0.6 : 0;
  const px = wx + 48, py = wy - 10 - hoch * 12;
  const winkel = (1 - hoch) * 1.2 + 0.25 - rueckstoss;
  zeichnePistole(px, py, winkel);
  const mx = px + Math.cos(winkel) * 42, my = py + Math.sin(winkel) * 42;   // Mündung
  if (t > 1.5 && t < 2.5) text('Hehe ... 😈', wx, wy - 110, 22, '#fff');
  if (t > 1.9 && t < 2.3) text('*klick*', px + 30, py - 30, 18, '#c9c3ff', 'center', false);
  if (t >= 2.5 && t < 2.65) {   // Mündungsfeuer!
    const g = 1 + (t - 2.5) * 6;
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    for (let i = 0; i < 16; i++) { const a = winkel + i * Math.PI / 8, r = (i % 2 ? 12 : 34) * g; ctx.lineTo(mx + Math.cos(a) * r, my + Math.sin(a) * r); }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff'; ellipse(mx, my, 9 * g, 9 * g); ctx.fill();
  }
  if (t >= 2.5 && t < 3.2) text('PENG!!!', (mx + SX) / 2 + 40, SY - 190, 80 * Math.min(1.2, (t - 2.5) * 8), '#ff3030');
  if (t >= 2.6 && t < 4.6) {   // Rauch aus dem Lauf (ab 3.0 pustet er ihn weg)
    for (let i = 0; i < 6; i++) {
      const k = ((t - 2.6) * 0.8 + i * 0.17) % 1;
      const weg = t > 3.0 ? (t - 3.0) * 40 : 0;
      ctx.globalAlpha = (1 - k) * 0.6 * Math.max(0, 1 - (t - 3.8));
      ctx.fillStyle = '#bbbbbb'; ellipse(mx + Math.sin(k * 6 + i) * 6 + weg * k, my - k * 60, 6 + k * 10, 6 + k * 10); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  if (t > 3.0 && t < 3.6) text('*puh*', mx + 20, my - 40, 18, '#fff', 'center', false);
}

// 🟥 Fress-Hintergrund (Wunsch von Tobias, wie bei Among Us): Alles schwarz, in der Mitte ein roter Streifen.
// Der Streifen geht am Anfang von der Mitte aus auf. Danach wird nur noch IM Streifen gezeichnet (clip).
const FRESS_BAND = { oben: 150, unten: 562 };
function zeichneFressBand(t) {
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const mitte = (FRESS_BAND.oben + FRESS_BAND.unten) / 2, halb = (FRESS_BAND.unten - FRESS_BAND.oben) / 2;
  const auf = Math.min(1, t / 0.25), k = 1 - Math.pow(1 - auf, 3);   // Schnell auf, dann sanft
  const o = mitte - halb * k, u = mitte + halb * k;
  // Roter Verlauf (oben und unten dunkler)
  const g = ctx.createLinearGradient(0, o, 0, u);
  g.addColorStop(0, '#3d0508'); g.addColorStop(0.35, '#a3161c'); g.addColorStop(0.65, '#a3161c'); g.addColorStop(1, '#3d0508');
  ctx.fillStyle = g; ctx.fillRect(0, o, W, u - o);
  ctx.save();
  ctx.beginPath(); ctx.rect(0, o, W, u - o); ctx.clip();
  // Schräge helle Streifen, die langsam nach links ziehen
  ctx.fillStyle = 'rgba(255,90,70,0.13)';
  const verschub = (t * 60) % 120;
  for (let x = -200 - verschub; x < W + 200; x += 120) {
    ctx.beginPath(); ctx.moveTo(x, u); ctx.lineTo(x + 50, u); ctx.lineTo(x + 50 + 160, o); ctx.lineTo(x + 160, o); ctx.closePath(); ctx.fill();
  }
  // Boden: ein dunkler Streifen zum Draufstehen
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(0, 528, W, 40);
  ctx.fillStyle = 'rgba(255,120,100,0.25)'; ctx.fillRect(0, 528, W, 2);
  // Ränder vom Streifen
  ctx.fillStyle = '#ff4d4d'; ctx.fillRect(0, o, W, 3); ctx.fillRect(0, u - 3, W, 3);
  // (Clip bleibt an – wird am Ende von zeichneFressCutscene wieder aufgehoben)
}

// ----- 🐍 Säure (Schlangenwolf, so ähnlich wie die Viper bei Among Us): Spucken → Zischen → Auflösen in 3 Stufen → nur noch ein Knochen -----
const SAEURE = { spuck: 1.3, treffer: 1.7, stufe2: 2.3, knochen: 2.9 };
function zeichneKnochen(x, y, gr = 1, dreh = 0) {   // 🦴
  ctx.save(); ctx.translate(x, y); ctx.rotate(dreh); ctx.scale(gr, gr);
  ctx.fillStyle = '#f3ecd8'; ctx.strokeStyle = '#b9ad8f'; ctx.lineWidth = 2;
  rundesRechteck(-22, -5, 44, 10, 5); ctx.fill(); ctx.stroke();
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) { ellipse(sx * 24, sy * 6, 8, 8); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = '#f3ecd8'; ctx.fillRect(-20, -4, 40, 8);
  ctx.restore();
}
function saeurePfuetze(x, y, b, seit) {   // Grüne, blubbernde Pfütze
  ctx.fillStyle = 'rgba(80,220,90,0.8)'; ellipse(x, y, b, b * 0.28); ctx.fill();
  ctx.fillStyle = 'rgba(190,255,150,0.7)'; ellipse(x - b * 0.2, y - 2, b * 0.45, b * 0.1); ctx.fill();
  for (let i = 0; i < 6; i++) {   // Blubb-Blasen und Dampf
    const p = (seit * 1.2 + i / 6) % 1;
    ctx.fillStyle = `rgba(160,255,140,${0.9 * (1 - p)})`; ellipse(x - b * 0.7 + i * b * 0.28, y - p * 70, 4 + p * 6, 4 + p * 6); ctx.fill();
  }
}
function zeichneSaeureSchaf(t, SX, SY, farbe, GR) {   // gibt true zurück, wenn das Schaf weg ist
  if (t < SAEURE.treffer) {
    const zittern = t > SAEURE.spuck ? Math.sin(t * 50) * 2 : 0;
    zeichneSchafKoerper(SX + zittern, SY, farbe, -1, 0, false, GR, false, spieler.outfit);
    if (t > 1.0) text('😨', SX + 40, SY - 85, 30, '#fff', 'center', false);
    return false;
  }
  const s = t - SAEURE.treffer;
  const gruen = farbe.length === 7 ? mischFarbe(farbe, '#7bd389', begrenzt(s / 0.5, 0, 0.8)) : '#7bd389';
  saeurePfuetze(SX, SY + 18, 50 + Math.min(1, s / 1.2) * 60, s);
  if (t < SAEURE.stufe2) {   // Stufe 1: ein bisschen aufgelöst – grüne Tropfen
    zeichneSchafKoerper(SX + Math.sin(t * 40) * 3, SY, gruen, -1, 0, false, GR);
    ctx.fillStyle = '#4ade80';
    for (let i = 0; i < 6; i++) { const p = (s * 2 + i / 6) % 1; ellipse(SX - 40 + i * 16, SY - 20 + p * 40, 4, 6); ctx.fill(); }
    text('ZISCH!', SX + 20, SY - 110, 34, '#9be89b');
  } else if (t < SAEURE.knochen) {   // Stufe 2: ganz viel aufgelöst – das Schaf schmilzt zusammen
    const k = (t - SAEURE.stufe2) / (SAEURE.knochen - SAEURE.stufe2);
    ctx.save(); ctx.translate(SX, SY + 18); ctx.scale(1 + k * 0.4, 1 - k * 0.7); ctx.translate(-SX, -(SY + 18));
    zeichneSchafKoerper(SX, SY, gruen, -1, 0, false, GR * (1 - k * 0.3));
    ctx.restore();
    ctx.fillStyle = 'rgba(40,120,50,0.8)'; for (let i = 0; i < 5; i++) { ellipse(SX - 30 + i * 15, SY - 5 + (i % 2) * 10, 5 + k * 4, 4 + k * 3); ctx.fill(); }   // Löcher
    text('Tssssss ...', SX + 30, SY - 100, 26, '#9be89b');
  } else {   // Stufe 3: Nur noch ein Knochen ... dann ist alles weg
    const k = t - SAEURE.knochen;
    ctx.globalAlpha = Math.max(0, 1 - Math.max(0, k - 1.8) / 0.8);
    zeichneKnochen(SX, SY + 10 - Math.min(1, k * 4) * 6, 1.6, 0.25);
    ctx.globalAlpha = 1;
    if (k < 1.2) text('🦴 *klapper*', SX + 50, SY - 70, 22, '#f3ecd8');
    return true;
  }
  return false;
}
function zeichneSaeureSpucke(t, wx, wy, SX, SY) {   // Der Schlangenwolf zischt ... und spuckt!
  const mx = wx + 40, my = wy - 25;   // Maul
  if (t > 0.9 && t < SAEURE.treffer) {   // Gift-Zunge und grünes Glühen
    const g = ctx.createRadialGradient(mx, my, 2, mx, my, 40);
    g.addColorStop(0, 'rgba(120,255,120,0.8)'); g.addColorStop(1, 'rgba(120,255,120,0)');
    ctx.fillStyle = g; ellipse(mx, my, 40, 40); ctx.fill();
    ctx.strokeStyle = '#ff4d6d'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    const zunge = 18 + Math.sin(t * 40) * 8;
    ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(mx + zunge, my); ctx.lineTo(mx + zunge + 6, my - 5); ctx.moveTo(mx + zunge, my); ctx.lineTo(mx + zunge + 6, my + 5); ctx.stroke();
    if (t < SAEURE.spuck) text('Tssssss ... 🐍', wx, wy - 110, 24, '#9be89b');
  }
  if (t > SAEURE.spuck && t < SAEURE.treffer) {   // Die Säure fliegt im Bogen
    const k = (t - SAEURE.spuck) / (SAEURE.treffer - SAEURE.spuck);
    const x = mx + (SX - mx) * k, y = my + (SY - 20 - my) * k - Math.sin(k * Math.PI) * 80;
    ctx.fillStyle = '#4ade80'; ellipse(x, y, 14, 11); ctx.fill();
    ctx.fillStyle = '#c8ffb0'; ellipse(x - 4, y - 3, 5, 4); ctx.fill();
    for (let i = 1; i < 5; i++) { ctx.fillStyle = `rgba(74,222,128,${0.6 - i * 0.12})`; ellipse(x - (SX - mx) * 0.05 * i, y + i * 3, 9 - i, 7 - i); ctx.fill(); }
    text('PTUI!', mx + 20, my - 50, 30, '#9be89b');
  }
  if (t > SAEURE.treffer && t < SAEURE.treffer + 0.5) {   // SPLATSCH!
    const k = (t - SAEURE.treffer) / 0.5;
    ctx.fillStyle = `rgba(74,222,128,${1 - k})`;
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; ellipse(SX + Math.cos(a) * k * 90, SY - 20 + Math.sin(a) * k * 60, 8, 8); ctx.fill(); }
    text('SPLATSCH!', SX, SY - 150, 40, '#4ade80');
  }
}

function zeichneFressCutscene() {
  const c = cutscene, t = c.t, w = c.wolf, v = c.variante;
  zeichneFressBand(t);   // 🟥 Fester Hintergrund wie bei Among Us – alles passiert im roten Streifen

  const SX = 580, SY = 500, GR = 1.6;   // Wo du stehst und wie groß
  const farbe = spieler.farbe;
  // 💥 Beim Aufprall wackelt alles!
  const seitAufprall = FRESS_AUFPRALL[v] !== undefined ? t - FRESS_AUFPRALL[v] : -1;
  let wackeln = seitAufprall >= 0 && seitAufprall < 0.7 ? (1 - seitAufprall / 0.7) * 20 : 0;
  if (v === 'pistole' && t >= PISTOLE_UMHAUEN && t < PISTOLE_UMHAUEN + 0.4) wackeln = (1 - (t - PISTOLE_UMHAUEN) / 0.4) * 12;   // BUMM!
  ctx.save();
  if (wackeln) ctx.translate(Math.sin(t * 93) * wackeln, Math.cos(t * 71) * wackeln);
  if (v === 'riesenmaul' && t > 1.3) {   // Der Himmel wird blutrot ... äh, dunkelrot
    ctx.fillStyle = `rgba(40,0,10,${Math.min(0.6, (t - 1.3) * 0.9)})`; ctx.fillRect(-30, -30, W + 60, H + 60);
  }

  // Der Wolf schleicht heran
  const wx = v === 'pistole' ? pistoleWolfX(t, SX) : 130 + Math.min(1, t / 0.9) * (v === 'kitzeln' ? 330 : 250), wy = SY;
  const wolfLaeuft = v === 'pistole' ? t < PISTOLE_UMHAUEN : t < 0.9;

  // ----- Du (das Schaf) -----
  let schafWeg = false;   // Ist das Schaf schon weg?
  if (v === 'banane') {
    // Banane fliegt vor deine Füße
    const bk = begrenzt((t - 0.9) / 0.5, 0, 1);
    const bx = wx + 40 + bk * (SX - 70 - wx - 40), by = SY + 15 - Math.sin(bk * Math.PI) * 120;
    if (t > 0.9 && t < 2.1) text('🍌', bx, by, 34, '#fff', 'center', false);
    if (t >= 2.1) text('🍌', SX - 70, SY + 15, 34, '#fff', 'center', false);
    if (t < 2.0) {
      const k = begrenzt((t - 1.4) / 0.6, 0, 1);   // Du läufst los ... genau auf die Banane!
      zeichneSchafKoerper(SX - k * 70, SY, farbe, -1, t * 12, k > 0 && k < 1, GR);
    } else if (t < 3.5) {
      const k = (t - 2.0) / 1.5;   // WUIII! Hoch in den Himmel
      ctx.save();
      ctx.translate(SX - 70 + k * 150, SY - k * 560 + Math.sin(k * Math.PI) * -60);
      ctx.rotate(k * 14);
      zeichneSchafKoerper(0, 0, farbe, -1, 0, false, GR * (1 - k * 0.7));
      ctx.restore();
      if (t < 2.8) text('WUIIIIII!', SX, SY - 140, 34, '#ffd166');
    } else {
      schafWeg = true;
      const blink = 1 + Math.sin(t * 20) * 0.3;
      if (t < 4.5) text('✨', SX + 80, 40, 40 * blink, '#fff', 'center', false);
    }
  } else if (v === 'niesen') {
    if (t < 1.3) {
      zeichneSchafKoerper(SX, SY, farbe, -1, 0, false, GR);
    } else {
      const k = Math.min(1, (t - 1.3) / 1.2);   // Weggepustet!
      ctx.save();
      ctx.translate(SX + k * 600, SY - Math.sin(k * Math.PI) * 180);
      ctx.rotate(k * 10);
      zeichneSchafKoerper(0, 0, farbe, -1, 0, false, GR);
      ctx.restore();
      schafWeg = k >= 1;
      // Wind-Striche
      if (t < 2.4) {
        ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
        for (let i = 0; i < 6; i++) {
          const lx = wx + 80 + ((t * 900 + i * 90) % 500), ly = SY - 80 + i * 25;
          ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + 60, ly); ctx.stroke();
        }
      }
      // Wollflocken fliegen
      for (let i = 0; i < 12; i++) {
        const kk = t - 1.3;
        if (kk > 2.5) break;
        ctx.fillStyle = farbe;
        ellipse(SX + kk * (200 + i * 40), SY - 30 + Math.sin(i * 1.7) * 60 + kk * kk * 30, 8, 8); ctx.fill();
      }
    }
  } else if (v === 'kitzeln') {
    if (t < 3.0) {
      const k = begrenzt((t - 1.0) / 2.0, 0, 1);   // Du wirst vor Lachen immer dicker!
      const wackeln = t > 1.0 ? Math.sin(t * 40) * 4 * (0.5 + k) : 0;
      zeichneSchafKoerper(SX + wackeln, SY - k * 20, farbe, -1, 0, false, GR * (1 + k * 0.7));
      if (t > 1.0 && t < 1.8) text('Hihi!', SX + 60, SY - 110, 24, '#fff');
      if (t > 1.6 && t < 2.4) text('HAHAHA!', SX - 20, SY - 150, 30, '#fff');
      if (t > 2.2) text('HÖR AUF! 😂', SX + 30, SY - 190, 34, '#ffd166');
    } else {
      schafWeg = true;
      const kk = t - 3.0;   // POFF!
      if (kk < 1.5) {
        for (let i = 0; i < 18; i++) {
          const a = i / 18 * Math.PI * 2;
          ctx.fillStyle = farbe;
          ellipse(SX + Math.cos(a) * kk * 260, SY - 30 + Math.sin(a) * kk * 200 + kk * kk * 120, 10, 10); ctx.fill();
        }
      }
      if (kk < 0.8) text('POFF!', SX, SY - 60, 70 * Math.min(1.2, kk * 8), '#ff6b6b');
    }
  } else if (v === 'klavier') {
    if (t < 2.3) {
      zeichneSchafKoerper(SX, SY, farbe, -1, 0, false, GR);
      if (t > 1.0) text('❓', SX - 20, SY - 80, 34, '#fff', 'center', false);
      // Schatten wird größer
      if (t > 1.5) {
        const k = (t - 1.5) / 0.8;
        ctx.fillStyle = `rgba(0,0,0,${0.15 + k * 0.25})`;
        ellipse(SX, SY + 30, 30 + k * 60, 8 + k * 10); ctx.fill();
        text('🎹', SX, -60 + k * (SY - 10 + 60), 120, '#fff', 'center', false);
      }
    } else {
      // Plattgedrückt unter dem Klavier
      ctx.save();
      ctx.translate(SX, SY + 25); ctx.scale(1.4, 0.25);
      zeichneSchafKoerper(0, 0, farbe, -1, 0, false, GR);
      ctx.restore();
      const huepf = t < 2.6 ? Math.sin((t - 2.3) / 0.3 * Math.PI) * 20 : 0;
      text('🎹', SX, SY - 35 - huepf, 120, '#fff', 'center', false);
      if (t < 3.1) text('KRAWUMM!', SX, SY - 170, 60 * Math.min(1.2, (t - 2.3) * 8), '#ff6b6b');
      if (t > 3.0) text('😵', SX + 95, SY + 15, 26, '#fff', 'center', false);
    }
  } else if (v === 'moebel') {
    const erstesLanden = MOEBEL_START + MOEBEL_FALL;
    if (t < erstesLanden) {
      zeichneSchafKoerper(SX, SY, farbe, -1, 0, false, GR);
      if (t > 1.1) text('😨', SX - 30, SY - 75, 30, '#fff', 'center', false);
    } else {
      // Plattgedrückt unter dem Möbel-Berg
      ctx.save();
      ctx.translate(SX, SY + 25); ctx.scale(1.4, 0.25);
      zeichneSchafKoerper(0, 0, farbe, -1, 0, false, GR);
      ctx.restore();
    }
    // Die Möbel fallen eins nach dem anderen
    MOEBEL.forEach((m, i) => {
      const start = MOEBEL_START + i * MOEBEL_ABSTAND;
      if (t < start) return;
      const k = Math.min(1, (t - start) / MOEBEL_FALL);
      const zielY = SY - 5 - i * 40;          // Der Stapel wird immer höher
      const y = -60 + k * k * (zielY + 60);   // fällt immer schneller
      const huepf = k >= 1 ? Math.max(0, Math.sin((t - start - MOEBEL_FALL) * 20)) * 6 * Math.max(0, 1 - (t - start - MOEBEL_FALL) * 4) : 0;
      ctx.save();
      ctx.translate(SX + m.dx, y - huepf);
      ctx.rotate((i % 2 ? 1 : -1) * 0.15 * (1 - k * 0.5));
      text(m.e, 0, 0, 72, '#fff', 'center', false);
      ctx.restore();
    });
    const letztes = MOEBEL_START + (MOEBEL.length - 1) * MOEBEL_ABSTAND + MOEBEL_FALL;
    if (t > erstesLanden && t < letztes + 0.4) {
      const n = Math.floor((t - MOEBEL_START) / MOEBEL_ABSTAND);
      text(['RUMMS!', 'BAMM!', 'KRACH!', 'PLONK!', 'BOING!'][n % 5], SX + 170, 250 + (n % 3) * 50, 36, '#ff6b6b');
    }
  }

  if (v === 'riesenmaul') {
    if (t < 2.4) {
      const zittern = t > 1.5 ? Math.sin(t * 60) * 3 : 0;
      zeichneSchafKoerper(SX + zittern, SY, farbe, -1, 0, false, GR, false, spieler.outfit);
      if (t > 1.4) text('😱', SX - 30, SY - 80, 34, '#fff', 'center', false);
      if (t > 1.8) text('NEEEIN!', SX + 50, SY - 125, 28, '#fff');
    } else schafWeg = true;
  } else if (v === 'pistole') {
    zeichnePistoleSchaf(t, SX, SY, farbe);
  } else if (v === 'saeure') {
    schafWeg = zeichneSaeureSchaf(t, SX, SY, farbe, GR);
  } else if (v === 'nacht') {
    if (t < 2.4) {
      const zittern = t > 1.0 ? Math.sin(t * 50) * (1 + (t - 1) * 2) : 0;
      zeichneSchafKoerper(SX + zittern, SY, farbe, -1, 0, false, GR, false, spieler.outfit);
    } else schafWeg = true;
  }
  if (FRESS_WOLLE.includes(v) && seitAufprall >= 0) fressWollExplosion(SX, SY - 15, seitAufprall, farbe);

  // ----- Der Wolf -----
  if (v === 'nacht') {
    if (t > 2.4) {   // Da steht er – und schmatzt
      zeichneWolfFigur(SX - 60, SY, w, 1, 0, false, GR);
      text(`${w.name} 🐺`, SX - 60, SY - 75, 18, '#ff6b6b');
      if (t > 2.8 && t < 3.5) text('*schmatz* *schmatz*', SX - 40, SY - 110, 22, '#fff');
    }
  } else if (v === 'riesenmaul' && t > 0.95) {
    // RATSCH! Der Schafspelz fliegt weg – darunter: der echte Wolf mit roten Augen
    zeichneSchafKoerper(wx, wy, '#4b4453', 1, 0, false, GR * 1.25);
    text('🐺', wx + 22 * GR * 1.25, wy - 11 * GR * 1.25, 34 * GR, '#fff', 'center', false);
    ctx.save(); ctx.shadowColor = '#ff0000'; ctx.shadowBlur = 15; ctx.fillStyle = '#ff2a2a';
    ellipse(wx + 36 * GR, wy - 20 * GR, 4, 3); ctx.fill(); ctx.restore();
    if (t < 1.7) {
      const k = (t - 0.95) / 0.75;
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i - 4.5) * 0.35;
        ctx.globalAlpha = 1 - k;
        ctx.fillStyle = w.farbe; ellipse(wx + Math.cos(a) * k * 220, wy - 20 + Math.sin(a) * k * 160 + k * k * 200, 12, 10); ctx.fill();
      }
      ctx.globalAlpha = 1;
      text('RATSCH!', wx, wy - 150, 40 * Math.min(1.2, (t - 0.95) * 8), '#ffd166');
    }
    text(`${w.name} 🐺`, wx, wy - 90, 18, '#ff6b6b');
    if (t > 1.3 && t < 2.3) text('GRRRRRR ...', wx + 10, wy - 120, 26, '#ff6b6b');
  } else if (v === 'niesen' && t > 0.9 && t < 1.3) {
    // Ha ... haaa ... (lehnt sich zurück)
    ctx.save(); ctx.translate(wx, wy); ctx.rotate(-(t - 0.9) * 0.8);
    zeichneWolfFigur(0, 0, w, 1, 0, false, GR);
    ctx.restore();
  } else {
    zeichneWolfFigur(wx, wy, w, 1, t * 12, wolfLaeuft, GR);
  }
  if (v !== 'nacht' && v !== 'riesenmaul') text(`${w.name} 🐺`, wx, wy - 75, 18, '#ff6b6b');
  if (v === 'riesenmaul') zeichneRiesenmaulSzene(t, SX, SY);
  if (v === 'pistole') zeichnePistoleSzene(t, wx, wy, SX, SY);
  if (v === 'nacht') zeichneNachtSzene(t, SX, SY, w);
  if (v === 'saeure') zeichneSaeureSpucke(t, wx, wy, SX, SY);
  // Was der Wolf sagt oder macht
  if (v === 'banane' && t > 0.5 && t < 1.5) text('Hehe ... 😏', wx, wy - 105, 22, '#fff');
  if (v === 'niesen') {
    if (t > 0.6 && t < 1.0) text('Ha ...', wx + 20, wy - 110, 22, '#fff');
    if (t > 0.9 && t < 1.3) text('Haaa ...', wx + 30, wy - 125, 28, '#fff');
    if (t > 1.3 && t < 2.3) text('HATSCHI!!!', wx + 120, wy - 140, 50 * Math.min(1.2, (t - 1.3) * 8), '#ffd166');
  }
  if (v === 'kitzeln' && t > 0.9 && t < 3.0) {   // Feder kitzelt
    const fx = wx + 75 + Math.sin(t * 25) * 15, fy = wy - 20 + Math.cos(t * 30) * 12;
    ctx.save(); ctx.translate(fx, fy); ctx.rotate(Math.sin(t * 25) * 0.6);
    text('🪶', 0, 0, 44, '#fff', 'center', false);
    ctx.restore();
    text('Kille kille! 😈', wx, wy - 105, 20, '#fff');
  }
  if (v === 'klavier' && t > 0.6 && t < 2.0) text('Guck mal, da oben! ☝️', wx + 20, wy - 110, 22, '#fff');
  if (v === 'moebel') {
    if (t > 0.4 && t < 1.0) text('Pass mal auf ... 😏', wx, wy - 110, 22, '#fff');
    if (t > 1.0 && t < 1.8) {   // *SCHNIPP!* mit Funkeln an der Pfote
      const pop = Math.min(1.2, (t - 1.0) * 8);
      text('✨', wx + 55, wy - 45, 40 * pop, '#fff', 'center', false);
      text('*SCHNIPP!*', wx + 20, wy - 115, 34 * pop, '#ffd166');
    }
  }
  if (t > 3.5 && v === 'riesenmaul') text('BUÄRKS! 🤢 Lecker!', wx + 20, wy - 125, 26, '#9be89b');
  else if (t > 3.5 && v === 'nacht') text('Lecker ... 😈', SX - 60, SY - 110, 24, '#fff');
  else if (t > 3.5 && v === 'pistole') text('Erledigt. 😎', wx, wy - 105, 24, '#fff');
  else if (t > 3.5 && v === 'saeure') text('Keine Spuren ... 🐍', wx, wy - 105, 24, '#9be89b');
  else if (t > 3.5) text(v === 'klavier' ? 'Ups! 🤭' : 'Hihi! 😋', wx, wy - 105, 24, '#fff');

  // ----- Du wirst ein Geist und schwebst nach oben -----
  if (t > 3.5) {
    const k = t - 3.5;
    const gx = (v === 'niesen' ? 700 : SX) + Math.sin(k * 3) * 15, gy = SY - 20 - k * 45;
    ctx.globalAlpha = Math.min(0.55, k);
    zeichneSchafKoerper(gx, gy, '#e8ecff', -1, 0, false, GR, true);
    ctx.globalAlpha = Math.min(1, k * 2);
    text('👻', gx, gy - 60, 34, '#fff', 'center', false);
    if (k > 0.3 && k < 2.5) text('Huuuuu!', gx + 80, gy - 40, 22, '#e0e0ff');
    ctx.globalAlpha = 1;
  }

  ctx.restore();   // (Wackeln vorbei)
  ctx.restore();   // (Streifen-Rand vorbei)
  if (seitAufprall >= 0 && seitAufprall < 0.4) {   // 🔴 Roter Blitz!
    ctx.fillStyle = `rgba(255,0,0,${0.55 * (1 - seitAufprall / 0.4)})`; ctx.fillRect(0, 0, W, H);
  }
  // Text oben
  if (t > 3.8) {
    const zeile = FRESS_TITEL[v];
    text([...zeile].slice(0, Math.floor((t - 3.8) * 25)).join(''), W / 2, 70, 38, '#ff6b6b');
  }
  if (t > 5) {
    ctx.globalAlpha = Math.min(1, (t - 5) * 2);
    text('Jetzt bist du ein Geist! 👻', W / 2, 120, 24, '#ffd166');
    ctx.globalAlpha = 1;
  }
  if (t > 1.5) text('Klicken zum Weiterspielen', W - 120, H - 18, 13, 'rgba(255,255,255,0.7)', 'center', false);
}

function zeichneCutscene() {
  if (cutscene.art === 'gefressen') { zeichneFressCutscene(); return; }
  if (cutscene.art === 'hirte') { zeichneHirtenCutscene(); return; }
  const c = cutscene, t = c.t, r = c.raus;
  if (c.kurz) { zeichneSkipVideo(c); return; }   // ⏭️
  if (langerRauswurf()) {   // 🎬 Jede Karte hat ihre eigene Animation!
    if (c.leer) rwLeerFarben = new Set(c.herde.map(s => s.farbe));   // ⏭️ Keiner fliegt
    try { RAUSWURF_BILDER[KARTE.rauswurf](c); } finally { rwLeerFarben = null; }
    zeichneRauswurfText(c); return;
  }
  const himmel = KARTE.himmel || ['#3b2a6b', '#ff9a62'];
  const g = ctx.createLinearGradient(0, 0, 0, 360);
  g.addColorStop(0, himmel[0]); g.addColorStop(1, himmel[1]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,220,120,0.8)'; ellipse(800, 300, 55, 55); ctx.fill();

  // Hügel und Weg in die Ferne
  ctx.fillStyle = KARTE.boden;
  ctx.beginPath(); ctx.moveTo(0, 360); ctx.quadraticCurveTo(480, 300, 960, 345); ctx.lineTo(960, 600); ctx.lineTo(0, 600); ctx.fill();
  ctx.fillStyle = KARTE.weg;
  ctx.beginPath(); ctx.moveTo(590, 600); ctx.lineTo(780, 600); ctx.lineTo(905, 342); ctx.lineTo(895, 342); ctx.fill();

  const p = cutPos(t);
  const zeichneVerjagtes = () => {
    if ((r.istWolf || r.rolle === 'ziege') && t > 2) {
      ctx.save(); ctx.translate(p.x, p.y); ctx.scale(-p.s, p.s);   // schaut nach rechts
      text(r.istWolf ? '🐺' : '🐐', 0, -5, 60, '#fff', 'center', false);
      ctx.restore();
    } else {
      zeichneSchafKoerper(p.x, p.y, r.farbe, 1, t * 14, t > 0.8, p.s);
    }
    if (t < 2) text(r.name, p.x, p.y - 50 * p.s, 18, r.istSpieler ? '#ffd166' : '#fff');
  };

  // Hinter dem Zaun? Dann zuerst zeichnen
  if (p.y < 470) zeichneVerjagtes();

  // Zaun mit offenem Tor
  ctx.strokeStyle = '#8d6e4c'; ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(0, 450); ctx.lineTo(610, 455); ctx.moveTo(0, 480); ctx.lineTo(610, 485);
  ctx.moveTo(760, 455); ctx.lineTo(960, 450); ctx.moveTo(760, 485); ctx.lineTo(960, 480);
  ctx.moveTo(610, 455); ctx.lineTo(560, 520); ctx.moveTo(610, 485); ctx.lineTo(560, 550);   // Tor steht offen
  ctx.stroke();
  ctx.fillStyle = '#6e4b2a';
  for (let x = 20; x < 960; x += 90) if (x < 610 || x > 750) ctx.fillRect(x, 435, 9, 60);
  ctx.fillRect(605, 430, 11, 70); ctx.fillRect(755, 430, 11, 70);

  // Wolle fliegt, wenn der Wolf enttarnt wird
  if ((r.istWolf || r.rolle === 'ziege') && t > 2 && t < 3.5) {
    const w = cutPos(2);
    for (let i = 0; i < 10; i++) {
      const k = t - 2;
      ctx.fillStyle = r.farbe;
      ellipse(w.x + Math.cos(i * 0.63) * k * 90, w.y - 20 + Math.sin(i * 0.63) * k * 40 + k * k * 80, 7, 7); ctx.fill();
    }
  }

  if (p.y >= 470) zeichneVerjagtes();

  // Die Herde schaut zu
  const abstand = Math.min(62, 520 / Math.max(1, c.herde.length));
  c.herde.forEach((s, i) => {
    const x = 50 + i * abstand, y = 545 + (i % 2) * 22;
    zeichneSchafKoerper(x, y, s.farbe, 1, 0, false, 1);
    if (s.istSpieler) text('DU', x, y - 35, 13, '#ffd166');
  });
  zeichneRauswurfText(c);
}

// ===== 🚀 Rauswurf im Raumschiff: durch die Luftschleuse ins All! =====
// Teil 1 (0 – 2.6 s): drinnen. Das Schaf steht in der Schleuse, die Glastür geht zu, Alarm, die Außentür geht auf ... SSSSST!
// Teil 2 (ab 2.6 s): draußen. Das Schaf trudelt ins All, die Herde schaut aus den Fenstern zu.
let rauswurfSterne = null;
function zeichneSternenhimmel(verschieben) {
  if (!rauswurfSterne) { rauswurfSterne = []; for (let i = 0; i < 160; i++) rauswurfSterne.push({ x: Math.random() * W, y: Math.random() * H, r: Math.random() < 0.15 ? 2.2 : 1.2, z: 0.3 + Math.random() }); }
  ctx.fillStyle = '#05060f'; ctx.fillRect(0, 0, W, H);
  const g = ctx.createRadialGradient(700, 150, 10, 700, 150, 420);   // bunter Weltraum-Nebel
  g.addColorStop(0, 'rgba(140,60,200,0.35)'); g.addColorStop(1, 'rgba(140,60,200,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#fff';
  for (const s of rauswurfSterne) { const x = ((s.x - verschieben * s.z) % W + W) % W; ctx.globalAlpha = 0.5 + 0.5 * Math.sin(zeit * 3 + s.x); ctx.fillRect(x, s.y, s.r, s.r); }
  ctx.globalAlpha = 1;
}

// ⏱️ Ablauf (Sekunden):
//   0.0  Das Schaf geht traurig in die Luftschleuse
//   1.8  Die Glastür geht zu – das Schaf dreht sich um
//   2.6  Klopf, klopf! Countdown 3 … 2 … 1, Alarm
//   5.0  Die Außentür geht auf – SSSSST!
//   5.6  Draußen: Das Schaf trudelt ins All (Wolf? Dann fliegt die Wolle weg!)
//  11.0  Ganz weit weg: PLING! ✨ – und weg ist es
const RW = { rein: 1.8, zu: 2.6, auf: 5.0, draussen: 5.6, enttarnt: 6.4, pling: 11.0, ende: 14, text: 3.4 };
function zeichneLuftschleusenRauswurf(c) {
  const t = c.t, r = c.raus;
  const istBoese = r.istWolf || r.rolle === 'ziege';
  if (t < RW.draussen) {
    // ----- Teil 1: In der Luftschleuse -----
    zeichneSternenhimmel(0);
    ctx.fillStyle = '#4a5262'; ctx.fillRect(0, 0, W, H);                // Wand vom Raumschiff
    ctx.fillStyle = '#5b6474'; ctx.fillRect(0, 560, W, 40);             // Boden
    ctx.strokeStyle = '#3a4150'; ctx.lineWidth = 3;
    for (let x = 0; x < 820; x += 80) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 560); ctx.stroke(); }
    ctx.fillStyle = '#2b3242'; ctx.fillRect(470, 230, 350, 330);         // Die Schleusen-Kammer
    const alarm = t > RW.zu;
    if (alarm && Math.floor(t * 6) % 2 === 0) { ctx.fillStyle = 'rgba(255,40,40,0.25)'; ctx.fillRect(470, 230, 350, 330); }
    ctx.fillStyle = alarm ? (Math.floor(t * 6) % 2 ? '#ff3b3b' : '#661515') : '#4ade80'; ellipse(645, 215, 22, 12); ctx.fill();   // Warnlampe
    ctx.strokeStyle = '#f1c40f'; ctx.lineWidth = 10; ctx.setLineDash([20, 14]); ctx.beginPath(); ctx.moveTo(470, 556); ctx.lineTo(820, 556); ctx.stroke(); ctx.setLineDash([]);

    // Countdown-Bildschirm über der Schleuse
    ctx.fillStyle = '#111622'; rundesRechteck(560, 60, 170, 90, 10); ctx.fill();
    ctx.strokeStyle = '#9aa4b5'; ctx.lineWidth = 4; rundesRechteck(560, 60, 170, 90, 10); ctx.stroke();
    if (t < RW.zu) text('SCHLEUSE', 645, 105, 22, '#4ade80', 'center', false);
    else if (t < RW.auf) { const zahl = 3 - Math.floor((t - RW.zu) / ((RW.auf - RW.zu) / 3)); text(String(Math.max(1, zahl)), 645, 105, 58, '#ff6b6b', 'center', false); }
    else text('OFFEN!', 645, 105, 30, '#ff3b3b', 'center', false);

    // Außentür (rechts) geht auf – dahinter das All
    const auf = begrenzt((t - RW.auf) / 0.3, 0, 1);
    ctx.fillStyle = '#05060f'; ctx.fillRect(820, 230, 30, 330);
    ctx.fillStyle = '#9aa4b5'; ctx.fillRect(820, 230 - auf * 330, 30, 330);
    ctx.fillStyle = '#05060f'; ctx.fillRect(850, 230, W - 850, 330 * auf);   // Loch ins All
    if (auf > 0) { ctx.fillStyle = '#fff'; for (let i = 0; i < 12; i++) ctx.fillRect(855 + (i * 37) % 100, 240 + (i * 61) % 300 * auf, 2, 2); }

    // Das Schaf: erst reinlaufen, dann umdrehen, zittern, klopfen ... und weg!
    let sx = 645, sy = 520, dreh = 0, richtung = 1, laeuft = false;
    if (t < RW.rein) { const k = t / RW.rein; sx = 380 + k * 265; laeuft = true; }
    else if (t < RW.auf) { richtung = -1; sx += Math.sin(t * 40) * (t > RW.zu + 1.2 ? 2.5 : 0.8); }   // schaut zurück zur Herde und zittert
    if (t > RW.auf) { const k = (t - RW.auf) / (RW.draussen - RW.auf); sx += k * k * 500; sy -= k * 60; dreh = k * 5; laeuft = true; }
    // Klopf, klopf!
    const klopf = t > RW.zu && t < RW.auf - 0.6 && (t - RW.zu) % 1.2 < 0.35;
    if (klopf) sx -= 14;
    if (t > RW.auf) {   // Wind-Striche, wenn alles rausgesaugt wird
      ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 3;
      for (let i = 0; i < 9; i++) { const y = 260 + i * 34, x = 480 + ((t * 900 + i * 97) % 340); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 50, y); ctx.stroke(); }
    }
    ctx.save(); ctx.translate(sx, sy); ctx.rotate(dreh);
    zeichneSchafKoerper(0, 0, r.farbe, richtung, t * 14, laeuft, 1.5);
    ctx.restore();
    if (t < RW.auf) text(r.name, sx, sy - 75, 18, r.istSpieler ? '#ffd166' : '#fff');
    if (klopf) text('KLOPF!', sx - 60, sy - 110, 20, '#ffd166');
    if (t > RW.zu + 0.4 && t < RW.auf) text(t < RW.zu + 1.3 ? 'Lasst mich rein! 😢' : 'Määäh?! 😰', sx, sy - 140, 17, '#fff');
    if (t > RW.auf && t < RW.draussen) text('SSSSSST!', 690, 300, 40 + (t - RW.auf) * 30, '#7df9ff');

    // Innentür aus Glas (links) geht zu – die Herde schaut durch
    const zu = begrenzt((t - RW.rein) / 0.6, 0, 1);
    ctx.fillStyle = 'rgba(160,230,255,0.25)'; ctx.fillRect(462, 230, 16, 330 * zu);
    ctx.fillStyle = '#9aa4b5'; ctx.fillRect(462, 230 + 330 * zu - 10, 16, 10);
    ctx.strokeStyle = '#9aa4b5'; ctx.lineWidth = 6; ctx.strokeRect(462, 230, 16, 330);
    const abstand = Math.min(55, 380 / Math.max(1, c.herde.length));
    c.herde.forEach((s, i) => {
      const x = 30 + i * abstand, y = 530 + (i % 2) * 22;
      zeichneSchafKoerper(x, y, s.farbe, 1, 0, false, 1);
      if (s.istSpieler) text('DU', x, y - 35, 13, '#ffd166');
    });
    if (alarm && t < RW.auf) text('⚠️ LUFTSCHLEUSE ÖFFNET SICH ⚠️', 645, 185, 18, Math.floor(t * 6) % 2 ? '#ff6b6b' : '#ffd166');
  } else {
    // ----- Teil 2: Draußen im All -----
    const k = t - RW.draussen, dauer = RW.pling - RW.draussen;
    zeichneSternenhimmel(k * 40);
    // Ein Planet
    ctx.strokeStyle = 'rgba(255,220,160,0.7)'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.ellipse(820, 470, 190, 34, -0.25, Math.PI, Math.PI * 2); ctx.stroke();   // Ring hinten
    ctx.fillStyle = '#e07b39'; ellipse(820, 470, 120, 120); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; ellipse(790, 440, 100, 18); ctx.fill(); ellipse(830, 500, 110, 14); ctx.fill();
    ctx.beginPath(); ctx.ellipse(820, 470, 190, 34, -0.25, 0, Math.PI); ctx.stroke();   // Ring vorne
    // Ein Komet saust vorbei
    if (k > 2.2 && k < 4.2) {
      const f = (k - 2.2) / 2, kx = -50 + f * 1100, ky = 80 + f * 120;
      const g = ctx.createLinearGradient(kx - 160, ky - 30, kx, ky);
      g.addColorStop(0, 'rgba(125,249,255,0)'); g.addColorStop(1, 'rgba(125,249,255,0.8)');
      ctx.strokeStyle = g; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(kx - 160, ky - 30); ctx.lineTo(kx, ky); ctx.stroke();
      ctx.fillStyle = '#e8fbff'; ellipse(kx, ky, 9, 9); ctx.fill();
    }
    // Das Raumschiff (links) – fliegt langsam weiter
    const rx = 10 - k * 25;
    ctx.fillStyle = '#9aa4b5';
    ctx.beginPath(); ctx.moveTo(rx, 330); ctx.lineTo(rx + 300, 330); ctx.quadraticCurveTo(rx + 400, 400, rx + 300, 470); ctx.lineTo(rx, 470); ctx.fill();
    ctx.fillStyle = '#5b6474'; ctx.fillRect(rx + 120, 300, 120, 30); ctx.fillRect(rx + 120, 470, 120, 30);   // Flügel
    ctx.fillStyle = '#05060f'; ctx.fillRect(rx + 330, 375, 12, 50);   // offene Schleuse
    const flamme = 20 + Math.sin(zeit * 30) * 6;   // Triebwerk
    ctx.fillStyle = '#ffb347'; dreieck(rx, 370, rx, 430, rx - flamme * 2, 400);
    text('MÄH', rx + 200, 455, 16, '#c0392b', 'center', false);
    // Die Herde schaut aus den Bullaugen
    const n = Math.min(5, c.herde.length);
    for (let i = 0; i < n; i++) {
      const bx = rx + 70 + i * 52, by = 385;
      ctx.fillStyle = '#ccd3dd'; ellipse(bx, by, 20, 20); ctx.fill();
      ctx.fillStyle = '#1b2350'; ellipse(bx, by, 16, 16); ctx.fill();
      ctx.fillStyle = c.herde[i].farbe; ellipse(bx, by + 4, 12, 9); ctx.fill();
      ctx.fillStyle = '#2b2b2b'; ellipse(bx + 2, by + 4, 6, 6); ctx.fill();
      if (c.herde[i].istSpieler) text('DU', bx, by - 30, 12, '#ffd166');
    }
    // Das Schaf trudelt davon – in einer Kurve am Planeten vorbei, immer kleiner
    const f = Math.min(1, k / dauer), weg = 1 - Math.pow(1 - f, 1.6);
    const px = 330 + weg * 380 + Math.sin(k * 1.6) * 30 * (1 - f), py = 400 - weg * 120 + Math.cos(k * 1.3) * 25 * (1 - f), gr = Math.max(0.03, 1.4 - weg * 1.37);
    if (t < RW.pling) {
      ctx.save(); ctx.translate(px, py); ctx.rotate(k * 2.2);
      if (istBoese && t > RW.enttarnt) text(r.istWolf ? '🐺' : '🐐', 0, 0, 60 * gr, '#fff', 'center', false);
      else zeichneSchafKoerper(0, 0, r.farbe, 1, k * 20, true, gr);
      ctx.restore();
      if (k > 0.3 && k < 2.4) text(istBoese ? 'Auuuuu! 🐺' : 'Määääääh!', px + 50 * gr, py - 70 * gr, 20, '#fff');
    }
    // Enttarnt: Die Wolle fliegt in alle Richtungen weg!
    if (istBoese && t > RW.enttarnt - 0.2 && t < RW.enttarnt + 2) {
      const w = t - RW.enttarnt + 0.2;
      ctx.fillStyle = r.farbe;
      for (let i = 0; i < 12; i++) { ellipse(px + Math.cos(i * 0.52) * w * 110, py + Math.sin(i * 0.52) * w * 110, 7 * (1 - w / 2.2), 7 * (1 - w / 2.2)); ctx.fill(); }
    }
    if (!istBoese && k > 1 && t < RW.pling) text('😵', px + 30 * gr, py - 40 * gr, 22, '#fff', 'center', false);
    // PLING! Ganz weit weg ein kleiner Stern
    if (t > RW.pling - 0.05 && t < RW.pling + 1.2) {
      const s2 = t - RW.pling, gr2 = s2 < 0.25 ? s2 * 4 : Math.max(0, 1 - (s2 - 0.25));
      ctx.save(); ctx.translate(px, py); ctx.rotate(s2 * 3); ctx.fillStyle = '#fff8c0';
      for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); dreieck(-4 * gr2, 0, 4 * gr2, 0, 0, -26 * gr2); }
      ctx.restore();
    }
  }
}

// ===== 🎬 Lange Rauswurf-Animationen: jede Karte hat ihre eigene! =====
// Alle laufen nach dem gleichen Plan ab (siehe RW oben): reinlaufen → Countdown → Abflug → weit weg → PLING
const RAUSWURF_BILDER = { schleuse: zeichneLuftschleusenRauswurf, katapult: zeichneKatapultRauswurf, schlitten: zeichneSchlittenRauswurf, floss: zeichneFlossRauswurf, lava: zeichneLavaRauswurf, blase: zeichneBlasenRauswurf };
function langerRauswurf() { return !!(KARTE && KARTE.rauswurf && RAUSWURF_BILDER[KARTE.rauswurf]); }

// --- Helfer, die alle Animationen benutzen ---
function rwBoese(c) { return c.raus.istWolf || c.raus.rolle === 'ziege'; }
function rwVerjagtes(c, x, y, gr, dreh = 0, laeuft = false, richtung = 1) {   // Das Schaf (oder der enttarnte Wolf!)
  const r = c.raus, t = c.t;
  ctx.save(); ctx.translate(x, y); ctx.rotate(dreh);
  if (rwBoese(c) && t > RW.enttarnt) text(r.istWolf ? '🐺' : '🐐', 0, -12 * gr, 60 * gr, '#fff', 'center', false);
  else zeichneSchafKoerper(0, 0, r.farbe, richtung, t * 14, laeuft, gr);
  ctx.restore();
  if (rwBoese(c) && t > RW.enttarnt - 0.2 && t < RW.enttarnt + 2) {   // Die Wolle fliegt weg!
    const w = t - RW.enttarnt + 0.2, rr = 7 * Math.max(0.1, 1 - w / 2.2);
    ctx.fillStyle = r.farbe;
    for (let i = 0; i < 12; i++) { ellipse(x + Math.cos(i * 0.52) * w * 110, y + Math.sin(i * 0.52) * w * 110, rr, rr); ctx.fill(); }
  }
}
function rwHerde(c, x0, y0, gr = 1, breite = 380, richtung = 1, huepfen = false) {   // Die Herde schaut zu
  const abstand = Math.min(55 * gr, breite / Math.max(1, c.herde.length));
  c.herde.forEach((s, i) => {
    const x = x0 + i * abstand, y = y0 + (i % 2) * 20 * gr - (huepfen ? Math.abs(Math.sin(zeit * 6 + i)) * 10 : 0);
    zeichneSchafKoerper(x, y, s.farbe, richtung, 0, false, gr);
    if (s.istSpieler) text('DU', x, y - 35 * gr, 13, '#ffd166');
  });
}
function rwCountdown(t, x, y, farbe = '#ffffff') {   // 3 … 2 … 1 … LOS!
  if (t < RW.zu) return;
  const zahl = t < RW.auf ? String(Math.max(1, 3 - Math.floor((t - RW.zu) / ((RW.auf - RW.zu) / 3)))) : 'LOS!';
  const puls = 1 + Math.max(0, 0.3 - ((t - RW.zu) % ((RW.auf - RW.zu) / 3))) * 1.5;
  text(zahl, x, y, (zahl.length > 1 ? 34 : 54) * puls, farbe, 'center', false);
}
function rwSagt(c, x, y, satz1) {   // Das Schaf bettelt ...
  if (c.leer) return;   // ⏭️
  const t = c.t;
  if (t > RW.zu + 0.3 && t < RW.auf) text(t < RW.zu + 1.3 ? satz1 : 'Määäh?! 😰', x, y, 17, '#fff');
}
function rwPling(t, x, y, farbe = '#fff8c0') {   // Ein kleiner Stern blitzt auf
  if (t < RW.pling - 0.05 || t > RW.pling + 1.2) return;
  const s2 = t - RW.pling, gr = s2 < 0.25 ? s2 * 4 : Math.max(0, 1 - (s2 - 0.25));
  ctx.save(); ctx.translate(x, y); ctx.rotate(s2 * 3); ctx.fillStyle = farbe;
  for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); dreieck(-4 * gr, 0, 4 * gr, 0, 0, -26 * gr); }
  ctx.restore();
}
function rwHimmel(oben, unten, h = H) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, oben); g.addColorStop(1, unten);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function rwWolke(x, y, g) {
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ellipse(x, y, 40 * g, 18 * g); ctx.fill(); ellipse(x + 30 * g, y - 10 * g, 30 * g, 18 * g); ctx.fill(); ellipse(x - 30 * g, y - 4 * g, 26 * g, 14 * g); ctx.fill();
}
function rwSchild(x, y, b = 120, h = 70) {   // Holzschild für den Countdown
  ctx.fillStyle = '#6e4b2a'; ctx.fillRect(x - 5, y, 10, 110);
  ctx.fillStyle = '#a0703c'; rundesRechteck(x - b / 2, y - h / 2, b, h, 8); ctx.fill();
  ctx.strokeStyle = '#6e4b2a'; ctx.lineWidth = 4; rundesRechteck(x - b / 2, y - h / 2, b, h, 8); ctx.stroke();
}

// ----- 🌾 Bauernhof: Das Heu-Katapult -----
function zeichneKatapultRauswurf(c) {
  const t = c.t, himmel = KARTE.himmel;
  if (t < RW.draussen) {
    rwHimmel(himmel[0], himmel[1], 430);
    ctx.fillStyle = 'rgba(255,220,120,0.8)'; ellipse(820, 150, 50, 50); ctx.fill();
    rwWolke(200 + zeit * 8 % 200, 110, 1); rwWolke(620, 70, 0.8);
    ctx.fillStyle = KARTE.boden; ctx.beginPath(); ctx.moveTo(0, 440); ctx.quadraticCurveTo(480, 400, 960, 430); ctx.lineTo(960, 600); ctx.lineTo(0, 600); ctx.fill();
    ctx.strokeStyle = '#8d6e4c'; ctx.lineWidth = 6;   // Zaun hinten
    ctx.beginPath(); ctx.moveTo(0, 425); ctx.lineTo(960, 418); ctx.moveTo(0, 445); ctx.lineTo(960, 438); ctx.stroke();
    ctx.fillStyle = '#6e4b2a'; for (let x = 20; x < 960; x += 80) ctx.fillRect(x, 405, 8, 50);
    // Countdown-Schild
    rwSchild(860, 400);
    if (t < RW.zu) text('KATAPULT', 860, 400, 18, '#3b2a1a', 'center', false); else rwCountdown(t, 860, 402, '#fff');
    // Das Katapult
    const P = { x: 640, y: 470 }, L = 230, a0 = Math.PI - 0.3, a1 = Math.PI * 1.5 + 0.3;
    const schwung = begrenzt((t - RW.auf) / 0.25, 0, 1), zittern = t > RW.zu && t < RW.auf ? Math.sin(t * 50) * 0.01 : 0;
    const a = a0 + (a1 - a0) * schwung * schwung + zittern;
    const E = { x: P.x + Math.cos(a) * L, y: P.y + Math.sin(a) * L };
    ctx.fillStyle = '#7a5230'; ctx.fillRect(560, 500, 170, 34);
    ctx.fillStyle = '#4a3220'; for (const x of [585, 705]) { ellipse(x, 540, 20, 20); ctx.fill(); }
    ctx.fillStyle = '#9a6a3a'; dreieck(600, 502, 680, 502, P.x, P.y - 6);
    if (t < RW.auf) {   // Seil, das das Katapult unten hält
      ctx.strokeStyle = '#d8c39a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(E.x + 20, E.y - 4); ctx.lineTo(470, 575); ctx.stroke();
      ctx.fillStyle = '#6e4b2a'; ctx.fillRect(464, 560, 12, 26);
    } else { ctx.strokeStyle = '#d8c39a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(470, 565); ctx.quadraticCurveTo(500, 520, 520, 560); ctx.stroke(); ctx.fillStyle = '#6e4b2a'; ctx.fillRect(464, 560, 12, 26); }
    ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(P.x, P.y); ctx.lineTo(E.x, E.y); ctx.stroke();
    // Das Schaf: hinlaufen, in den Löffel, ... BOING!
    let sx, sy, dreh = 0, laeuft = false, richtung = 1;
    if (t < RW.rein) { sx = 250 + (t / RW.rein) * (E.x - 250); sy = 545 - (t / RW.rein) * (545 - E.y + 22); laeuft = true; }
    else if (t < RW.auf + 0.25) { sx = E.x; sy = E.y - 22; richtung = -1; if (t > RW.zu + 1.2) sx += Math.sin(t * 40) * 2; }
    else { const f = t - RW.auf - 0.25; sx = E.x + f * 900; sy = E.y - 22 - f * 1300 + f * f * 600; dreh = f * 9; }
    rwVerjagtes(c, sx, sy, 1.4, dreh, laeuft, richtung);
    // Der Löffel (vor dem Schaf)
    ctx.fillStyle = '#6e4b2a'; ctx.beginPath(); ctx.arc(E.x, E.y - 6, 34, Math.PI * 0.05 + a - a0, Math.PI * 0.95 + a - a0); ctx.fill();
    ctx.lineCap = 'butt';
    if (t < RW.auf) text(c.raus.name, sx, sy - 70, 18, c.raus.istSpieler ? '#ffd166' : '#fff');
    rwSagt(c, sx, sy - 105, 'Ich will nicht fliegen! 😢');
    if (t > RW.auf && t < RW.draussen) text('BOING!', 700, 200, 46 + (t - RW.auf) * 40, '#ffd166');
    rwHerde(c, 20, 540, 1, 230, 1, false);
  } else {
    // ----- Weit weg: über die Hügel – rein in den Heuhaufen! -----
    const k = t - RW.draussen, dauer = RW.pling - RW.draussen, f = Math.min(1, k / dauer);
    rwHimmel(himmel[0], himmel[1], 460);
    ctx.fillStyle = 'rgba(255,220,120,0.8)'; ellipse(820, 150, 50, 50); ctx.fill();
    rwWolke(100 + k * 20, 120, 1.2); rwWolke(520 - k * 10, 80, 0.9); rwWolke(820, 230, 0.6);
    const hell = KARTE.boden;
    ctx.fillStyle = '#4e9a3a'; ctx.beginPath(); ctx.moveTo(0, 420); ctx.quadraticCurveTo(300, 360, 560, 410); ctx.quadraticCurveTo(780, 450, 960, 400); ctx.lineTo(960, 600); ctx.lineTo(0, 600); ctx.fill();
    ctx.fillStyle = hell; ctx.beginPath(); ctx.moveTo(0, 500); ctx.quadraticCurveTo(400, 440, 960, 520); ctx.lineTo(960, 600); ctx.lineTo(0, 600); ctx.fill();
    ctx.fillStyle = '#c0392b'; ctx.fillRect(60, 440, 50, 34); ctx.fillStyle = '#7b241c'; dreieck(52, 440, 118, 440, 85, 415);   // Kleiner Stall hinten
    // Ein Vogel fliegt vorbei
    if (k > 1 && k < 4) { const vx = 960 - (k - 1) * 330, vy = 160 + Math.sin(k * 3) * 10; ctx.strokeStyle = '#333'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(vx - 12, vy - 6 + Math.sin(zeit * 12) * 4); ctx.lineTo(vx, vy); ctx.lineTo(vx + 12, vy - 6 + Math.sin(zeit * 12) * 4); ctx.stroke(); }
    // Der Heuhaufen ganz hinten
    const hx = 780, hy = 430;
    ctx.fillStyle = '#e9c46a'; ctx.beginPath(); ctx.arc(hx, hy, 46, Math.PI, 0); ctx.fill();
    ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 2; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(hx + i * 12, hy); ctx.lineTo(hx + i * 9, hy - 38 + Math.abs(i) * 4); ctx.stroke(); }
    // Das Schaf fliegt im hohen Bogen
    if (t < RW.pling) {
      const x = 80 + f * (hx - 80), y = 370 - Math.sin(f * Math.PI) * 140 + f * (hy - 30 - 370), gr = 1.3 - f * 0.9;
      rwVerjagtes(c, x, y, gr, k * 4, true);
      if (k < 2.2) text(rwBoese(c) ? 'Auuuuu! 🐺' : 'Määääääh!', x + 60 * gr, y - 60 * gr, 20, '#fff');
    } else {
      const s2 = t - RW.pling;   // Gelandet! Heu fliegt, die Beine zappeln oben raus
      ctx.strokeStyle = '#e9c46a'; ctx.lineWidth = 3;
      if (s2 < 1.2) for (let i = 0; i < 14; i++) { const w = i * 0.45 + Math.PI, d = s2 * 90; ctx.beginPath(); ctx.moveTo(hx + Math.cos(w) * d, hy - 30 + Math.sin(w) * d * 0.7); ctx.lineTo(hx + Math.cos(w) * (d + 12), hy - 30 + Math.sin(w) * (d + 12) * 0.7); ctx.stroke(); }
      ctx.strokeStyle = '#2b2b2b'; ctx.lineWidth = 4;
      for (const dx of [-8, 8]) { ctx.beginPath(); ctx.moveTo(hx + dx, hy - 40); ctx.lineTo(hx + dx + Math.sin(zeit * 15 + dx) * 4, hy - 62); ctx.stroke(); }
      if (s2 < 1.5) text('PLUMPS!', hx, hy - 100 - s2 * 20, 30, '#ffd166');
    }
    rwHerde(c, 20, 565, 0.8, 300, 1, false);
  }
}

// ----- ❄️ Winterdorf: Mit dem Schlitten den Berg runter! -----
function zeichneSchlitten(x, y, gr = 1, winkel = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(winkel); ctx.scale(gr, gr);
  ctx.strokeStyle = '#555'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-55, 10); ctx.lineTo(45, 10); ctx.quadraticCurveTo(65, 10, 62, -6); ctx.stroke();   // Kufe
  ctx.fillStyle = '#c0392b'; ctx.fillRect(-50, -12, 95, 14);
  ctx.fillStyle = '#7b241c'; ctx.fillRect(-40, 2, 6, 8); ctx.fillRect(25, 2, 6, 8);
  ctx.lineCap = 'butt';
  ctx.restore();
}
function rwSchneeflocken(k) {
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 70; i++) { const x = (i * 137 + Math.sin(zeit + i) * 20 + 960) % 960, y = (i * 53 + zeit * 40) % 600; ctx.fillRect(x, y, 3, 3); }
}
function zeichneSchlittenRauswurf(c) {
  const t = c.t, himmel = KARTE.himmel;
  if (t < RW.draussen) {
    rwHimmel(himmel[0], himmel[1], 470);
    ctx.fillStyle = '#e8eef5'; ellipse(150, 90, 40, 40); ctx.fill();   // Mond
    for (let i = 0; i < 7; i++) zeichneTanne({ x: 60 + i * 140, y: 470, g: 1.1 });
    // Der Berg: oben flach, dann steil nach rechts unten
    ctx.fillStyle = '#eef4fa'; ctx.beginPath(); ctx.moveTo(0, 470); ctx.lineTo(560, 470); ctx.quadraticCurveTo(700, 480, 960, 600); ctx.lineTo(0, 600); ctx.fill();
    ctx.strokeStyle = '#c5d8e8'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 470); ctx.lineTo(560, 470); ctx.quadraticCurveTo(700, 480, 960, 600); ctx.stroke();
    // Der Schneemann hält das Countdown-Schild
    const sm = { x: 300, y: 470 };
    ctx.fillStyle = '#fff'; ellipse(sm.x, sm.y - 30, 34, 32); ctx.fill(); ellipse(sm.x, sm.y - 82, 25, 24); ctx.fill(); ellipse(sm.x, sm.y - 122, 18, 18); ctx.fill();
    ctx.fillStyle = '#222'; ellipse(sm.x - 6, sm.y - 126, 2.5, 2.5); ctx.fill(); ellipse(sm.x + 6, sm.y - 126, 2.5, 2.5); ctx.fill();
    ctx.fillStyle = '#ff8c1a'; dreieck(sm.x, sm.y - 122, sm.x, sm.y - 116, sm.x + 18, sm.y - 119);   // Karottennase
    ctx.fillStyle = '#222'; ctx.fillRect(sm.x - 16, sm.y - 142, 32, 6); ctx.fillRect(sm.x - 11, sm.y - 162, 22, 22);   // Hut
    ctx.strokeStyle = '#6b4f3a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(sm.x + 20, sm.y - 85); ctx.lineTo(sm.x + 55, sm.y - 120); ctx.stroke();
    ctx.fillStyle = '#a0703c'; rundesRechteck(sm.x + 30, sm.y - 185, 100, 60, 8); ctx.fill();
    if (t < RW.zu) text('🛷', sm.x + 80, sm.y - 155, 30, '#fff', 'center', false); else rwCountdown(t, sm.x + 80, sm.y - 153, '#fff');
    // Schlitten: steht oben am Hang ... und saust runter
    let sx = 560, sy = 456, w = 0;
    if (t > RW.auf) { const f = (t - RW.auf) / (RW.draussen - RW.auf), d = f * f * 520; sx += d * 0.88; sy += d * 0.42; w = 0.4; }
    const schafX = t < RW.rein ? 420 + (t / RW.rein) * (sx - 420) : sx, schafY = t < RW.rein ? 448 : sy - 16;
    zeichneSchlitten(sx, sy, 1, w);
    rwVerjagtes(c, schafX + (t > RW.zu + 1.2 && t < RW.auf ? Math.sin(t * 40) * 2 : 0), schafY, 1.3, w, t < RW.rein, t < RW.rein ? 1 : 1);
    // Ein Schaf aus der Herde schubst
    if (c.herde[0] && t > RW.zu) { const px = t < RW.auf ? 495 : 495 + Math.min(40, (t - RW.auf) * 120); zeichneSchafKoerper(px, 448, c.herde[0].farbe, 1, t * 14, t > RW.auf - 0.3, 1.1); }
    if (t > RW.auf) {   // Schnee spritzt
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      for (let i = 0; i < 12; i++) { const a = i * 0.5; ellipse(sx - 60 - i * 8, sy + 8 - Math.abs(Math.sin(a + t * 10)) * 25, 5, 5); ctx.fill(); }
      text('WUIIIII!', Math.min(820, sx), sy - 90, 36, '#bfe3f5');
    }
    if (t < RW.auf) text(c.raus.name, schafX, schafY - 70, 18, c.raus.istSpieler ? '#ffd166' : '#fff');
    rwSagt(c, sx, sy - 110, 'Das ist viel zu steil! 😢');
    rwHerde(c, 20, 452, 1, 200, 1, false);
    rwSchneeflocken();
  } else {
    // ----- Weit weg: der lange Hang, die Sprungschanze ... und weg in die Berge! -----
    const k = t - RW.draussen;
    rwHimmel(himmel[0], himmel[1], 420);
    ctx.fillStyle = '#e8eef5'; ellipse(150, 90, 40, 40); ctx.fill();
    ctx.fillStyle = '#7d8ca3'; for (const [x, b, h] of [[520, 260, 210], [760, 300, 260], [940, 220, 180]]) dreieck(x - b / 2, 420, x + b / 2, 420, x, 420 - h);   // Berge
    ctx.fillStyle = '#fff'; for (const [x, b, h] of [[520, 260, 210], [760, 300, 260], [940, 220, 180]]) dreieck(x - b * 0.16, 420 - h * 0.68, x + b * 0.16, 420 - h * 0.68, x, 420 - h);
    ctx.fillStyle = '#dfe8f2'; ctx.fillRect(0, 420, W, 180);
    for (let i = 0; i < 12; i++) zeichneTanne({ x: 520 + i * 40, y: 470 + (i % 3) * 12, g: 0.55 });   // Wald im Tal
    // Der lange Hang mit Schanze
    ctx.fillStyle = '#f4f8fc'; ctx.beginPath(); ctx.moveTo(0, 250); ctx.lineTo(620, 500); ctx.quadraticCurveTo(670, 520, 700, 488); ctx.lineTo(700, 600); ctx.lineTo(0, 600); ctx.fill();
    ctx.strokeStyle = '#c5d8e8'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 250); ctx.lineTo(620, 500); ctx.quadraticCurveTo(670, 520, 700, 488); ctx.stroke();
    ctx.fillStyle = '#a0703c'; ctx.fillRect(560, 430, 6, 50); ctx.fillStyle = '#c0392b'; ctx.fillRect(530, 410, 70, 24); text('SCHANZE', 565, 422, 11, '#fff', 'center', false);
    let x, y, gr, w;
    if (k < 2) { const f = (k / 2) * (k / 2); x = 30 + f * 650; y = 262 + f * 240; gr = 1.0; w = 0.38; }   // Runter!
    else { const f = Math.min(1, (k - 2) / (RW.pling - RW.draussen - 2)); x = 690 + f * 160; y = 480 - Math.sin(f * Math.PI * 0.85) * 300 - f * 40; gr = Math.max(0.06, 1.0 - f * 0.94); w = -0.4 + f * 8; }   // Fliegt!
    if (t < RW.pling) {
      zeichneSchlitten(x, y + 16 * gr, gr, w);
      rwVerjagtes(c, x, y, gr * 1.1, w, false);
      if (k < 1.8) text(rwBoese(c) ? 'Auuuuu! 🐺' : 'Määääääh!', x + 50, y - 60, 20, '#fff');
      if (k > 2 && k < 2.8) text('HUIIII!', 720, 320, 34, '#bfe3f5');
    }
    // Weit weg in den Bergen: PUFF! Schneewolke
    if (t > RW.pling && t < RW.pling + 1.5) {
      const s2 = t - RW.pling; ctx.fillStyle = `rgba(255,255,255,${1 - s2 / 1.5})`;
      for (let i = 0; i < 8; i++) { ellipse(x + Math.cos(i * 0.8) * s2 * 40, y + Math.sin(i * 0.8) * s2 * 20, 10 + s2 * 10, 10 + s2 * 10); ctx.fill(); }
      text('PUFF!', x, y - 50 - s2 * 15, 24, '#fff');
    }
    rwPling(t - 0.4, x, y, '#ffffff');
    rwHerde(c, 30, 570, 0.8, 260, 1, false);
    rwSchneeflocken();
  }
}

// ----- 🏝️ Schafsinsel: Auf dem Floß in den Sonnenuntergang -----
function zeichneFloss(x, y, gr = 1, segel = true) {
  ctx.save(); ctx.translate(x, y); ctx.scale(gr, gr);
  ctx.fillStyle = "#8a5a2b"; rundesRechteck(-70, -14, 140, 22, 10); ctx.fill();
  ctx.strokeStyle = '#5e3c1c'; ctx.lineWidth = 2; for (let i = -50; i <= 50; i += 25) { ctx.beginPath(); ctx.moveTo(i, -14); ctx.lineTo(i, 8); ctx.stroke(); }
  if (segel) { ctx.strokeStyle = '#5e3c1c'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(45, -10); ctx.lineTo(45, -110); ctx.stroke(); ctx.fillStyle = '#fff'; dreieck(48, -106, 48, -40, 95, -48); }
  ctx.restore();
}
function rwMoewe(x, y, g = 1, sitzt = false) {
  ctx.fillStyle = '#fff'; ellipse(x, y, 10 * g, 6 * g); ctx.fill();
  ctx.fillStyle = '#ffb000'; dreieck(x + 9 * g, y - 2 * g, x + 9 * g, y + 2 * g, x + 16 * g, y);
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 3 * g;
  const f = sitzt ? 2 : Math.sin(zeit * 14) * 8;
  ctx.beginPath(); ctx.moveTo(x - 14 * g, y - 8 * g - f * g); ctx.lineTo(x - 2 * g, y - 2 * g); ctx.lineTo(x + 6 * g, y - 12 * g - f * g); ctx.stroke();
}
// 🔥 Flammen auf dem Floß (flackern lustig hin und her)
function rwFlammen(x, y, gr, staerke) {
  if (staerke <= 0) return;
  for (let i = 0; i < 7; i++) {
    const fx = x + (i - 3) * 18 * gr, h = (30 + Math.sin(zeit * 13 + i * 2.1) * 10 + (i % 2) * 14) * gr * staerke;
    ctx.fillStyle = '#ff5a1f'; dreieck(fx - 11 * gr, y, fx + 11 * gr, y, fx + Math.sin(zeit * 9 + i) * 4 * gr, y - h);
    ctx.fillStyle = '#ffd23f'; dreieck(fx - 6 * gr, y, fx + 6 * gr, y, fx + Math.sin(zeit * 11 + i) * 3 * gr, y - h * 0.6);
  }
}
function rwRauch(x, y, gr, seit) {   // Graue Rauchwolken steigen auf
  for (let i = 0; i < 6; i++) {
    const p = ((seit * 0.6 + i / 6) % 1), r = (8 + p * 22) * Math.max(0.4, gr);
    ctx.fillStyle = `rgba(70,70,70,${0.55 * (1 - p)})`;
    ellipse(x + Math.sin(i * 2 + seit) * 10 * gr - p * 30 * gr, y - p * 140 * Math.max(0.5, gr), r, r); ctx.fill();
  }
}
function mischFarbe(a, b, k) {   // Farbe a langsam zu Farbe b machen (k = 0 … 1)
  const z = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const A = z(a), B = z(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join('');
}
function zeichneFlossRauswurf(c) {
  const t = c.t, himmel = KARTE.himmel, r = c.raus;
  const brennt = t - RW.enttarnt;                           // 🔥 Ab der Enttarnung brennt das Floß!
  const russ = begrenzt(brennt / 1.2, 0, 1);                // So rußig ist das Schaf schon
  const russFarbe = r.farbe.length === 7 ? mischFarbe(r.farbe, '#2b2b2b', russ) : r.farbe;
  if (t < RW.draussen) {
    rwHimmel(himmel[0], himmel[1], 400);
    ctx.fillStyle = 'rgba(255,200,100,0.9)'; ellipse(800, 330, 55, 55); ctx.fill();
    // Meer rechts, Strand links
    ctx.fillStyle = '#2a7fb8'; ctx.fillRect(0, 390, W, 210);
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 3;
    for (let i = 0; i < 8; i++) { const y = 420 + i * 24, x = (i * 130 + zeit * 30) % 960; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 20, y - 8, x + 40, y); ctx.stroke(); }
    ctx.fillStyle = KARTE.boden; ctx.beginPath(); ctx.moveTo(0, 400); ctx.lineTo(480, 410); ctx.quadraticCurveTo(600, 470, 560, 600); ctx.lineTo(0, 600); ctx.fill();
    zeichnePalme({ x: 90, y: 470, g: 1.4 });
    // Schild + Krebs
    rwSchild(420, 380, 110, 64);
    if (t < RW.zu) text('⛵', 420, 380, 30, '#fff', 'center', false); else rwCountdown(t, 420, 382, '#fff');
    text('🦀', 480 + Math.sin(zeit * 3) * 6, 545, 30, '#fff', 'center', false);
    // Das Boot: liegt am Ufer ... dann segelt es los!
    let fx = 660, fy = 505 + Math.sin(zeit * 2.5) * 3;
    if (t > RW.auf) { const f = (t - RW.auf) / (RW.draussen - RW.auf); fx += f * f * 400; fy -= f * 40; }
    // Die Herde SCHMEISST das Schaf aufs Boot: hoch im Bogen – PLUMPS!
    let sx = fx - 15, sy = fy - 18, dreh = 0;
    if (t < RW.rein) {
      const k = Math.max(0, (t - 0.5) / (RW.rein - 0.5));
      sx = 330 + k * (fx - 15 - 330); sy = 520 + k * (fy - 18 - 520) - Math.sin(k * Math.PI) * 200; dreh = k * Math.PI * 2;
    }
    if (t > RW.auf - 0.6) {   // Eine Welle hilft beim Losfahren
      const f = begrenzt((t - RW.auf + 0.6) / 1.2, 0, 1);
      ctx.fillStyle = 'rgba(120,200,255,0.85)'; ctx.beginPath(); ctx.moveTo(520, 600); ctx.quadraticCurveTo(560 + f * 200, 420 - Math.sin(f * Math.PI) * 60, 960, 470); ctx.lineTo(960, 600); ctx.fill();
    }
    rwVerjagtes(c, sx + (t > RW.zu + 1.2 && t < RW.auf ? Math.sin(t * 40) * 2 : 0), sy, 1.3, dreh, false);
    zeichneFloss(fx, fy, 1);
    if (t > 0.1 && t < 1.1) text('HAU – RUCK!', 300, 440, 26, '#ffd166');
    if (t > RW.rein - 0.1 && t < RW.rein + 0.7) text('PLUMPS!', fx, fy - 120, 28, '#fff');
    if (t > RW.auf) {
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      for (let i = 0; i < 10; i++) { ellipse(fx - 80 + i * 18, fy - 20 - Math.abs(Math.sin(i + t * 8)) * 40, 4, 4); ctx.fill(); }
      text('Leinen los! ⛵', 700, 330, 34, '#bfe3f5');
    }
    if (t > RW.rein && t < RW.auf) text(r.name, sx, sy - 70, 18, r.istSpieler ? '#ffd166' : '#fff');
    rwSagt(c, sx, sy - 105, 'Ich kann nicht schwimmen! 😢');
    rwHerde(c, 160, 545, 1, 260, 1, t < RW.rein);
  } else {
    // ----- Weit weg: Sonnenuntergang ... und dann fängt das Floß an zu BRENNEN! -----
    const k = t - RW.draussen, dauer = RW.pling - RW.draussen, f = Math.min(1, k / dauer), w2 = Math.pow(f, 1.4);   // (Erst langsam – damit man das Feuer gut sieht)
    const horizont = 300;
    rwHimmel(himmel[0], himmel[1], horizont);
    ctx.fillStyle = '#ffcf6b'; ctx.beginPath(); ctx.arc(480, horizont, 70, Math.PI, 0); ctx.fill();   // Sonne geht unter
    ctx.fillStyle = '#1f5f8f'; ctx.fillRect(0, horizont, W, H - horizont);
    ctx.fillStyle = 'rgba(255,207,107,0.5)'; for (let i = 0; i < 9; i++) { const b = 120 - i * 8; ctx.fillRect(480 - b / 2 + Math.sin(zeit * 2 + i) * 6, horizont + 8 + i * 22, b, 5); }   // Glitzern
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2;
    for (let i = 0; i < 10; i++) { const y = horizont + 30 + i * 28, x = (i * 170 + zeit * 25) % 960; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 18, y - 6, x + 36, y); ctx.stroke(); }
    // Der Wal schaut zu und spritzt
    if (k > 2.4 && k < 5) {
      const wx = 700, wy = 420, s2 = k - 2.4;
      ctx.fillStyle = '#2b3f5c'; ctx.beginPath(); ctx.ellipse(wx, wy, 70, 22, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#fff'; ellipse(wx - 35, wy - 8, 3, 3); ctx.fill();
      if (s2 > 0.3 && s2 < 2) { ctx.fillStyle = 'rgba(190,230,255,0.85)'; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i - 4.5) * 0.15, d = (s2 - 0.3) * 120; ellipse(wx + 10 + Math.cos(a) * d * 0.6, wy - 20 + Math.sin(a) * d, 5, 5); ctx.fill(); } text('PFFFFH!', wx + 10, wy - 100, 24, '#bfe3f5'); }
    }
    // Das Boot segelt zum Horizont
    const x = 300 + w2 * 180, y = 520 - w2 * (520 - horizont - 4) + Math.sin(k * 2.5) * 6 * (1 - f), gr = Math.max(0.04, 1.4 - w2 * 1.36);
    if (t < RW.pling) {
      if (brennt > 0) { const g = ctx.createRadialGradient(x, y, 5, x, y, 160 * gr); g.addColorStop(0, 'rgba(255,150,60,0.55)'); g.addColorStop(1, 'rgba(255,150,60,0)'); ctx.fillStyle = g; ellipse(x, y, 160 * gr, 60 * gr); ctx.fill(); }   // Feuerschein auf dem Wasser
      zeichneFloss(x, y, gr, brennt < 2.5);   // (Das Segel brennt irgendwann ab)
      const huepf = brennt > 0 ? Math.abs(Math.sin(k * 9)) * 14 * gr : 0;   // AUA! Heiß! Hüpf, hüpf!
      const fake = { ...c, raus: { ...r, farbe: russFarbe } };
      rwVerjagtes(fake, x - 15 * gr, y - 18 * gr - huepf, 1.2 * gr, Math.sin(k * 2) * 0.1, brennt > 0);
      rwFlammen(x, y - 8 * gr, gr, begrenzt(brennt / 0.8, 0, 1));
      if (brennt > 0) rwRauch(x - 15 * gr, y - 60 * gr, gr, brennt);
      // Die Möwe sitzt auf dem Kopf ... bis es brennt!
      const kopf = { x: x - 15 * gr, y: y - 60 * gr - huepf };
      const flieht = RW.enttarnt - RW.draussen;
      if (k > 0.05 && k < 0.6) { const a = (k - 0.05) / 0.55; rwMoewe(960 - a * (960 - kopf.x), 80 + a * (kopf.y - 80), 1.4 - a * (1.4 - gr * 1.4)); }
      else if (k >= 0.6 && k < flieht) rwMoewe(kopf.x, kopf.y, gr * 1.4, true);
      else if (k >= flieht && k < flieht + 1.6) { const a = (k - flieht) / 1.6; rwMoewe(kopf.x - a * 500, kopf.y - a * 250, gr * 1.4 + a); text('KRÄÄH!!', kopf.x - a * 500 + 30, kopf.y - a * 250 - 30, 18, '#fff'); }
      if (k < 0.7) text('Määääääh!', x + 60, y - 70, 20, '#fff');
      if (brennt > 0 && brennt < 3.5) {
        const satz = rwBoese(c) ? 'AUA! HEISS! 🔥🐺' : (Math.floor(brennt * 2) % 2 ? 'HUST! HUST! 🔥' : 'HEISS! HEISS! 🔥');
        text(satz, x + 70, y - 90 * Math.max(0.6, gr), 20, '#ffb36b');
      }
      if (brennt > 0 && brennt < 0.8) text('🔥 FEUER! 🔥', x, y - 150 * Math.max(0.6, gr), 30 + brennt * 20, '#ff5a1f');
    }
    rwPling(t, x, y - 6, '#ffb36b');
    // Die Herde vom Strand (erst winken, dann staunen)
    ctx.fillStyle = KARTE.boden; ctx.beginPath(); ctx.moveTo(0, 520); ctx.quadraticCurveTo(200, 500, 330, 600); ctx.lineTo(0, 600); ctx.fill();
    zeichnePalme({ x: 40, y: 580, g: 1.2 });
    rwHerde(c, 70, 560, 0.75, 220, 1, brennt < 0);
    if (brennt > 0.5 && brennt < 3) text('😱', 170, 500, 30, '#fff', 'center', false);
  }
}

// ----- 🌋 Vulkaninsel: Ab in die Lava! -----
// Das Schaf muss über eine Planke laufen ... KNACKS ... PLATSCH in die Lava!
// Dann versinkt es ganz langsam (wird rußig, zappelt, winkt noch mit dem Huf) ... BLUBB!
// (Lustig wie im Zeichentrick – es tut nicht wirklich weh.)
const LAVA_FALL = 0.5;   // So lange fällt das Schaf, bis es in der Lava landet
function rwLavaSee(y0) {   // Blubbernde Lava von y0 bis ganz unten
  const g = ctx.createLinearGradient(0, y0, 0, H);
  g.addColorStop(0, '#ffb02e'); g.addColorStop(0.3, '#ff5a1f'); g.addColorStop(1, '#a3120b');
  ctx.fillStyle = g; ctx.fillRect(0, y0, W, H - y0);
  ctx.fillStyle = 'rgba(90,25,10,0.5)';   // Dunkle Krusten treiben herum
  for (let i = 0; i < 9; i++) { const x = (i * 137 + zeit * 12) % (W + 120) - 60, y = y0 + 22 + (i * 53) % Math.max(10, H - y0 - 30); ellipse(x, y, 40, 8); ctx.fill(); }
  for (let i = 0; i < 7; i++) {   // Blubb!
    const p = (zeit * 0.8 + i * 0.37) % 1, x = (i * 173 + 60) % W;
    ctx.fillStyle = `rgba(255,225,100,${0.9 * (1 - p)})`; ellipse(x, y0 + 6 - p * 6, 5 + p * 14, 3 + p * 8); ctx.fill();
  }
}
function rwLavaSpritzer(x, y, s2, anzahl = 14, kraft = 1) {   // Lava-Tropfen fliegen im Bogen
  for (let i = 0; i < anzahl; i++) {
    const vx = (i - anzahl / 2) * 22 * kraft, vy = (-260 - (i * 37) % 120) * kraft;
    const px = x + vx * s2, py = y + vy * s2 + 450 * s2 * s2;
    if (py > y + 30) continue;
    ctx.fillStyle = i % 3 ? '#ff7a1f' : '#ffd23f'; ellipse(px, py, 6 * kraft, 6 * kraft); ctx.fill();
  }
}
function zeichneLavaRauswurf(c) {
  const t = c.t, r = c.raus;
  if (t < RW.draussen) {
    // ----- Teil 1: Im Krater, auf der Planke -----
    rwHimmel('#1a0608', '#5a1a10', 460);
    ctx.fillStyle = '#2b1a18';   // Kraterwand hinten
    ctx.beginPath(); ctx.moveTo(0, 170); ctx.lineTo(160, 110); ctx.lineTo(380, 150); ctx.lineTo(620, 95); ctx.lineTo(820, 140); ctx.lineTo(960, 120); ctx.lineTo(960, 480); ctx.lineTo(0, 480); ctx.fill();
    ctx.fillStyle = '#3d2622';
    ctx.beginPath(); ctx.moveTo(0, 290); ctx.lineTo(240, 250); ctx.lineTo(520, 280); ctx.lineTo(760, 240); ctx.lineTo(960, 270); ctx.lineTo(960, 480); ctx.lineTo(0, 480); ctx.fill();
    const glut = ctx.createLinearGradient(0, 300, 0, 470);
    glut.addColorStop(0, 'rgba(255,90,30,0)'); glut.addColorStop(1, 'rgba(255,90,30,0.5)');
    ctx.fillStyle = glut; ctx.fillRect(0, 300, W, 170);
    rwRauch(700, 300, 1.2, t); rwRauch(860, 320, 0.9, t + 0.5);
    rwLavaSee(470);
    // Felsvorsprung links – da steht die Herde
    ctx.fillStyle = '#3a2a26'; ctx.beginPath(); ctx.moveTo(0, 440); ctx.lineTo(320, 440); ctx.lineTo(300, 520); ctx.lineTo(240, 600); ctx.lineTo(0, 600); ctx.fill();
    ctx.fillStyle = '#4e3a34'; ctx.fillRect(0, 432, 322, 12);
    // Die Planke (wackelt beim Countdown ... und kippt bei LOS!)
    const kipp = t > RW.auf ? begrenzt((t - RW.auf) / 0.3, 0, 1) * 0.55 : 0;
    const wackel = t > RW.zu && t < RW.auf ? Math.sin(t * 18) * 0.025 : 0, dreh = kipp + wackel;
    ctx.save(); ctx.translate(300, 436); ctx.rotate(dreh);
    ctx.fillStyle = '#8a5a2b'; ctx.fillRect(0, -7, 240, 14);
    ctx.strokeStyle = '#5e3c1c'; ctx.lineWidth = 2; for (let i = 40; i < 240; i += 50) { ctx.beginPath(); ctx.moveTo(i, -7); ctx.lineTo(i, 7); ctx.stroke(); }
    ctx.restore();
    // Das Schaf: läuft auf die Planke, zittert am Ende ... und fällt!
    const d = t < RW.rein ? 30 + begrenzt((t - 0.3) / (RW.rein - 0.3), 0, 1) * 185 : 215;
    let sx = 300 + Math.cos(dreh) * d, sy = 436 + Math.sin(dreh) * d - 26, sDreh = dreh;
    const fall = t - RW.auf - 0.15;
    if (fall > 0) { sx += fall * 140; sy += -120 * fall + 900 * fall * fall; sDreh = fall * 6; }
    const zittern = t > RW.rein && t < RW.auf ? Math.sin(t * 40) * 2 : 0;
    if (sy < 490) rwVerjagtes(c, sx + zittern, sy, 1.3, sDreh, t < RW.rein);
    const platsch = t - RW.auf - LAVA_FALL;
    if (platsch > 0) {   // PLATSCH! Lava spritzt hoch
      const px = 300 + Math.cos(0.55) * 215 + (LAVA_FALL - 0.15) * 140;
      rwLavaSpritzer(px, 480, platsch, 14, 1);
      ctx.fillStyle = '#ffd23f'; ellipse(px, 478, 30 + platsch * 80, 6 + platsch * 10); ctx.fill();
      text('PLATSCH!', px + 40, 400 - platsch * 30, 34 + platsch * 20, '#ffd166');
    }
    if (t > RW.auf && t < RW.auf + LAVA_FALL) text('KNACKS!', 420, 390, 26, '#fff');
    if (t > RW.rein && t < RW.auf) text(r.name, sx, sy - 70, 18, r.istSpieler ? '#ffd166' : '#fff');
    rwSagt(c, sx, sy - 105, 'Ich will nicht in die Lava! 😢');
    // Steinschild mit dem Countdown
    ctx.fillStyle = '#5a4a44'; ctx.fillRect(105, 345, 10, 90);
    ctx.fillStyle = '#6e5c54'; rundesRechteck(55, 312, 110, 64, 10); ctx.fill();
    if (t < RW.zu) text('🌋', 110, 344, 30, '#fff', 'center', false); else rwCountdown(t, 110, 346, '#ffd23f');
    rwHerde(c, 30, 410, 0.9, 220, 1, t < RW.rein);
    if (t > 0.1 && t < 1.2) text('Los, auf die Planke!', 160, 370, 20, '#ffd166');
  } else {
    // ----- Teil 2: Ganz nah dran – das Schaf versinkt langsam in der Lava ... -----
    const k = t - RW.draussen, LY = 380, sx = 560;
    rwHimmel('#1a0608', '#5a1a10', LY);
    ctx.fillStyle = '#2b1a18'; ctx.beginPath(); ctx.moveTo(0, 120); ctx.lineTo(300, 70); ctx.lineTo(620, 110); ctx.lineTo(960, 60); ctx.lineTo(960, LY); ctx.lineTo(0, LY); ctx.fill();
    const glut = ctx.createLinearGradient(0, 200, 0, LY);
    glut.addColorStop(0, 'rgba(255,90,30,0)'); glut.addColorStop(1, 'rgba(255,90,30,0.55)');
    ctx.fillStyle = glut; ctx.fillRect(0, 200, W, LY - 200);
    rwRauch(820, 330, 1.2, t);
    rwLavaSee(LY);
    // Wie tief ist es schon? Erst zappelt es oben ... dann geht es langsam runter
    const sinken = k < 1.2 ? 0 : Math.min(140, Math.pow(k - 1.2, 1.5) * 12);
    const huepf = k < 1.2 ? Math.abs(Math.sin(k * 9)) * 14 : 0;
    const sy = LY - 18 + sinken - huepf, gr = 2.0;
    const russ = r.farbe.length === 7 ? mischFarbe(r.farbe, '#2b2b2b', begrenzt(k / 3, 0, 0.85)) : r.farbe;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, LY + 6); ctx.clip();   // (Was unter der Lava ist, sieht man nicht)
    rwVerjagtes({ ...c, raus: { ...r, farbe: russ } }, sx + Math.sin(k * 3) * 4, sy, gr, Math.sin(k * 2) * 0.08, k < 1.2);
    // Zum Schluss winkt nur noch ein Huf aus der Lava: Tschüss!
    const huf = k - 4.6;
    if (huf > 0 && t < RW.pling) {
      const hy = LY + 4 - Math.min(1, huf * 3) * 46 + Math.max(0, huf - 0.9) * 120, wink = Math.sin(huf * 12) * 0.35;
      ctx.save(); ctx.translate(sx + 10, LY + 6); ctx.rotate(wink); ctx.translate(-(sx + 10), -(LY + 6));
      ctx.fillStyle = rwBoese(c) ? '#6b6b6b' : '#2b2b2b'; ctx.fillRect(sx + 4, hy, 12, LY + 6 - hy);
      ctx.fillStyle = '#1b1b1b'; ctx.fillRect(sx + 2, hy - 6, 16, 9);
      ctx.restore();
      if (huf < 1.3) text('Tschüüüss ... 👋', sx + 90, LY - 70, 20, '#fff');
    }
    ctx.restore();
    // Glühender Ring und Blasen da, wo das Schaf drin steckt
    ctx.fillStyle = 'rgba(255,220,90,0.85)'; ellipse(sx, LY + 4, 70 + Math.sin(zeit * 6) * 6, 10); ctx.fill();
    for (let i = 0; i < 6; i++) {
      const p = (zeit * 1.3 + i / 6) % 1;
      ctx.fillStyle = `rgba(255,235,140,${1 - p})`; ellipse(sx - 80 + i * 32, LY + 2 - p * 26, 5 + p * 7, 5 + p * 7); ctx.fill();
    }
    if (k < 3.6) {
      const satz = rwBoese(c) ? (Math.floor(k * 2) % 2 ? 'AUA! HEISS! 🔥🐺' : 'JAUUUL! 🔥') : (Math.floor(k * 2) % 2 ? 'AUA! HEISS! HEISS! 🔥' : 'HILFE! Ich versinke! 😱');
      text(satz, sx + 30, 260, 22, '#ffb36b');
    } else if (t < RW.pling - 1.4) text('blubb ... blubb ...', sx + 120, LY - 40, 18, '#ffd166');
    if (t > RW.pling - 0.1 && t < RW.pling + 1) text('BLUBB!', sx, LY - 40 - (t - RW.pling) * 30, 30, '#ffd23f');
    rwPling(t, sx, LY - 30, '#ffb36b');
    // Die Herde schaut vom Felsen aus zu
    ctx.fillStyle = '#3a2a26'; ctx.beginPath(); ctx.moveTo(0, 330); ctx.lineTo(250, 330); ctx.lineTo(230, 420); ctx.lineTo(170, 600); ctx.lineTo(0, 600); ctx.fill();
    ctx.fillStyle = '#4e3a34'; ctx.fillRect(0, 324, 252, 10);
    rwHerde(c, 30, 305, 0.75, 200, 1, false);
    if (k > 0.8 && k < 4) text('😱', 130, 250, 30, '#fff', 'center', false);
  }
}

// 🌊 Tiefsee: Das Schaf kommt in die Blasen-Schleuse, wird in eine Luftblase gepackt und schwebt bis ganz nach oben!
function rwMeer(oben, unten, t) {   // Wasser mit Lichtstrahlen
  rwHimmel(oben, unten);
  ctx.fillStyle = 'rgba(160,220,255,0.07)';
  for (let i = 0; i < 4; i++) { const x = 100 + i * 240 + Math.sin(t * 0.5 + i) * 20; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 60, 0); ctx.lineTo(x + 170, H); ctx.lineTo(x + 40, H); ctx.fill(); }
}
function rwLuftblase(c, x, y, r, dreh) {   // Das Schaf in einer schimmernden Blase
  rwVerjagtes(c, x, y + r * 0.15, r / 55, dreh, false);
  ctx.fillStyle = 'rgba(200,240,255,0.18)'; ellipse(x, y, r, r * (1 + Math.sin(zeit * 6) * 0.04)); ctx.fill();
  ctx.strokeStyle = 'rgba(230,250,255,0.85)'; ctx.lineWidth = 3; ellipse(x, y, r, r * (1 + Math.sin(zeit * 6) * 0.04)); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.7)'; ellipse(x - r * 0.45, y - r * 0.5, r * 0.16, r * 0.1); ctx.fill();   // Glanz
}
function zeichneBlasenRauswurf(c) {
  const t = c.t, r = c.raus;
  if (t < RW.draussen) {
    // ----- Teil 1: In der Station, vor der Blasen-Schleuse -----
    ctx.fillStyle = '#2d3e4f'; ctx.fillRect(0, 0, W, H);   // Stationswand
    ctx.strokeStyle = '#243241'; ctx.lineWidth = 3; for (let x = 0; x < W; x += 90) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 520); ctx.stroke(); }
    for (const fx of [90, 330]) {   // Runde Fenster: draußen schwimmen Fische
      ctx.fillStyle = '#9aa4b5'; ellipse(fx, 150, 58, 58); ctx.fill();
      ctx.fillStyle = '#0a4a7a'; ellipse(fx, 150, 48, 48); ctx.fill();
      ctx.save(); ctx.beginPath(); ctx.arc(fx, 150, 48, 0, 7); ctx.clip();
      zeichneFischchen(fx - 60 + ((t * 30 + fx) % 120), 140 + Math.sin(t * 2 + fx) * 8, 1, FISCH_FARBEN[fx % 5], 1.6);
      ctx.restore();
    }
    ctx.fillStyle = '#3f5468'; ctx.fillRect(0, 520, W, 80);   // Boden
    // Die Blasen-Schleuse: ein hohes Glasrohr
    const RX = 560, RB = 200, wasser = t < RW.zu ? 0 : begrenzt((t - RW.zu) / (RW.auf - RW.zu), 0, 1);
    ctx.fillStyle = '#1a2633'; ctx.fillRect(RX - 10, 0, RB + 20, 520);
    ctx.fillStyle = '#16384f'; ctx.fillRect(RX, 0, RB, 520);
    const wy = 520 - wasser * 520;
    const wg = ctx.createLinearGradient(0, wy, 0, 520); wg.addColorStop(0, '#3ba3ff'); wg.addColorStop(1, '#0d3e66');
    ctx.fillStyle = wg; ctx.fillRect(RX, wy, RB, 520 - wy);   // Wasser steigt!
    if (wasser > 0) { ctx.fillStyle = 'rgba(220,245,255,0.7)'; for (let i = 0; i < 10; i++) { const p = (zeit * 0.9 + i * 0.1) % 1; const by = 520 - p * (520 - wy); ellipse(RX + 15 + (i * 37) % (RB - 30), by, 3 + i % 3, 3 + i % 3); ctx.fill(); } }
    // Das Schaf: läuft rein, zittert ... dann: BLASE und hoch!
    const sx = t < RW.rein ? 260 + begrenzt((t - 0.3) / (RW.rein - 0.3), 0, 1) * 400 : 660;
    let sy = 486;
    const hoch = t - RW.auf;
    if (hoch > 0) sy -= hoch * hoch * 520 + hoch * 60;
    const zittern = t > RW.rein && t < RW.auf ? Math.sin(t * 40) * 2 : 0;
    if (hoch > 0) rwLuftblase(c, sx, sy - 30, 70, Math.sin(t * 3) * 0.2);
    else rwVerjagtes(c, sx + zittern, sy, 1.3, 0, t < RW.rein);
    if (hoch > 0 && hoch < 0.6) text('BLUBB!', sx - 120, 380, 34, '#bfe8ff');
    // Glastür geht zu
    const tuer = t < RW.rein ? 0 : begrenzt((t - RW.rein) / (RW.zu - RW.rein), 0, 1);
    ctx.fillStyle = 'rgba(190,235,255,0.25)'; ctx.fillRect(RX, 520 - tuer * 300, 10, tuer * 300);
    ctx.strokeStyle = 'rgba(230,250,255,0.8)'; ctx.lineWidth = 3; ctx.strokeRect(RX, 520 - tuer * 300, 10, tuer * 300);
    ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(RX + 14, 20, 10, 480);   // Glanz auf dem Rohr
    if (t > RW.rein && t < RW.auf) text(r.name, sx, sy - 70, 18, r.istSpieler ? '#ffd166' : '#fff');
    rwSagt(c, sx, sy - 105, 'Ich will nicht in die Blase! 😢');
    // Bildschirm mit dem Countdown
    ctx.fillStyle = '#1a2633'; rundesRechteck(420, 250, 110, 70, 10); ctx.fill();
    ctx.fillStyle = '#0a2a44'; rundesRechteck(426, 256, 98, 58, 8); ctx.fill();
    if (t < RW.zu) text('🫧', 475, 290, 30, '#fff', 'center', false); else rwCountdown(t, 475, 292, '#7df9ff');
    rwHerde(c, 30, 470, 0.9, 260, 1, t < RW.rein);
    if (t > 0.1 && t < 1.2) text('Ab in die Blasen-Schleuse!', 230, 400, 20, '#ffd166');
  } else {
    // ----- Teil 2: Draußen im Meer – die Blase schwebt bis ganz nach oben -----
    const k = t - RW.draussen, OBEN = 90;
    rwMeer('#2f8fd0', '#031a33', t);
    ctx.fillStyle = '#bfe6ff'; ctx.fillRect(0, 0, W, OBEN);   // Himmel über dem Wasser
    ctx.fillStyle = '#ffe680'; ellipse(820, 40, 26, 26); ctx.fill();   // Sonne
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 3; ctx.beginPath();   // Wasseroberfläche
    for (let x = 0; x <= W; x += 10) ctx.lineTo(x, OBEN + Math.sin(x / 40 + zeit * 2) * 4);
    ctx.stroke();
    // 🐋 Ein großer Wal zieht hinten vorbei
    const wx = 1100 - (k - 1.6) * 160;
    if (k > 1.6 && wx > -300) {
      ctx.fillStyle = 'rgba(10,40,70,0.75)';
      ellipse(wx, 400, 170, 60); ctx.fill();
      ctx.beginPath(); ctx.moveTo(wx + 150, 400); ctx.lineTo(wx + 240, 350); ctx.lineTo(wx + 240, 450); ctx.fill();
      ctx.fillStyle = '#e6f4ff'; ellipse(wx - 110, 385, 6, 6); ctx.fill();
    }
    // Fische schwimmen vorbei – und gucken überrascht
    for (let i = 0; i < 6; i++) zeichneFischchen(((i * 170 + k * (60 + i * 12)) % (W + 80)) - 40, 180 + i * 60, 1, FISCH_FARBEN[i % 5], 1.8);
    if (k > 0.8 && k < 2.5) text('😮', 300, 250, 30, '#fff', 'center', false);
    // Die Blase steigt (wackelt hin und her) ... bis oben!
    const sx = 480 + Math.sin(k * 1.6) * 40;
    const sy = t < RW.pling ? 560 - Math.min(1, k / (RW.pling - RW.draussen)) * (560 - OBEN - 10) : OBEN - 18 + Math.sin(zeit * 3) * 4;
    if (t < RW.pling) {
      rwLuftblase(c, sx, sy, 75, Math.sin(k * 2) * 0.25);
      ctx.fillStyle = 'rgba(220,245,255,0.7)'; for (let i = 0; i < 6; i++) { const p = (zeit * 1.2 + i / 6) % 1; ellipse(sx - 40 + i * 16, sy + 90 + p * 80, 3, 3); ctx.fill(); }
      if (k < 3.6) text(rwBoese(c) ? (Math.floor(k * 2) % 2 ? 'JAUUUL! 🫧🐺' : 'Lasst mich raus! 🐺') : (Math.floor(k * 2) % 2 ? 'Hiiilfe! Ich schwebe weg! 😱' : 'Blubb ... blubb ...'), sx, sy - 105, 22, '#ffd166');
    } else {   // PLOPP! Oben schaukelt es auf dem Wasser – eine Möwe kommt gucken
      rwVerjagtes(c, sx, sy, 1.3, Math.sin(zeit * 2) * 0.12, false);
      if (t < RW.pling + 1) text('PLOPP!', sx, OBEN - 60 - (t - RW.pling) * 30, 32, '#ffffff');
      rwMoewe(sx + 110, OBEN - 20 + Math.sin(zeit * 3) * 3, 1, true);
    }
    rwPling(t, sx, OBEN - 30, '#e6f4ff');
  }
}

function zeichneRauswurfText(c) {
  const t = c.t - (langerRauswurf() ? RW.text : 0), r = c.raus;   // 🎬 Bei den langen Animationen kommt der Text später
  if (c.leer) {   // ⏭️ Übersprungen
    if (t > 4) text([...'Keiner wurde rausgeworfen! 🤷'].slice(0, Math.floor((t - 4) * 25)).join(''), W / 2, 110, 36, '#fff');
    if (t > 5.2) {
      ctx.globalAlpha = Math.min(1, (t - 5.2) * 2);
      text(spielerIstWolf ? 'Puh ... keiner hat dich erwischt! 😈' : (woelfe.filter(w => w.lebt).length > 1 ? 'Die Wölfe sind immer noch unter euch ... 🐺' : 'Der Wolf ist immer noch unter euch ... 🐺'), W / 2, 165, 22, '#ffd166');
      ctx.globalAlpha = 1;
    }
    if (t > 1.5) text('Klicken zum Weiterspielen', W - 120, H - 18, 13, 'rgba(255,255,255,0.7)', 'center', false);
    return;
  }
  // Text, Buchstabe für Buchstabe
  if (t > 4) {
    let zeile1;
    if (r.rolle === 'ziege') zeile1 = r.istSpieler ? 'Du warst die ZIEGE! 🐐' : `${r.name} war die ZIEGE! 🐐`;
    else if (r.rolle === 'geier') zeile1 = r.istSpieler ? 'Du warst der GEIER! 🦅' : `${r.name} war der GEIER! 🦅`;
    else if (r.istSpieler && r.istWolf) zeile1 = 'Du warst der Wolf ... und wurdest erwischt! 🐺';
    else if (r.istSpieler) zeile1 = 'Du warst KEIN Wolf ... 😢';
    else if (r.istWolf) zeile1 = `${r.name} war der Wolf! 🐺`;
    else zeile1 = `${r.name} war KEIN Wolf. 😢`;
    const buchstaben = [...zeile1];
    text(buchstaben.slice(0, Math.floor((t - 4) * 25)).join(''), W / 2, 110, 36, r.istWolf ? '#ff6b6b' : '#fff');
  }
  if (t > 5.2) {
    ctx.globalAlpha = Math.min(1, (t - 5.2) * 2);
    let zeile2;
    if (r.rolle === 'ziege') zeile2 = r.istSpieler ? 'Du wolltest verjagt werden ... DU GEWINNST! 🎉' : 'Sie wollte verjagt werden ... Die Ziege gewinnt! 😱';
    else if (r.rolle === 'geier') zeile2 = r.istSpieler ? 'Keine Wolle mehr für dich ... 😢' : 'Kein Wolf – aber den Wolle-Fresser sind wir los! 🦅';
    else if (r.istWolf) {
      const rest = woelfe.filter(w => w.lebt && w !== r).length;
      if (r.istSpieler) zeile2 = 'Die Schafe haben dich durchschaut!';
      else if (rest === 0) zeile2 = 'Die Herde ist gerettet! 🎉';
      else if (spielerIstWolf) zeile2 = 'Dein Wolf-Freund ist weg ... jetzt musst du es schaffen! 😰';
      else zeile2 = rest === 1 ? 'Aber ein Wolf ist noch unter euch ... 🐺' : `Aber ${rest} Wölfe sind noch unter euch ... 🐺`;
    }
    else if (r.istSpieler) zeile2 = 'Die Herde hat sich geirrt ...';
    else zeile2 = spielerIstWolf ? 'Keiner ahnt, dass DU ein Wolf bist ... 😈' : (woelfe.filter(w => w.lebt).length > 1 ? 'Die Wölfe sind immer noch unter euch ... 🐺' : 'Der Wolf ist immer noch unter euch ... 🐺');
    text(zeile2, W / 2, 165, 22, '#ffd166');
    ctx.globalAlpha = 1;
  }
  if (t > 5.8) {
    const rr = ROLLEN[r.rolle];
    text(`Rolle: ${rr.emoji} ${rr.name}`, W / 2, 205, 18, '#ddd', 'center', false);
  }
  if (t > 1.5) text('Klicken zum Weiterspielen', W - 120, H - 18, 13, 'rgba(255,255,255,0.7)', 'center', false);
}

// ===== Mini-Spiele für die Aufgaben =====
const PX = 180, PY = 70, PB = 600, PH = 460;   // Fenster vom Mini-Spiel
const MX = PX + PB / 2;
const X_KNOPF = { x: PX + PB - 46, y: PY + 12, w: 34, h: 34 };
const KURBEL = { x: MX, y: PY + 260 };
const KORB = { x: PX + 370, y: PY + 150, w: 170, h: 220 };
const ANLEITUNG = {
  heu: 'Friss das ganze Heu: einfach draufklicken oder -tippen! 🌾',
  kurbel: 'Halte gedrückt und dreh die Kurbel im Kreis!',
  eimer: 'Halte gedrückt und lass im grünen Bereich los!',
  wolle: 'Zieh die Wollknäuel in den Korb!',
  blumen: 'Halte über jeder Blume gedrückt, bis sie blüht!',
  zaun: 'Hau jeden Nagel 3-mal rein! 🔨',
};

function neuesMiniSpiel(ortNr) {
  const art = ORTE[ortNr].spiel;
  const m = { ortNr, art, fertig: false, fertigT: 0, halten: false, text: '' };
  if (art === 'heu') {
    m.heu = [];
    for (let i = 0; i < 6; i++) m.heu.push({ x: PX + 90 + Math.random() * (PB - 180), y: PY + 140 + Math.random() * (PH - 230), weg: false });
  }
  if (art === 'kurbel') { m.drehung = 0; m.letzterWinkel = null; }
  if (art === 'eimer') m.wasser = 0;
  if (art === 'wolle') {
    m.baelle = [0, 1, 2].map(i => ({ x: PX + 120, y: PY + 160 + i * 95, sx: PX + 120, sy: PY + 160 + i * 95, drin: false, f: FARBEN[i * 2] }));
    m.greift = null;
  }
  if (art === 'blumen') m.blumen = [0, 1, 2, 3].map(i => ({ x: PX + 120 + i * 120, wasser: 0, f: FARBEN[i] }));
  if (art === 'zaun') m.naegel = [0, 1, 2, 3].map(i => ({ x: PX + 130 + i * 115, schlaege: 0 }));
  if (MINI[art]) { m.textT = 0; MINI[art].neu(m); }   // 🎮 Eigene Mini-Spiele der Karte (minispiele.js)
  return m;
}

// 🛠️ Sabotage reparieren = auch ein Mini-Spiel! (Spiele in minispiele2.js)
function sabotageMiniSpiel() {
  const art = sabotage.art;
  const m = { ortNr: -1, art: 'sab_' + art, sabotage: art, titel: SAB_TITEL[art], fertig: false, fertigT: 0, halten: false, text: '', textT: 0 };
  MINI[m.art].neu(m);
  return m;
}

function miniGeschafft() {
  if (miniSpiel.fertig) return;
  miniSpiel.fertig = true;
  sound.geschafft();
}

function aufgabeErledigt(nr) {
  spieler.aufgaben = spieler.aufgaben.filter(i => i !== nr);
  spieler.erledigt++;
  kosmetikPunkt('aufgaben');   // 🪙
  if (mp.rolle === 'gast') mpSende({ t: 'aufgabe', nr });
  zeigeNachricht('✅ ' + ORTE[nr].aufgabe + ' geschafft!' + (jagdZ ? ` Sonnenaufgang ${JAGD_AUFGABE_ZEIT} s früher! ☀️` : ''), 2.5);
  if (jagdZ && mp.rolle !== 'gast') jagdAufgabeGeschafft(spieler);
  if (mp.rolle !== 'gast') beweisAufgabe(spieler, nr);   // ✨ (Beim Gast rechnet das der Gastgeber)
  if (spieler.rolle === 'hammer' && !jagdZ && spieler.erledigt === HAMMER_AUFGABEN) setTimeout(() => { zeigeNachricht('🔨 Dein HAMMER ist bereit! Beim nächsten Herden-Treffen darfst du 1-mal zuhauen.', 4); sound.beweis(); }, 2600);
  miniSpiel = null;
}

function kurbeln(m, menge) {
  const viertel = Math.PI / 2;
  const vorher = m.drehung;
  m.drehung += menge;
  if (Math.floor(m.drehung / viertel) > Math.floor(vorher / viertel)) sound.klack();
  if (m.drehung >= Math.PI * 6) miniGeschafft();   // 3 ganze Runden
}

function eimerLos(m) {
  if (m.wasser >= 0.7 && m.wasser <= 0.85) miniGeschafft();
  else if (m.wasser > 0.85) { m.wasser = 0; m.text = 'Zu viel! Nochmal von vorne 💦'; sound.fehler(); }
}

function miniDruck(p) {
  const m = miniSpiel;
  if (imRechteck(p, X_KNOPF)) { miniSpiel = null; return; }
  if (m.fertig) return;
  m.halten = true;
  if (MINI[m.art]) { MINI[m.art].druck?.(m, p); return; }   // 🎮
  if (m.art === 'heu') {
    const h = m.heu.find(h => !h.weg && dist(p, h) < 40);
    if (h) { h.weg = true; sound.mampf(); }
    if (m.heu.every(h => h.weg)) miniGeschafft();
  }
  if (m.art === 'kurbel') m.letzterWinkel = Math.atan2(p.y - KURBEL.y, p.x - KURBEL.x);
  if (m.art === 'wolle') m.greift = m.baelle.find(b => !b.drin && dist(p, b) < 35) || null;
  if (m.art === 'zaun') {
    const n = m.naegel.find(n => n.schlaege < 3 && Math.abs(p.x - n.x) < 35 && p.y > PY + 150 && p.y < PY + 340);
    if (n) { n.schlaege++; sound.hammer(); }
    if (m.naegel.every(n => n.schlaege >= 3)) miniGeschafft();
  }
}

function miniBewegt(p) {
  const m = miniSpiel;
  if (!m || m.fertig) return;
  if (MINI[m.art]) { MINI[m.art].bewegt?.(m, p); return; }   // 🎮
  if (m.art === 'kurbel' && m.halten && m.letzterWinkel !== null) {
    const w = Math.atan2(p.y - KURBEL.y, p.x - KURBEL.x);
    let d = w - m.letzterWinkel;
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    m.letzterWinkel = w;
    kurbeln(m, Math.abs(d));
  }
  if (m.art === 'wolle' && m.greift) { m.greift.x = p.x; m.greift.y = p.y; }
}

function miniLos() {
  const m = miniSpiel;
  if (!m) return;
  const warGehalten = m.halten;
  m.halten = false;
  m.letzterWinkel = null;
  if (m.fertig) return;
  if (MINI[m.art]) { MINI[m.art].los?.(m); return; }   // 🎮
  if (m.art === 'eimer' && warGehalten) eimerLos(m);
  if (m.art === 'wolle' && m.greift) {
    const b = m.greift;
    m.greift = null;
    if (imRechteck(b, KORB)) {
      b.drin = true;
      const n = m.baelle.filter(x => x.drin).length - 1;
      b.x = KORB.x + 40 + n * 45; b.y = KORB.y + KORB.h - 55;
      sound.plopp();
      if (m.baelle.every(x => x.drin)) miniGeschafft();
    } else {
      b.x = b.sx; b.y = b.sy;
    }
  }
}

function miniTaste(k) {
  const m = miniSpiel;
  if (k === 'escape') { miniSpiel = null; return; }
  if (m.fertig) return;
  if (MINI[m.art]) { MINI[m.art].taste?.(m, k); return; }   // 🎮
  if (m.art === 'kurbel' && (k === ' ' || k === 'e')) kurbeln(m, 0.5);
  if (m.art === 'eimer' && (k === ' ' || k === 'e')) m.halten = true;
}

function miniUpdate(dt) {
  const m = miniSpiel;
  if (m.fertig) {
    m.fertigT += dt;
    if (m.fertigT > 0.9) {
      if (!m.sabotage) aufgabeErledigt(m.ortNr);
      else {   // 🛠️ Sabotage repariert!
        miniSpiel = null;
        if (sabotage && sabotage.art === m.sabotage) { if (mp.rolle === 'gast') mpSende({ t: 'reparieren' }); else repariert(spieler); }
      }
    }
    return;
  }
  if (m.sabotage && (!sabotage || sabotage.art !== m.sabotage)) { miniSpiel = null; return; }   // (Hat schon jemand anders repariert)
  if (MINI[m.art]) { if (m.textT > 0) m.textT -= dt; MINI[m.art].update?.(m, dt); return; }   // 🎮
  if (m.art === 'eimer' && m.halten) {
    m.wasser += dt * 0.4;
    m.text = '';
    if (m.wasser > 1.05) { m.wasser = 0; m.halten = false; m.text = 'Übergelaufen! Nochmal 💦'; sound.fehler(); }
  }
  if (m.art === 'blumen' && m.halten) {
    for (const b of m.blumen) {
      if (b.wasser < 1 && Math.abs(maus.x - b.x) < 50 && maus.y > PY + 110 && maus.y < PY + 400) {
        b.wasser += dt * 1.2;
        if (b.wasser >= 1) { b.wasser = 1; sound.plopp(); }
      }
    }
    if (m.blumen.every(b => b.wasser >= 1)) miniGeschafft();
  }
}

function zeichneMiniSpiel() {
  const m = miniSpiel;
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = KARTE.miniFarbe || '#fdf6e3';   // (Jede Karte hat ihre Fenster-Farbe)
  rundesRechteck(PX, PY, PB, PH, 20); ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4; ctx.stroke();

  text(m.titel || ORTE[m.ortNr].aufgabe, MX, PY + 32, 26, '#1b1f3a', 'center', false);
  text(ANLEITUNG[m.art] || MINI[m.art]?.anleitung || '', MX, PY + 66, 15, '#555', 'center', false);
  ctx.fillStyle = imRechteck(maus, X_KNOPF) ? '#ff6b6b' : '#e0c9a6';
  rundesRechteck(X_KNOPF.x, X_KNOPF.y, X_KNOPF.w, X_KNOPF.h, 8); ctx.fill();
  text('✕', X_KNOPF.x + 17, X_KNOPF.y + 18, 20, '#1b1f3a', 'center', false);

  if (m.art === 'heu') {
    ctx.fillStyle = '#9ccc65';
    rundesRechteck(PX + 30, PY + 95, PB - 60, PH - 145, 14); ctx.fill();
    for (const h of m.heu) {
      if (h.weg) continue;
      ctx.fillStyle = '#e9c46a';
      ellipse(h.x, h.y + 10, 32, 14); ctx.fill();
      ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 3;
      for (let k = -3; k <= 3; k++) {
        ctx.beginPath(); ctx.moveTo(h.x + k * 6, h.y + 12); ctx.lineTo(h.x + k * 10, h.y - 18); ctx.stroke();
      }
    }
    text(`${m.heu.filter(h => h.weg).length} / ${m.heu.length} gefressen`, MX, PY + PH - 30, 16, '#1b1f3a', 'center', false);
  }

  if (m.art === 'kurbel') {
    const { x, y } = KURBEL;
    ctx.fillStyle = '#9e9e9e'; ellipse(x, y, 120, 120); ctx.fill();
    ctx.fillStyle = '#bdbdbd'; ellipse(x, y, 100, 100); ctx.fill();
    ctx.strokeStyle = '#8a8a8a'; ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      const w = m.drehung + i * Math.PI / 4;
      ctx.beginPath(); ctx.moveTo(x + Math.cos(w) * 20, y + Math.sin(w) * 20); ctx.lineTo(x + Math.cos(w) * 95, y + Math.sin(w) * 95); ctx.stroke();
    }
    const gx = x + Math.cos(m.drehung) * 95, gy = y + Math.sin(m.drehung) * 95;
    ctx.strokeStyle = '#6e4b2a'; ctx.lineWidth = 12; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(gx, gy); ctx.stroke();
    ctx.fillStyle = '#e74c3c'; ellipse(gx, gy, 18, 18); ctx.fill();
    ctx.fillStyle = '#555'; ellipse(x, y, 12, 12); ctx.fill();
    // Mehl-Balken
    const anteil = Math.min(1, m.drehung / (Math.PI * 6));
    ctx.fillStyle = '#ddd'; rundesRechteck(PX + 100, PY + 400, PB - 200, 22, 8); ctx.fill();
    ctx.fillStyle = '#fff3c4'; rundesRechteck(PX + 100, PY + 400, (PB - 200) * anteil, 22, 8); ctx.fill();
    ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 2; rundesRechteck(PX + 100, PY + 400, PB - 200, 22, 8); ctx.stroke();
    text(ORTE[m.ortNr].balken || 'Mehl 🌾', PX + 60, PY + 411, 14, '#1b1f3a', 'center', false);
  }

  if (m.art === 'eimer') {
    const oben = PY + 140, unten = PY + 390, hoehe = unten - oben;
    const eimer = () => {
      ctx.beginPath();
      ctx.moveTo(MX - 90, oben); ctx.lineTo(MX + 90, oben);
      ctx.lineTo(MX + 65, unten); ctx.lineTo(MX - 65, unten); ctx.closePath();
    };
    // Grüner Ziel-Bereich
    ctx.fillStyle = 'rgba(74,222,128,0.35)';
    ctx.fillRect(MX - 130, unten - hoehe * 0.85, 260, hoehe * 0.15);
    text('Hier loslassen! ➜', MX + 120, unten - hoehe * 0.775, 15, '#15803d', 'left', false);
    ctx.fillStyle = '#e8e8e8'; eimer(); ctx.fill();
    // Wasser
    ctx.save(); eimer(); ctx.clip();
    const w = Math.min(1, m.wasser);
    ctx.fillStyle = '#3b82f6';
    ctx.fillRect(MX - 100, unten - hoehe * w, 200, hoehe * w);
    ctx.restore();
    ctx.strokeStyle = '#6b7280'; ctx.lineWidth = 5; eimer(); ctx.stroke();
    // Wasserhahn
    ctx.fillStyle = '#6b7280'; ctx.fillRect(MX - 60, PY + 90, 70, 14); ctx.fillRect(MX - 4, PY + 90, 14, 30);
    if (m.halten) {
      ctx.fillStyle = '#60a5fa';
      ctx.fillRect(MX - 1, PY + 120, 8, unten - hoehe * w - (PY + 120));
    }
    if (m.text) text(m.text, MX, PY + 418, 17, '#dc2626', 'center', false);
  }

  if (m.art === 'wolle') {
    ctx.fillStyle = '#a0703c';
    rundesRechteck(KORB.x, KORB.y, KORB.w, KORB.h, 16); ctx.fill();
    ctx.strokeStyle = '#7a5230'; ctx.lineWidth = 3;
    for (let i = 1; i < 6; i++) {
      ctx.beginPath(); ctx.moveTo(KORB.x, KORB.y + i * 36); ctx.lineTo(KORB.x + KORB.w, KORB.y + i * 36); ctx.stroke();
    }
    text('Korb', KORB.x + KORB.w / 2, KORB.y - 16, 16, '#1b1f3a', 'center', false);
    // Das gegriffene Knäuel zuletzt zeichnen, damit es oben liegt
    const reihe = [...m.baelle.filter(b => b !== m.greift), ...(m.greift ? [m.greift] : [])];
    for (const b of reihe) {
      ctx.fillStyle = b.f; ellipse(b.x, b.y, 28, 28); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 2;
      for (let k = -1; k <= 1; k++) {
        ctx.beginPath(); ctx.ellipse(b.x + k * 8, b.y, 10, 26, 0.4, 0, Math.PI * 2); ctx.stroke();
      }
    }
  }

  if (m.art === 'blumen') {
    const boden = PY + 360;
    ctx.fillStyle = '#7a5230'; ctx.fillRect(PX + 40, boden, PB - 80, 40);
    for (const b of m.blumen) {
      const welk = 1 - b.wasser;
      const kx = b.x + welk * 35, ky = boden - 150 + welk * 70;
      ctx.strokeStyle = welk > 0 ? '#8a9a3a' : '#2e7d32'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(b.x, boden); ctx.quadraticCurveTo(b.x, ky, kx, ky); ctx.stroke();
      if (b.wasser >= 1) {
        ctx.fillStyle = b.f;
        for (let i = 0; i < 6; i++) { const w = i * Math.PI / 3; ellipse(kx + Math.cos(w) * 18, ky + Math.sin(w) * 18, 13, 13); ctx.fill(); }
        ctx.fillStyle = '#ffd166'; ellipse(kx, ky, 12, 12); ctx.fill();
      } else {
        ctx.fillStyle = '#9a8a5a'; ellipse(kx, ky, 12, 9); ctx.fill();
      }
      ctx.fillStyle = '#ddd'; ctx.fillRect(b.x - 30, boden + 14, 60, 10);
      ctx.fillStyle = '#3b82f6'; ctx.fillRect(b.x - 30, boden + 14, 60 * b.wasser, 10);
    }
    if (m.halten) {
      for (let i = 0; i < 3; i++) text('💧', maus.x - 15 + i * 15, maus.y + 25 + ((zeit * 120 + i * 20) % 40), 16, '#fff', 'center', false);
    }
  }

  if (MINI[m.art]) MINI[m.art].zeichne(m);   // 🎮
  if (m.art === 'zaun') {
    const brett = PY + 280;
    ctx.fillStyle = '#c69c6d'; ctx.fillRect(PX + 60, brett, PB - 120, 60);
    ctx.strokeStyle = '#9c7448'; ctx.lineWidth = 2;
    for (let i = 1; i < 3; i++) { ctx.beginPath(); ctx.moveTo(PX + 60, brett + i * 20); ctx.lineTo(PX + PB - 60, brett + i * 20); ctx.stroke(); }
    for (const n of m.naegel) {
      const raus = (3 - n.schlaege) * 22;
      ctx.fillStyle = '#9ca3af'; ctx.fillRect(n.x - 3, brett + 10 - raus, 6, raus);
      ctx.fillStyle = '#4b5563'; ellipse(n.x, brett + 10 - raus, 15, 6); ctx.fill();
    }
    if (!m.fertig) text('🔨', maus.x + 10, maus.y - 10, 40, '#fff', 'center', false);
  }

  if (m.fertig) {
    const pop = Math.min(1.2, 0.5 + m.fertigT * 2);
    ctx.save(); ctx.translate(MX, PY + PH / 2); ctx.scale(pop, pop);
    text('✅ Geschafft!', 0, 0, 52, '#4ade80');
    ctx.restore();
  }
  text('Pass auf: Die Zeit läuft weiter! 🐺', MX, PY + PH - 10, 13, '#b91c1c', 'center', false);
}

// ===== Spiel-Update =====
function update(dt) {
  for (const e of effekte) e.t -= dt;
  effekte = effekte.filter(e => e.t > 0);
  for (const p of partikel) {
    p.x += p.vx * dt; p.y += p.vy * dt;
    p.vy += p.g * dt;
    p.vx *= 0.97; p.vy *= 0.97;
    p.t -= dt;
  }
  partikel = partikel.filter(p => p.t > 0);
  if (nachricht) { nachricht.t -= dt; if (nachricht.t <= 0) nachricht = null; }
  if (zustand === 'intro') {
    const vorher = intro;
    intro += dt;
    if (vorher < 0.05 && intro >= 0.05) { sound.psst(); rollenGeraeuschLaden(); }
    if (vorher < INTRO_PSST && intro >= INTRO_PSST) sound.spannung();
    if (vorher < INTRO_PSST + 0.25 && intro >= INTRO_PSST + 0.25) { if (spieler.rolle === 'ziege') { if (!rollenGeraeusch()) sound.meckern(); } else if (spielerIstWolf) sound.wolf(); else sound.schaf(); }
    if (vorher < INTRO_TEAM + 0.25 && intro >= INTRO_TEAM + 0.25 && introRollenBild()) { if (!rollenGeraeusch()) sound.beweis(); }   // 🎭 Dein Rollen-Geräusch
    if (vorher < INTRO_PSST + 2.6 && intro >= INTRO_PSST + 2.6 && ['normal', 'wolf'].includes(spieler.rolle)) rollenGeraeusch();
    if (intro > introEnde()) introFertig();
    return;
  }
  if (zustand === 'cutscene') { updateCutscene(dt); if (!simLaeuft()) return; }   // (Im Multiplayer läuft das Spiel beim Gastgeber weiter)
  else if (zustand !== 'spiel') return;
  if (mp.rolle === 'gast') { mpGastUpdate(dt); return; }   // Multiplayer-Gast: Das Spiel rechnet der Gastgeber
  if (jagdZ) { jagdUpdate(dt); blickeAktualisieren(); return; }   // 🌕 Werwolf-Jagd

  updateFaehigkeiten(dt);
  beweisBotsUpdate(dt);   // 📦
  if (!simLaeuft()) return;   // z. B. Schäfer-Cutscene hat angefangen
  for (const s of schafe) {   // 🪛 Der Mäh-genieur darf nicht ewig im Schacht bleiben
    if (s.rolle !== 'maehneur' || s.istWolf || !s.lebt || s.inGrube == null || zeit - (s.grubeStart ?? zeit) <= (E.maehneurZeit ?? MAEHNEUR_ZEIT)) continue;
    s.grubenPlan = null; kletterRaus(s, s.inGrube);
    if (s === spieler) zeigeNachricht('⏰ Zu lange in der Grube! Raus mit dir!', 2.5);
    else if (s.mensch) mpNachrichtAn(s, '⏰ Zu lange in der Grube! Raus mit dir!');
  }
  if (miniSpiel) miniUpdate(dt);
  bewegeSpieler(dt);
  for (const s of schafe) if (!s.istSpieler && !s.mensch && s.lebt) bewegeBot(s, dt);
  for (const s of schafe) {   // 👻 Gefressene Bot-Schafe arbeiten als Geist weiter – aber langsamer
    if (s.lebt || s.istWolf || s.geistArbeit === undefined || !s.aufgaben.length) continue;
    s.geistArbeit -= dt;
    if (s.geistArbeit <= 0) { s.aufgaben.shift(); s.erledigt++; s.geistArbeit = GEIST_AUFGABE_ZEIT; }
  }
  if (spielerIstWolf) {
    const vorher = spieler.cooldown;
    spieler.cooldown -= dt;
    if (spieler.rolle === 'turbo' && vorher > 0 && spieler.cooldown <= 0) {
      funken(spieler.x, spieler.y - 10, 25, GOLD, 180, 3, 0.6);
      effektAn(spieler, 'icon', 1.2, { text: '⚡' });
      sound.zap();
    }
  }
  for (const w of woelfe) if (!w.istSpieler && !w.mensch && w.lebt) wolfLogik(w, dt);
  for (const w of woelfe) if (w.mensch) w.cooldown -= dt;   // Wölfe von Mitspielern
  if (!simLaeuft()) return;
  updateSabotage(dt);
  if (!simLaeuft()) return;

  // Ein Schaf hat den Wolf in einer Grube gesehen und läutet die Glocke
  for (const s of schafe) {
    if (!s.istSpieler && !s.mensch && s.lebt && s.meldet && dist(s, GLOCKE) < 60 && !fluchAktiv()) {
      if (snsMatch()) { if (glockeGenutzt) { s.meldet = false; continue; } glockeGenutzt = true; sound.glocke(); starteTreffen(s, null); return; }   // 🎭
      sound.glocke(); starteTreffen(s, s.fundWolle && wolle.includes(s.fundWolle) ? s.fundWolle : null); return;
    }
  }

  // Schlangenwolf: Wolle löst sich auf
  for (const w of wolle) {
    if (w.aufloesen == null) continue;
    const stufeVorher = saeureStufe(w);
    w.aufloesen -= dt;
    if (saeureStufe(w) !== stufeVorher && w.aufloesen > 0 && dist(w, spieler) < sicht) fressTon.zischen(0.6);   // Tsss! Nächste Stufe
    if (Math.random() < 0.25) {   // Blubber-Blasen
      partikel.push({ x: w.x + (Math.random() - 0.5) * 40, y: w.y, vx: 0, vy: -30 - Math.random() * 30, t: 0.8, max: 0.8, farbe: zufall(['#9be89b', '#4ade80']), groesse: 3 + Math.random() * 3, g: 0 });
    }
    if (w.aufloesen <= 0) {
      funken(w.x, w.y, 20, ['#9be89b', '#4ade80', '#ffffff'], 80, 6, 0.9, -50);
      if (spielerIstWolf) zeigeNachricht('🐍 Die Wolle hat sich aufgelöst. Keine Spuren! 😈', 2.5);
    }
  }
  wolle = wolle.filter(w => w.aufloesen == null || w.aufloesen > 0);

  neueRollenBots();   // 🩺🚨
  traegerUpdate(dt);   // 🧶
  susUpdate(dt);   // 🤨 v74: Wer kommt mir da entgegen?
  snitchUpdate();   // 🔍 v79
  kopienUpdate(dt);   // 👥
  // 🦅 Computer-Geier fliegen zur Wolle und fressen sie
  for (const s of schafe) {
    if (s.istSpieler || s.mensch || !s.lebt || s.rolle !== 'geier' || !wolle.length) continue;
    const w = wolle.reduce((a, b) => dist(s, a) < dist(s, b) ? a : b);
    if (dist(s, w) < 45) { geierFrisst(s, w); if (!simLaeuft()) return; continue; }
    if (dist(s, w) < 650 && s.geierZiel !== w) { s.geierZiel = w; s.ziel = { x: w.x, y: w.y, ort: null }; s.warte = 0; s.amOrt = null; }
  }
  // Andere Schafe finden Wolle und rufen ein Treffen ein
  for (const s of schafe) {
    if (s.istSpieler || s.mensch || !s.lebt || s.istWolf || s.rolle === 'geier') continue;
    for (const w of wolle) {
      if (dist(s, w) >= 70) continue;
      if (snsMatch()) continue;   // 🎭 SNS: Kein Melden, keine Glocke – weiter geht's!
      if (fluchAktiv()) {   // 🌀 Melden geht nicht – also erst zur Glocke und den Fluch brechen!
        if (!s.meldet) { s.meldet = true; s.fundWolle = w; s.ziel = { x: GLOCKE.x, y: GLOCKE.y, ort: null }; s.warte = 0; s.amOrt = null; effektAn(s, 'icon', 1.6, { text: '😱' }); }
        continue;
      }
      starteTreffen(s, w); return;
    }
  }

  if (fortschritt() >= 1) beende('schafe', spielerIstWolf ? 'Die Schafe haben alle Aufgaben geschafft!' : 'Alle Aufgaben sind erledigt! Der Hof ist sicher.');
}

// ===== Zeichnen =====
// 🐑 v71: Detaillierteres Schaf – Locken mit Schatten und Glanz, Hufe, Schwänzchen, Stirnlocke, rosa Ohren, Nase, Blinzeln
const schafFarbCache = new Map();
function schafToene(farbe) {   // Dunkle und helle Variante der Wollfarbe (gemerkt, damit es schnell geht)
  let t = schafFarbCache.get(farbe);
  if (!t) {
    const ok = /^#[0-9a-f]{6}$/i.test(farbe);
    t = ok ? { dunkel: mischFarbe(farbe, '#000000', 0.28), mittel: mischFarbe(farbe, '#000000', 0.12), hell: mischFarbe(farbe, '#ffffff', 0.45) } : { dunkel: 'rgba(0,0,0,0.3)', mittel: farbe, hell: 'rgba(255,255,255,0.5)' };
    schafFarbCache.set(farbe, t);
  }
  return t;
}
const WOLL_LOCKEN = [[-13, 0, 12], [0, -5, 14], [13, 0, 12], [-7, 6, 11], [7, 6, 11]];
const WOLL_KRINGEL = [[-16, -4, 5], [-8, -10, 5.5], [2, -14, 6], [11, -10, 5.5], [18, -3, 5], [-12, 8, 4.5], [0, 10, 5], [12, 8, 4.5], [-4, -2, 4.5], [7, 0, 4.5]];
function zeichneSchafKoerper(x, y, farbe, richtung, phase, laeuft, groesse = 1, geist = false, outfit = null) {   // outfit = 🛍️ Hut, Brille, Halsschmuck
  if (rwLeerFarben && !rwLeerFarben.has(farbe)) return;   // ⏭️ Das unsichtbare Schaf beim Überspringen
  const T = schafToene(farbe), r = richtung;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(groesse, groesse);
  // Schatten
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  if (!geist) { ellipse(0, 21, 25, 6.5); ctx.fill(); }   // Geister schweben, die haben keinen Schatten hier
  // Beine mit Hufen (Geister haben keine!)
  if (!geist) [-12, -5, 5, 12].forEach((bx, i) => {
    const h = laeuft ? Math.sin(phase + i * Math.PI / 2) * 3 : 0, hinten = i === 1 || i === 2;
    ctx.fillStyle = hinten ? '#262626' : '#353535'; ctx.fillRect(bx - 2.2, 6, 4.4, 12 + h);
    ctx.fillStyle = '#121212'; ctx.fillRect(bx - 2.6, 16 + h, 5.2, 3.5);   // Huf
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(bx - 1.6, 7, 1.2, 8 + h);   // Licht am Bein
  });
  // Wollkörper
  ctx.translate(0, laeuft ? -Math.abs(Math.sin(phase)) * 3 : 0);
  if (outfit) zeichneOutfit(outfit, r, 'hinten');   // 🦸 (Der Umhang ist hinter dem Schaf)
  // Schwänzchen hinten
  ctx.fillStyle = T.dunkel; ellipse(-r * 25, -3 + (laeuft ? Math.sin(phase * 2) * 1.5 : 0), 6, 5); ctx.fill();
  ctx.fillStyle = farbe; ellipse(-r * 25, -4 + (laeuft ? Math.sin(phase * 2) * 1.5 : 0), 4.5, 4); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  for (const [wx, wy, rr] of WOLL_LOCKEN) { ellipse(wx, wy, rr + 2, rr + 2); ctx.fill(); }
  ctx.fillStyle = T.mittel;
  for (const [wx, wy, rr] of WOLL_LOCKEN) { ellipse(wx, wy + 1.5, rr, rr); ctx.fill(); }   // Unten etwas dunkler
  ctx.fillStyle = farbe;
  for (const [wx, wy, rr] of WOLL_LOCKEN) { ellipse(wx, wy - 0.5, rr - 1.2, rr - 1.2); ctx.fill(); }
  // Kleine Kringel-Locken (mit Glanzpunkt oben links)
  for (const [wx, wy, rr] of WOLL_KRINGEL) {
    ctx.fillStyle = T.mittel; ellipse(wx + 0.8, wy + 1, rr, rr); ctx.fill();
    ctx.fillStyle = farbe; ellipse(wx, wy, rr - 0.8, rr - 0.8); ctx.fill();
    ctx.fillStyle = T.hell; ellipse(wx - rr * 0.35, wy - rr * 0.35, rr * 0.38, rr * 0.3); ctx.fill();
  }
  // Kopf
  const kx = r * 21, ky = -7;
  ctx.fillStyle = '#1e1e1e'; ellipse(kx, ky + 1, 10.5, 12.5); ctx.fill();
  ctx.fillStyle = '#2f2f2f'; ellipse(kx, ky, 10, 12); ctx.fill();
  ctx.fillStyle = '#3d3d3d'; ellipse(kx + r * 4, ky + 5, 6, 5); ctx.fill();   // Schnauze
  ctx.fillStyle = '#111'; ellipse(kx + r * 8, ky + 4, 1.3, 1); ctx.fill();   // Nasenloch
  ctx.strokeStyle = '#111'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(kx + r * 5, ky + 7, 2.5, r > 0 ? 0.2 : Math.PI - 1.4, r > 0 ? 1.4 : Math.PI - 0.2); ctx.stroke();   // Mund
  // Ohr (mit rosa innen) – wackelt beim Laufen
  const ow = laeuft ? Math.sin(phase * 2) * 0.15 : 0;
  ctx.save(); ctx.translate(kx - r * 8, ky - 7); ctx.rotate(r * (0.35 + ow));
  ctx.fillStyle = '#2b2b2b'; ellipse(-r * 5, 0, 7.5, 3.5); ctx.fill();
  ctx.fillStyle = '#e8a0b0'; ellipse(-r * 5, 0, 5, 1.8); ctx.fill();
  ctx.restore();
  // Stirnlocke in Wollfarbe
  ctx.fillStyle = T.mittel; ellipse(kx - r * 2, ky - 11, 5.5, 4); ctx.fill();
  ctx.fillStyle = farbe; ellipse(kx - r * 1, ky - 12, 4.5, 3.4); ctx.fill(); ellipse(kx - r * 6, ky - 10, 3.6, 3); ctx.fill();
  ctx.fillStyle = T.hell; ellipse(kx - r * 2, ky - 13.5, 1.8, 1.2); ctx.fill();
  // Auge (blinzelt ab und zu)
  const blinzel = ((zeit + Math.abs(x) * 0.013 + Math.abs(y) * 0.007) % 4.3) < 0.13;
  if (blinzel) { ctx.strokeStyle = '#000'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(kx + r * 1.5, ky - 3); ctx.lineTo(kx + r * 6.5, ky - 3); ctx.stroke(); }
  else {
    ctx.fillStyle = '#fff'; ellipse(kx + r * 4, ky - 3, 3.4, 3.6); ctx.fill();
    ctx.fillStyle = '#000'; ellipse(kx + r * 5, ky - 2.8, 1.8, 2); ctx.fill();
    ctx.fillStyle = '#fff'; ellipse(kx + r * 4.4, ky - 3.8, 0.7, 0.7); ctx.fill();   // Glanz im Auge
  }
  if (outfit) zeichneOutfit(outfit, r, 'vorne');   // 🛍️
  ctx.restore();
}
// 🐺 v71: Ein echter gezeichneter Wolfskopf (Wolf im Schafspelz!) statt nur 🐺
function zeichneWolfsKopf(x, y, r, g = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(g * r, g);
  ctx.fillStyle = '#5b5f6b';   // Ohren
  ctx.beginPath(); ctx.moveTo(-9, -6); ctx.lineTo(-6, -22); ctx.lineTo(1, -9); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-1, -9); ctx.lineTo(4, -23); ctx.lineTo(9, -6); ctx.fill();
  ctx.fillStyle = '#c98a9a'; ctx.beginPath(); ctx.moveTo(-6, -9); ctx.lineTo(-5.5, -18); ctx.lineTo(-1, -10); ctx.fill();
  ctx.beginPath(); ctx.moveTo(2, -10); ctx.lineTo(4.5, -19); ctx.lineTo(6.5, -9); ctx.fill();
  ctx.fillStyle = '#6e7380'; ellipse(0, 0, 13, 12); ctx.fill();   // Kopf
  ctx.fillStyle = '#d9dce3'; ellipse(2, 5, 8, 6); ctx.fill();   // helle Wangen
  ctx.fillStyle = '#80858f'; ctx.beginPath(); ctx.moveTo(4, -3); ctx.lineTo(20, 2); ctx.lineTo(19, 8); ctx.lineTo(4, 9); ctx.closePath(); ctx.fill();   // Schnauze
  ctx.fillStyle = '#111'; ellipse(19.5, 3, 3, 2.4); ctx.fill();   // Nase
  ctx.fillStyle = '#fffbe8';   // Zähne
  for (const zx of [8, 12, 16]) { ctx.beginPath(); ctx.moveTo(zx - 1.6, 8); ctx.lineTo(zx + 1.6, 8); ctx.lineTo(zx, 12.5); ctx.fill(); }
  ctx.fillStyle = '#ffd23f'; ellipse(2, -3, 3.6, 3); ctx.fill();   // böses gelbes Auge
  ctx.fillStyle = '#000'; ellipse(2.6, -3, 1.2, 2.5); ctx.fill();
  ctx.strokeStyle = '#2a2d35'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-3, -8); ctx.lineTo(6, -5.5); ctx.stroke();   // Böse Augenbraue
  ctx.restore();
}

// 🫧 Verwandlung wie in Among Us: Das Schaf wabbelt, kriegt Beulen, die blubbern und platzen – und die Farbe wechselt
function zeichneVerwandlung(s, e) {
  const k = 1 - e.t / e.max, r = s.richtung;
  const misch = Math.max(0, Math.min(1, (k - 0.3) / 0.45));
  const farbe = mischFarbe(e.von, e.nach, misch);
  ctx.save();
  if (k < 0.85) {
    const stark = Math.sin(Math.min(1, k / 0.85) * Math.PI) * 0.7 + 0.3;   // Wie doll es blubbert (in der Mitte am meisten)
    const sx = 1 + Math.sin(zeit * 22) * 0.16 * stark, sy = 1 - Math.sin(zeit * 22) * 0.16 * stark;   // Quetschen & Ziehen
    ctx.translate(s.x + Math.sin(zeit * 57) * 2.5 * stark, s.y + 19); ctx.scale(sx, sy); ctx.translate(0, -19);
    zeichneSchafKoerper(0, 0, farbe, r, 0, false, 1, false, misch < 0.5 ? e.vonS.outfit : e.nachS.outfit);
    // Beulen, die überall rausblubbern (auch am Kopf!)
    for (let i = 0; i < 11; i++) {
      const welle = Math.sin(zeit * (5 + i * 0.7) + i * 2.3);
      const br = Math.max(0, welle) * (5 + (i % 3) * 3.5) * stark;
      if (br < 0.8) continue;
      const kopf = i % 4 === 0;
      const bx = kopf ? r * (19 + Math.sin(i) * 5) : Math.sin(i * 7.3 + zeit * 0.9) * 17;
      const by = kopf ? -8 + Math.cos(i * 3) * 6 : -3 + Math.cos(i * 4.1 + zeit * 0.7) * 9;
      const bf = mischFarbe(i % 2 ? e.von : e.nach, farbe, 0.4);
      ctx.fillStyle = mischFarbe(bf, '#000000', 0.3); ellipse(bx, by, br + 1.5, br + 1.5); ctx.fill();
      ctx.fillStyle = bf; ellipse(bx, by, br, br); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.65)'; ellipse(bx - br * 0.35, by - br * 0.4, br * 0.3, br * 0.2); ctx.fill();   // Glanz
    }
    // Glibber tropft runter
    ctx.fillStyle = mischFarbe(farbe, '#000000', 0.15);
    for (let i = 0; i < 3; i++) { const tk = (zeit * 1.6 + i * 0.33) % 1; ellipse(-12 + i * 12, 8 + tk * 16, 2.5 * (1 - tk) + 1, 3.5 * (1 - tk) + 1); ctx.fill(); }
  } else {   // PLOPP – das neue Schaf springt raus (kurz größer, dann normal)
    const p = (k - 0.85) / 0.15, g = 1 + Math.sin(p * Math.PI) * 0.18;
    zeichneSchafKoerper(s.x, s.y, e.nach, r, 0, false, g, false, e.nachS.outfit);
  }
  ctx.restore();
}

function zeichneSchaf(s) {
  if (s.istSpieler && !s.lebt) { zeichneGeist(s); return; }
  if (s.inGrube != null) {   // Versteckt in der Grube
    if (s.istSpieler) text('👀', s.x, s.y, 20, '#fff', 'center', false);
    return;
  }
  if (alsWerwolf(s)) { zeichneWerwolf(s); return; }   // 🌕 AUUUH!
  let farbe = s.farbe, name = s.name;
  if (s.verkleidet) { farbe = s.verkleidet.als.farbe; name = s.verkleidet.als.name; }
  if (s.unsichtbar > 0) {
    if (!s.istSpieler) return;   // Unsichtbar!
    ctx.globalAlpha = 0.25 + Math.sin(zeit * 8) * 0.12;   // flimmert
  } else if (s.laden > 0) {   // 👻 wird langsam durchsichtig – das sehen alle!
    const f = Math.max(0, Math.min(1, s.laden / SCHLEICH_LADEN));
    ctx.globalAlpha = Math.max(0.12, 0.25 + 0.75 * f * (0.8 + Math.sin(zeit * 30) * 0.2));
  }
  // Speed-Linien beim Sprinten
  if (s.sprint > 0 && s.laeuft) {
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const l = 20 + ((zeit * 200 + i * 37) % 30);
      ctx.beginPath(); ctx.moveTo(s.x - s.richtung * 32, s.y - 12 + i * 11); ctx.lineTo(s.x - s.richtung * (32 + l), s.y - 12 + i * 11); ctx.stroke();
    }
  }
  if (s.entlarvt) {   // 🤠🔴 Vom Lasso erwischt: roter Leuchtring + Lasso-Halsband – das sehen ALLE!
    ctx.strokeStyle = `rgba(255,60,60,${0.55 + Math.sin(zeit * 6) * 0.3})`; ctx.lineWidth = 4;
    ellipse(s.x, s.y + 20, 30, 9); ctx.stroke();
  }
  const vw = effekte.find(e => e.art === 'blase' && e.ziel === s);   // 🫧 Verwandelt sich gerade?
  if (vw) { zeichneVerwandlung(s, vw); if (1 - vw.t / vw.max < 0.6) name = vw.vonS.name; }
  else zeichneSchafKoerper(s.x, s.y, farbe, s.richtung, s.phase, s.laeuft, 1, false, (s.verkleidet ? s.verkleidet.als : s).outfit);
  if (s.traegt) {   // 🧶 Die Wolle wackelt auf dem Rücken
    const wk = s.laeuft ? Math.sin(s.phase) * 2 : 0;
    ctx.save(); ctx.translate(s.x - s.richtung * 4, s.y - 30 + wk); ctx.scale(0.75, 0.75);
    zeichneWollHaufen({ ...s.traegt, x: 0, y: 0 });
    ctx.restore();
  }   // (🎭 Verkleidet? Dann auch mit den Sachen vom anderen!)
  if (s.entlarvt && !s.gesnitcht) {   // (🤠 Lasso-Halsband – nicht beim 🔍 Snitch)
    ctx.strokeStyle = '#c8954a'; ctx.lineWidth = 3;
    ellipse(s.x + s.richtung * 16, s.y - 8, 7, 11); ctx.stroke();
  }
  // Schutzblase (nur der Beschützer sieht sie)
  if (s.beschuetztVonDir && s.geschuetzt) {
    const glanz = 0.45 + Math.sin(zeit * 4) * 0.25;
    ctx.fillStyle = 'rgba(143,211,255,0.12)';
    ellipse(s.x, s.y - 2, 38, 33); ctx.fill();
    ctx.strokeStyle = `rgba(143,211,255,${glanz})`; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = `rgba(255,255,255,${glanz})`;
    ellipse(s.x - 18, s.y - 18, 6, 3); ctx.fill();
  }
  const freund = spielerIstWolf && s.istWolf && !s.istSpieler;   // Wölfe erkennen sich!
  text(name, s.x, s.y - 32, 13, s.istSpieler ? '#ffd166' : (freund || s.entlarvt || (jagdZ && s.istWolf && !jagdZ.sns) ? '#ff6b6b' : '#fff'));
  if (jagdZ && s.istWolf && jagdZ.phase === 'zaehlen') text('🙈 zählt ...', s.x, s.y - 52, 15, '#ff9a9a', 'center', false);   // Der Werwolf zählt noch
  ctx.globalAlpha = 1;
  // Kleine Symbole, die nur DU siehst
  let symbol = '';
  if (s.istSpieler && s.verkleidet) symbol += '🎭';
  if (s.istSpieler && s.unsichtbar > 0) symbol += '👻';
  if (s.istSpieler && s.laden > 0) symbol += '⏳';
  if (s.istSpieler && s.sprint > 0) symbol += '💨';
  if (s.istSpieler && s.rolle === 'ziege') symbol += '🐐';
  if (s.istSpieler && s.rolle === 'geier') symbol += '🦅';
  if (spieler.kenntWolf === s && s.lebt) symbol += '🐺❗';   // 🍀🩺 Den hast du erkannt!
  if (freund || s.entlarvt) symbol += '🐺';
  if (s.entlarvt) symbol += s.gesnitcht ? '🔍' : '🤠';
  if (spielerIstWolf && s.snitchVerraten && s.lebt && !s.istWolf) symbol += '🔍';   // 🔍 v79: Das ist der Snitch!
  if (spieler.rolle === 'spuernase' && s.geruch) symbol += s.geruch === 'wolf' ? '🐺' : '✅';
  if (s.beschuetztVonDir && s.geschuetzt) symbol += '🛡️';
  if (symbol) text(symbol, s.x, s.y - 52, 16, '#fff', 'center', false);
}

// 🌕 Der Schafs-Werwolf: dunkles, zotteliges Fell, ein paar Fetzen Schafwolle, rote Augen
function zeichneWerwolf(s) {
  const r = s.richtung, g = 1.25;
  ctx.save();
  ctx.translate(s.x, s.y); ctx.scale(g, g);
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ellipse(0, 22, 28, 7); ctx.fill();   // Schatten
  ctx.fillStyle = '#2e2933';
  [-14, -6, 6, 14].forEach((bx, i) => { const h = s.laeuft ? Math.sin(s.phase + i * Math.PI / 2) * 4 : 0; ctx.fillRect(bx - 3, 4, 6, 17 + h); });   // Beine
  ctx.translate(0, s.laeuft ? -Math.abs(Math.sin(s.phase)) * 3 : 0);
  ctx.fillStyle = '#4b4453'; ellipse(-r * 27, -8, 11, 6); ctx.fill();   // Buschiger Schwanz
  const fell = [[-13, 0, 13], [0, -6, 15], [13, 0, 13], [-7, 7, 12], [7, 7, 12]];
  ctx.fillStyle = '#2e2933'; for (const [x, y, rr] of fell) { ellipse(x, y, rr + 2, rr + 2); ctx.fill(); }
  ctx.fillStyle = '#4b4453'; for (const [x, y, rr] of fell) { ellipse(x, y, rr, rr); ctx.fill(); }
  ctx.fillStyle = '#f2f2f2'; for (const [x, y, rr] of [[-8, -12, 5], [6, -14, 4], [-15, 2, 4]]) { ellipse(x, y, rr, rr); ctx.fill(); }   // Fetzen vom Schafspelz
  // Kopf mit Schnauze, spitzen Ohren und Zähnen
  ctx.fillStyle = '#4b4453';
  dreieck(r * 14, -18, r * 18, -34, r * 23, -20); dreieck(r * 22, -20, r * 28, -35, r * 31, -18);   // Ohren
  ellipse(r * 22, -12, 12, 11); ctx.fill();
  ctx.fillStyle = '#3a3440'; ellipse(r * 33, -7, 10, 6); ctx.fill();   // Schnauze
  ctx.fillStyle = '#000'; ellipse(r * 42, -9, 3, 2.5); ctx.fill();     // Nase
  ctx.fillStyle = '#fff'; dreieck(r * 30, -2, r * 32, 4, r * 34, -2); dreieck(r * 35, -2, r * 37, 3, r * 39, -2);   // Zähne
  ctx.shadowColor = '#ff2a2a'; ctx.shadowBlur = 10;
  ctx.fillStyle = '#ff2a2a'; ellipse(r * 26, -15, 3.2, 2.6); ctx.fill();   // Leuchtende rote Augen
  ctx.restore();
  text(s.name + ' 🌕', s.x, s.y - 50, 13, s.istSpieler ? '#ffd166' : '#ff6b6b');
}

// 👻 Du als Geist: durchsichtig und schwebend
function zeichneGeist(s) {
  const schweben = Math.sin(zeit * 3) * 6;
  // Schatten auf dem Boden (wird kleiner, wenn der Geist höher schwebt)
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  ellipse(s.x, s.y + 21, 20 - schweben, 5); ctx.fill();
  ctx.globalAlpha = 0.45;
  zeichneSchafKoerper(s.x, s.y - 12 + schweben, '#e8ecff', s.richtung, s.phase, false, 1, true, s.outfit);   // true = ohne Beine
  ctx.globalAlpha = 1;
  text('👻', s.x, s.y - 58 + schweben, 22, '#fff', 'center', false);
  text('Du', s.x, s.y - 40 + schweben, 13, '#e0e0ff');
}

// ===== Animationen der Effekte =====
function zeichneEffekt(e, pos) {
  const k = e.max ? 1 - e.t / e.max : 0;   // Fortschritt: 0 = Anfang, 1 = Ende
  const { x, y } = pos;
  switch (e.art) {
    case 'grubeRein': {   // Dreht sich im Kreis und wird immer kleiner ... weg!
      ctx.fillStyle = station() ? 'rgba(8,10,16,0.85)' : 'rgba(20,12,6,0.85)'; ellipse(x, y + 12, 30 * (1 - k * 0.3), 10); ctx.fill();   // Das Loch
      if (k < 0.85) {
        ctx.save(); ctx.translate(x, y - 6 + k * 18); ctx.rotate(k * Math.PI * 2.5 * e.richtung);
        zeichneSchafKoerper(0, 0, e.farbe, e.richtung, 0, false, Math.max(0.05, 1 - k * 1.15));
        ctx.restore();
      }
      const pop = Math.min(1, k * 4);
      ctx.globalAlpha = 1 - k;
      text('PLUMPS!', x, y - 40 - k * 25, 16 + pop * 8, '#ffd166');
      break;
    }
    case 'grubeRaus': {   // Hüpft im hohen Bogen aus dem Loch
      ctx.fillStyle = `rgba(20,12,6,${0.85 * (1 - k)})`; ellipse(x, y + 12, 30, 10); ctx.fill();
      ctx.globalAlpha = 1 - k;
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      for (const sx of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + sx * 14, y - 5 - k * 30); ctx.lineTo(x + sx * 22, y - 20 - k * 40); ctx.stroke(); }   // Sprung-Striche
      text('HOPP!', x, y - 50 - k * 20, 18, '#9be89b');
      break;
    }
    case 'plumps':
      ctx.globalAlpha = Math.min(1, e.t);
      text('💨', x, y - 10 - (0.8 - e.t) * 30, 34, '#fff', 'center', false);
      break;
    case 'beweis': {   // ✨ Eine Lichtsäule von oben – das Schaf leuchtet!
      const an = Math.min(1, (e.max - e.t) * 4, e.t * 1.5);
      ctx.globalAlpha = an;
      const g = ctx.createLinearGradient(0, y - 320, 0, y + 10);
      g.addColorStop(0, 'rgba(255,240,150,0)'); g.addColorStop(0.6, 'rgba(255,240,150,0.45)'); g.addColorStop(1, 'rgba(160,255,190,0.8)');
      ctx.fillStyle = g; ctx.fillRect(x - 32, y - 320, 64, 330);
      ctx.strokeStyle = 'rgba(160,255,190,0.9)'; ctx.lineWidth = 4;
      ellipse(x, y + 4, 36 + Math.sin(zeit * 8) * 4, 12); ctx.stroke();
      for (let i = 0; i < 8; i++) {   // Glitzer, der nach oben schwebt
        const h = ((zeit * 90 + i * 40) % 260), w = Math.sin(zeit * 3 + i) * 26;
        text('✨', x + w, y - h, 14, '#fff', 'center', false);
      }
      text('✅ ECHTES SCHAF!', x, y - 78, 17, '#9bffb0');
      break;
    }
    case 'schild': {
      ctx.globalAlpha = Math.min(1, e.t);
      ctx.strokeStyle = '#8fd3ff'; ctx.lineWidth = 5;
      ellipse(x, y, 20 + k * 60, 16 + k * 50); ctx.stroke();
      text('🛡️', x, y - 20 - k * 30, 50, '#fff', 'center', false);
      text('GERETTET!', x, y + 34, 20, '#4ade80');
      break;
    }
    case 'schnuppern': {
      // Duftwolken schweben vom Schaf zur Nase
      const zu = spieler;
      for (let i = 0; i < 6; i++) {
        const f = (k - i * 0.07) / 0.5;
        if (f <= 0 || f >= 1) continue;
        const dx = zu.x - x, dy = zu.y - y, l = Math.hypot(dx, dy) || 1;
        const welle = Math.sin(f * Math.PI * 3 + i) * 12;
        const px = x + dx * f - dy / l * welle, py = y - 15 + (dy) * f + dx / l * welle;
        ctx.globalAlpha = Math.sin(f * Math.PI) * 0.9;
        ctx.fillStyle = e.wolf ? '#a3a36b' : '#9be89b';
        ellipse(px, py, 6, 6); ctx.fill();
        ellipse(px + 5, py - 4, 4, 4); ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (k < 0.6) text('👃', zu.x + zu.richtung * 26, zu.y - 52 + Math.sin(zeit * 20) * 2, 22, '#fff', 'center', false);
      // Ergebnis springt hoch
      if (k > 0.5) {
        const pop = Math.min(1.3, (k - 0.5) / 0.1) - Math.max(0, Math.min(0.3, (k - 0.6) / 0.1 * 0.3));
        ctx.globalAlpha = k > 0.85 ? (1 - k) / 0.15 : 1;
        if (e.wolf) {
          ctx.strokeStyle = '#ff4d4d'; ctx.lineWidth = 4;
          ellipse(x, y - 70, 26 * pop, 26 * pop); ctx.stroke();
        }
        text(e.wolf ? '🐺' : '✅', x, y - 70, 34 * pop, '#fff', 'center', false);
      }
      break;
    }
    case 'schildAuf': {
      ctx.globalAlpha = 1 - k;
      ctx.strokeStyle = '#8fd3ff'; ctx.lineWidth = 6 * (1 - k) + 1;
      ellipse(x, y, 10 + k * 45, 8 + k * 40); ctx.stroke();
      ctx.globalAlpha = Math.min(1, (1 - k) * 2);
      text('🛡️', x, y - 45 - k * 25, 20 + k * 20, '#fff', 'center', false);
      break;
    }
    case 'werkzeug': {
      ctx.save();
      ctx.translate(x, y - 62);
      ctx.rotate(k * Math.PI * 4);
      ctx.globalAlpha = k > 0.8 ? (1 - k) / 0.2 : 1;
      text('🔧', 0, 0, 30 + Math.sin(k * Math.PI) * 10, '#fff', 'center', false);
      ctx.restore();
      break;
    }
    case 'meckern': {
      // Schallwellen breiten sich aus
      for (let i = 0; i < 3; i++) {
        const kk = k * 1.4 - i * 0.2;
        if (kk <= 0 || kk >= 1) continue;
        ctx.globalAlpha = (1 - kk) * 0.7;
        ctx.strokeStyle = '#ffb347'; ctx.lineWidth = 5;
        ellipse(x, y, 30 + kk * 190, 22 + kk * 150); ctx.stroke();
      }
      ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
      const wackel = Math.sin(zeit * 60) * 3;
      text('MÄÄÄCK!', x + wackel, y - 62, 22 * Math.min(1, k * 6), '#ffb347');
      break;
    }
    case 'geist': {
      ctx.globalAlpha = 1 - k;
      text('👻', x + Math.sin(k * 10) * 10, y - 20 - k * 70, 40, '#fff', 'center', false);
      break;
    }
    case 'blase': {   // 🫧 Am Ende: PLOPP! Glibber-Tropfen fliegen weg (das Blubbern selbst malt zeichneVerwandlung)
      if (k < 0.85) break;
      const p = (k - 0.85) / 0.15;
      ctx.globalAlpha = 1 - p;
      for (let i = 0; i < 10; i++) {
        const a = i / 10 * Math.PI * 2 + 0.3, d = 22 + p * 45, b = 5 * (1 - p) + 1.5;
        ctx.fillStyle = i % 2 ? e.von : e.nach;
        ellipse(x + Math.cos(a) * d * 1.2, y - 4 + Math.sin(a) * d * 0.8 + p * p * 25, b, b); ctx.fill();
      }
      break;
    }
    case 'maske': {
      ctx.save();
      ctx.translate(x, y - 60);
      ctx.rotate(Math.sin(k * Math.PI * 3) * 0.6);
      const pop = Math.min(1.2, k * 5);
      ctx.scale(pop, pop);
      ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
      text('🎭', 0, 0, 36, '#fff', 'center', false);
      ctx.restore();
      break;
    }
    case 'icon': {
      const kk = e.warte ? Math.max(0, (k - e.warte) / (1 - e.warte)) : k;
      if (kk <= 0) break;
      const pop = Math.min(1.25, kk * 8) - Math.max(0, Math.min(0.25, (kk - 0.15) * 2));
      ctx.globalAlpha = kk > 0.75 ? (1 - kk) / 0.25 : 1;
      text(e.text, x, y - 62 - kk * 12, 26 * pop, '#fff', 'center', false);
      break;
    }
    default: {   // HAPS!
      ctx.globalAlpha = Math.min(1, e.t);
      text('🐺', x, y - 20 - (1.2 - e.t) * 25, 60, '#fff', 'center', false);
      text('HAPS!', x, y + 30, 22, '#ff6b6b');
    }
  }
}

// 🐍 Beim Schlangenwolf löst sich die Wolle in 3 Stufen auf (wie bei der Viper):
// 1 = ein bisschen aufgelöst, 2 = ganz viel aufgelöst, 3 = nur noch ein Knochen 🦴 … dann ist alles weg.
function saeureStufe(w) {
  if (w.aufloesen == null) return 0;
  const rest = w.aufloesen / w.aufloeseMax;
  return rest > 0.66 ? 1 : rest > 0.33 ? 2 : 3;
}
function zeichneWolle(w) {
  const stufe = saeureStufe(w);
  if (stufe === 0) { zeichneWollHaufen(w); return; }
  const rest = Math.max(0, w.aufloesen / w.aufloeseMax);
  // Grüne Säure-Pfütze wird immer größer
  ctx.fillStyle = 'rgba(74,222,128,0.55)'; ellipse(w.x, w.y + 5, 24 + (1 - rest) * 16, 9 + (1 - rest) * 5); ctx.fill();
  if (stufe < 3) {
    const gr = stufe === 1 ? 0.85 : 0.55;
    ctx.save();
    ctx.translate(w.x, w.y + 6); ctx.scale(gr * (stufe === 2 ? 1.25 : 1), gr * (stufe === 2 ? 0.6 : 1)); ctx.translate(-w.x, -(w.y + 6));
    ctx.globalAlpha = stufe === 1 ? 0.9 : 0.75;
    zeichneWollHaufen(w);
    ctx.restore();
    ctx.fillStyle = 'rgba(40,140,60,0.7)';   // Grüne Löcher in der Wolle
    for (let i = 0; i < stufe * 2; i++) { ellipse(w.x - 10 + i * 7, w.y - 2 + (i % 2) * 6, 3 + stufe, 2 + stufe); ctx.fill(); }
  } else zeichneKnochen(w.x, w.y, 0.7, 0.3);
  ctx.fillStyle = 'rgba(190,255,150,0.8)';   // Blubb
  for (let i = 0; i < 3; i++) { const p = (zeit * 1.4 + i / 3) % 1; ellipse(w.x - 12 + i * 12, w.y - p * 22, 2 + p * 3, 2 + p * 3); ctx.fill(); }
  text(`🐍 ${['', '1/3', '2/3', '🦴'][stufe]} · ${Math.ceil(w.aufloesen)}`, w.x, w.y + 30, 13, '#9be89b');
}

// 🔍 v79: Der Snitch (Idee von Tobias) – macht er ALLE Aufgaben, sieht jeder die Wölfe.
// Hat er nur noch 1 Aufgabe, merken die Wölfe, wer er ist.
function snitchUpdate() {
  if (zustand !== 'spiel' || jagdZ || mp.rolle === 'gast') return;
  for (const s of schafe) {
    if (s.rolle !== 'snitch' || s.istWolf || !s.lebt || !s.gesamt) continue;
    if (s.aufgaben.length <= 1 && !s.snitchVerraten) snitchVerraten(s);
    if (s.aufgaben.length === 0 && !s.snitchFertig) snitchAufdecken(s);
  }
}
function snitchVerraten(s) {   // Stufe 1: Die Wölfe sehen den Snitch
  s.snitchVerraten = true;
  for (const w of woelfe) if (w.lebt && !w.istSpieler && !w.mensch) { w.snitchZiel = s; w.pirsch = null; }   // Computer-Wölfe jagen ihn jetzt!
  snitchMeldung(s, 1);
  if (mp.rolle === 'host') mpAnAlle({ t: 'snitch', i: schafe.indexOf(s), stufe: 1 });
}
function snitchAufdecken(s) {   // Stufe 2: ALLE sehen die Wölfe
  s.snitchFertig = true;
  const ws = woelfe.filter(w => w.lebt);
  for (const w of ws) { w.entlarvt = true; w.gesnitcht = true; }
  for (const o of schafe) if (o.lebt && !o.istWolf && !o.istSpieler && !o.mensch && ws.length && (!o.verdacht || !o.verdacht.wer.istWolf)) o.verdacht = { wer: zufall(ws), ort: naechsterOrt(o), snitch: true };
  snitchMeldung(s, 2);
  if (mp.rolle === 'host') mpAnAlle({ t: 'snitch', i: schafe.indexOf(s), stufe: 2, w: ws.map(w => schafe.indexOf(w)) });
}
function snitchMeldung(s, stufe) {   // Was sieht DER Spieler an diesem Bildschirm?
  const ich = s === spieler, nm = s.name;
  if (stufe === 1) {
    if (spielerIstWolf && spieler.lebt) { zeigeNachricht(`🔍 ACHTUNG: ${nm} ist der SNITCH – nur noch 1 Aufgabe! Friss ${nm}, bevor alles rauskommt! 😱`, 4.5); sound.alarm(); }
    else if (ich) { zeigeNachricht('🔍 Nur noch 1 Aufgabe! Aber jetzt WISSEN die Wölfe, dass du der Snitch bist – beeil dich! 😰', 4.5); sound.alarm(); }
  } else {
    zeigeNachricht(ich ? '🔍 GESCHAFFT! Jetzt sieht JEDER, wer die Wölfe sind – sie leuchten ROT! 🐺🔴' : spielerIstWolf ? `🔍 ${nm} war der Snitch und hat alles verraten! Jetzt sehen ALLE, dass du ein Wolf bist! 😱` : `🔍 ${nm} ist der SNITCH und hat alle Aufgaben geschafft! Die Wölfe leuchten jetzt ROT! 🐺🔴`, 5);
    koennen('verraten', 'geschafft');
  }
}

// 🤨 v74: Schlaue Schafe – „Der kam mir doch von DA entgegen, wo die Wolle lag!“
const SUS_TAKT = 0.3;        // So oft schauen die Schafe sich um (Sekunden)
const SUS_SICHT = 320;       // So nah muss jemand sein, damit man ihn bemerkt
const SUS_MERKEN = 40;       // So lange merkt sich ein Schaf eine Begegnung
const SUS_NACH_HAPS = 25;    // Begegnungen bis so viele Sekunden nach dem Fressen zählen
const SUS_RICHTUNG = 0.8;    // Wie genau die Richtung stimmen muss (1 = ganz genau)
const SUS_WEIT = 800;        // So weit darf die Wolle weg sein
let susTakt = 0;
function susUpdate(dt) {
  if ((susTakt -= dt) > 0 || zustand !== 'spiel' || jagdZ || snsMatch()) return;
  susTakt = SUS_TAKT;
  const alle = [...schafe.filter(o => o.lebt && o.inGrube == null && !(o.unsichtbar > 0))];
  for (const o of alle) {   // Wohin läuft jeder gerade? (Bewegung seit dem letzten Mal)
    o.susBew = o.susPos ? { x: o.x - o.susPos.x, y: o.y - o.susPos.y } : { x: 0, y: 0 };
    o.susPos = { x: o.x, y: o.y };
  }
  for (const s of schafe) {
    if (s.istSpieler || s.mensch || !s.lebt || s.istWolf || s.inGrube != null) continue;
    s.begegnungen = (s.begegnungen || []).filter(b => zeit - b.t < SUS_MERKEN);
    for (const o of alle) {
      if (o === s || !o.susBew) continue;
      const d = dist(s, o), bl = Math.hypot(o.susBew.x, o.susBew.y);
      if (d > SUS_SICHT + 160 || bl < 8 || !sichtOk(s, o)) continue;   // (Wegrennen sieht man auch von etwas weiter weg)
      // Kommt o auf MICH zu? (Die Bewegung zeigt ungefähr zu mir)
      const zuMir = (o.susBew.x * (s.x - o.x) + o.susBew.y * (s.y - o.y)) / (bl * (d || 1));
      if (d <= SUS_SICHT && zuMir > 0.6 && !s.begegnungen.some(b => b.wer === o && zeit - b.t < 4))
        s.begegnungen.push({ wer: o, t: zeit, x: o.x, y: o.y, rx: -o.susBew.x / bl, ry: -o.susBew.y / bl });   // r = Richtung, aus der o kam
      // 🏃 Sehe ich frische Wolle – und o rennt gerade davon weg?
      if (!s.verdacht || s.verdacht.komisch || s.verdacht.entgegen) {
        for (const w of wolle) {
          if (!w.opfer || w.opfer.lebt || zeit - (w.t ?? zeit) > 8 || dist(s, w) > SUS_SICHT + 80 || !sichtOk(s, w) || dist(o, w) > 220) continue;
          const weg = (o.susBew.x * (o.x - w.x) + o.susBew.y * (o.y - w.y)) / (bl * (dist(o, w) || 1));
          if (weg > 0.7) { s.verdacht = { wer: o, ort: naechsterOrt(w), flucht: true }; effektAn(s, 'icon', 1.5, { text: '😳' }); break; }
        }
      }
    }
  }
}
function entgegenAuswerten(fund) {   // Beim Treffen: Wer kam aus der Richtung der Wolle?
  const hapsT = fund.t ?? zeit;
  for (const s of schafe) {
    if (s.istSpieler || s.mensch || !s.lebt || s.istWolf || (s.verdacht && !s.verdacht.komisch && s.verdacht.wer.lebt)) continue;
    let best = null, bestWert = SUS_RICHTUNG;
    for (const b of s.begegnungen || []) {
      if (!b.wer.lebt || b.wer === fund.opfer || b.t < hapsT - 1 || b.t > hapsT + SUS_NACH_HAPS) continue;
      const dx = fund.x - b.x, dy = fund.y - b.y, d = Math.hypot(dx, dy);
      if (d > SUS_WEIT || d < 1) continue;
      const wert = (b.rx * dx + b.ry * dy) / d;   // 1 = kam genau aus der Richtung der Wolle
      if (wert > bestWert) { bestWert = wert; best = b; }
    }
    if (best) s.verdacht = { wer: best.wer, ort: naechsterOrt(best), entgegen: true, vor: Math.max(1, Math.round(zeit - best.t)) };
  }
  for (const s of schafe) s.begegnungen = [];
}

// 💨 v72: Anspringen wie in Among Us
let dashSpuren = [];
const FRESS_WEITE = 90, FRESS_WEITE_BOT = 55;   // So weit weg darf das Opfer sein – der Wolf springt dann hin (vorher 50 / 32)
const DASH_ZEIT = 0.45;   // So lange sieht man die Speed-Streifen
function dashSpurDazu(x1, y1, x2, y2, farbe) {
  dashSpuren.push({ x1, y1, x2, y2, farbe, t: DASH_ZEIT });
  funken(x1, y1 + 14, 8, ['#d8c9a8', '#bfae8a'], 60, 5, 0.5, -40);   // Staubwolke beim Absprung
}
function wolfDash(w, opfer) {
  const vx = w.x, vy = w.y;
  w.dashVon = { x: vx, y: vy };
  w.x = opfer.x; w.y = opfer.y;   // Zack – genau da, wo das Opfer war
  if (Math.abs(opfer.x - vx) > 2) w.richtung = opfer.x > vx ? 1 : -1;
  w.laeuft = false; w.ziel = null;
  dashSpurDazu(vx, vy, w.x, w.y, w.verkleidet ? w.verkleidet.als.farbe : w.farbe);
  if (w.istSpieler || dist(w, spieler) < sicht + 60) sound.dash();
}
function dashUpdate(dt) { for (const d of dashSpuren) d.t -= dt; dashSpuren = dashSpuren.filter(d => d.t > 0); }
function zeichneDashSpuren() {
  for (const d of dashSpuren) {
    const k = d.t / DASH_ZEIT, dx = d.x2 - d.x1, dy = d.y2 - d.y1, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    ctx.save(); ctx.globalAlpha = k; ctx.lineCap = 'round';
    for (let i = -2; i <= 2; i++) {   // Speed-Streifen
      const o = i * 7, kurz = 0.25 + Math.abs(i) * 0.12;
      ctx.strokeStyle = i === 0 ? '#ffffff' : d.farbe; ctx.lineWidth = i === 0 ? 4 : 2.5;
      ctx.beginPath(); ctx.moveTo(d.x1 + dx * kurz + nx * o, d.y1 + dy * kurz + ny * o - 8); ctx.lineTo(d.x2 - dx * 0.08 + nx * o, d.y2 - dy * 0.08 + ny * o - 8); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ellipse(d.x2, d.y2 - 6, 30 * (1.4 - k), 20 * (1.4 - k)); ctx.fill();   // Aufprall-Wölkchen
    ctx.restore();
  }
}

// 🐑 v72: Was übrig bleibt – die hintere Hälfte vom Schaf mit Bissrand und Knochen (wie in Among Us), drumherum ausgerissene Wolle
// 🦴 v73: Die halbe Schaf-Hälfte kippt um! (0,15 s stehen + wackeln, 0,45 s fallen, dann nachfedern)
const KIPP_WARTEN = 0.25, KIPP_FALLEN = 0.45, KIPP_WINKEL = 1.42;
function umkippWinkel(w) {
  const seit = typeof w.seit === 'number' ? zeit - w.seit : 99;
  if (seit < KIPP_WARTEN) return { winkel: Math.sin(seit * 60) * 0.06, staub: 0 };   // wackel, wackel …
  const f = (seit - KIPP_WARTEN) / KIPP_FALLEN;
  if (f < 1) return { winkel: KIPP_WINKEL * f * f, staub: 0 };   // … und immer schneller umfallen
  const n = seit - KIPP_WARTEN - KIPP_FALLEN;   // Aufgeschlagen: kurz nachfedern
  if (!w.plumps && n < 1) { w.plumps = true; if (dist(w, spieler) < sicht + 60) { ton(140, 0, 0.18, 'sine', 0.16, 60); rauschen(0.15, 300, 900, 0.12); } }
  return { winkel: KIPP_WINKEL - Math.abs(Math.sin(n * 14)) * Math.exp(-n * 6) * 0.25, staub: Math.max(0, 1 - n / 0.6) };
}
function wollReste(w) {   // Feste Zufallswerte pro Haufen (damit nichts flackert)
  if (!w.reste) {   // (Aus der Position berechnet – so sieht es bei allen Mitspielern gleich aus)
    const z = i => fester(Math.round(w.x) + i * 13.7, Math.round(w.y) - i * 7.3);
    const r = z(0) < 0.5 ? 1 : -1, fetzen = [];
    for (let i = 1; i <= 9; i++) { const a = z(i) * Math.PI * 2, d = 24 + z(i + 20) * 30; fetzen.push([Math.cos(a) * d, Math.sin(a) * d * 0.55 + 6, 3 + z(i + 40) * 4, z(i + 60) * 6]); }
    w.reste = { r, fetzen };
  }
  return w.reste;
}
function zeichneWollHaufen(w) {
  const R = wollReste(w), r = R.r, farbe = w.opfer.farbe, T = schafToene(farbe);
  ctx.save(); ctx.translate(w.x, w.y);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ellipse(-r * 4, 18, 26, 7); ctx.fill();   // Schatten
  // Ausgerissene Wollfetzen rundherum (mit Fäden)
  for (const [fx, fy, fr, fw] of R.fetzen) {
    ctx.fillStyle = T.dunkel; ellipse(fx + 0.8, fy + 1, fr + 1, fr * 0.8 + 1); ctx.fill();
    ctx.fillStyle = farbe; ellipse(fx, fy, fr, fr * 0.8); ctx.fill();
    ctx.strokeStyle = T.mittel; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + Math.cos(fw) * (fr + 6), fy + Math.sin(fw) * (fr + 3)); ctx.stroke();
  }
  ctx.scale(r, 1);
  // 🦴 v73: Erst wackeln, dann umkippen (nach vorne, auf die Biss-Seite) und nachfedern
  const kipp = umkippWinkel(w);
  if (kipp.staub > 0) { ctx.fillStyle = `rgba(210,195,160,${kipp.staub * 0.6})`; for (const sx of [-1, 1]) { ellipse(18 + sx * (14 + (1 - kipp.staub) * 22), 14, 9 * kipp.staub + 3, 5 * kipp.staub + 2); ctx.fill(); } }
  ctx.translate(2, 17); ctx.rotate(kipp.winkel); ctx.translate(-2, -17);
  // Zwei steife Hinterbeine mit Hufen
  for (const bx of [-14, -6]) { ctx.fillStyle = '#2f2f2f'; ctx.fillRect(bx - 2.2, 4, 4.4, 13); ctx.fillStyle = '#121212'; ctx.fillRect(bx - 2.6, 15, 5.2, 3.5); }
  // Schwänzchen
  ctx.fillStyle = T.dunkel; ellipse(-25, -3, 6, 5); ctx.fill(); ctx.fillStyle = farbe; ellipse(-25, -4, 4.5, 4); ctx.fill();
  // Die halbe Wolle (nur die hintere Hälfte ist noch da)
  const halb = [[-14, 0, 12], [-5, -4, 12], [-8, 6, 11], [1, 3, 9]];
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; for (const [hx, hy, hr] of halb) { ellipse(hx, hy, hr + 2, hr + 2); ctx.fill(); }
  ctx.fillStyle = T.mittel; for (const [hx, hy, hr] of halb) { ellipse(hx, hy + 1.5, hr, hr); ctx.fill(); }
  ctx.fillStyle = farbe; for (const [hx, hy, hr] of halb) { ellipse(hx, hy - 0.5, hr - 1.2, hr - 1.2); ctx.fill(); }
  ctx.fillStyle = T.hell; for (const [hx, hy] of [[-15, -6], [-6, -10], [-1, -2]]) { ellipse(hx, hy, 2.6, 2); ctx.fill(); }
  // Bissrand: Zacken (abgebissen!) mit dunkler Wolle innen
  ctx.fillStyle = T.dunkel;
  ctx.beginPath(); ctx.moveTo(4, -14);
  for (let i = 0; i <= 8; i++) ctx.lineTo(i % 2 ? 11 : 5, -14 + i * 3.6);
  ctx.lineTo(1, 15); ctx.lineTo(1, -14); ctx.closePath(); ctx.fill();
  ctx.fillStyle = mischFarbe(T.dunkel.startsWith('#') ? T.dunkel : '#555555', '#000000', 0.35); ellipse(6, 0, 4, 11); ctx.fill();
  // 🦴 Knochen schaut raus
  ctx.save(); ctx.translate(14, -2); ctx.rotate(-0.25);
  ctx.fillStyle = '#f3ecd8'; ctx.strokeStyle = '#b9ad8f'; ctx.lineWidth = 1.5;
  ctx.fillRect(-8, -2.6, 16, 5.2); ctx.strokeRect(-8, -2.6, 16, 5.2);
  for (const sy of [-1, 1]) { ellipse(9, sy * 3, 4, 4); ctx.fill(); ctx.stroke(); }
  ctx.fillRect(-8, -2, 15, 4);
  ctx.restore();
  ctx.restore();
  text('❗', w.x, w.y - 30 + Math.sin(zeit * 5) * 3, 22);
}

function dreieck(x1, y1, x2, y2, x3, y3) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath(); ctx.fill();
}

function zeichneOrt(o) {
  const { x, y } = o;
  const f = o.farben || [];
  switch (o.bild) {
    case 'stall':
      ctx.fillStyle = f[0] || '#c0392b'; ctx.fillRect(x - 80, y - 150, 160, 100);
      ctx.fillStyle = f[1] || '#7b241c'; dreieck(x - 95, y - 150, x + 95, y - 150, x, y - 210);
      ctx.fillStyle = '#fff'; ctx.fillRect(x - 22, y - 102, 44, 52);
      ctx.fillStyle = '#5d2e0c'; ctx.fillRect(x - 18, y - 98, 36, 48);
      ctx.fillStyle = '#f4d03f'; ctx.fillRect(x + 45, y - 30, 44, 28);
      ctx.strokeStyle = '#b7950b'; ctx.lineWidth = 2; ctx.strokeRect(x + 45, y - 30, 44, 28);
      break;
    case 'muehle':
      ctx.fillStyle = '#e8d5b0';
      ctx.beginPath(); ctx.moveTo(x - 45, y - 50); ctx.lineTo(x + 45, y - 50); ctx.lineTo(x + 25, y - 190); ctx.lineTo(x - 25, y - 190); ctx.fill();
      ctx.fillStyle = '#6e4b2a'; ctx.fillRect(x - 12, y - 85, 24, 35);
      ctx.save(); ctx.translate(x, y - 180); ctx.rotate(zeit * 0.8);
      ctx.fillStyle = '#8d6e4c';
      for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.fillRect(-6, 0, 12, 75); }
      ctx.restore();
      ctx.fillStyle = '#444'; ellipse(x, y - 180, 7, 7); ctx.fill();
      break;
    case 'teich':
      ctx.fillStyle = f[0] || '#2e86c1'; ellipse(x, y - 105, 150, 70); ctx.fill();
      ctx.fillStyle = f[1] || '#5dade2'; ellipse(x - 20, y - 115, 110, 45); ctx.fill();
      if (!o.farben) {
        ctx.fillStyle = '#27ae60';
        ellipse(x + 50, y - 120, 14, 9); ctx.fill();
        ellipse(x - 70, y - 90, 12, 8); ctx.fill();
      } else {
        ctx.fillStyle = '#2e5f7a'; ellipse(x + 10, y - 95, 30, 14); ctx.fill();   // Loch im Eis
      }
      break;
    case 'scheune':
      ctx.fillStyle = f[0] || '#8e3b2f'; ctx.fillRect(x - 110, y - 180, 220, 130);
      ctx.fillStyle = f[1] || '#5b231b'; dreieck(x - 125, y - 180, x + 125, y - 180, x, y - 240);
      ctx.fillStyle = '#fff'; ctx.fillRect(x - 40, y - 130, 80, 80);
      ctx.strokeStyle = f[0] || '#8e3b2f'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(x - 36, y - 126); ctx.lineTo(x + 36, y - 54); ctx.moveTo(x + 36, y - 126); ctx.lineTo(x - 36, y - 54); ctx.stroke();
      break;
    case 'huehnerhaus': {   // 🐔 v71: Hühnerhaus auf Stelzen mit Hühnerleiter
      ctx.fillStyle = 'rgba(0,0,0,0.2)'; ellipse(x, y - 40, 110, 18); ctx.fill();
      ctx.fillStyle = '#6b4626'; for (const sx of [-70, 70]) ctx.fillRect(x + sx - 5, y - 95, 10, 55);   // Stelzen
      ctx.fillStyle = f[0] || '#e8c07a'; ctx.fillRect(x - 85, y - 175, 170, 85);
      ctx.strokeStyle = 'rgba(120,80,30,0.45)'; ctx.lineWidth = 2; ctx.beginPath(); for (let k = 1; k < 5; k++) { ctx.moveTo(x - 85, y - 175 + k * 17); ctx.lineTo(x + 85, y - 175 + k * 17); } ctx.stroke();   // Bretter
      ctx.fillStyle = f[1] || '#b5442e'; dreieck(x - 100, y - 175, x + 100, y - 175, x, y - 228);
      ctx.fillStyle = '#3a2412'; ctx.beginPath(); ctx.arc(x - 30, y - 110, 18, Math.PI, 0); ctx.lineTo(x - 12, y - 90); ctx.lineTo(x - 48, y - 90); ctx.fill();   // Tür
      ctx.fillStyle = '#ffe28a'; ctx.fillRect(x + 25, y - 155, 36, 26); ctx.strokeStyle = '#6b4626'; ctx.lineWidth = 3; ctx.strokeRect(x + 25, y - 155, 36, 26);   // Fenster
      ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x - 48, y - 90); ctx.lineTo(x - 95, y - 30); ctx.stroke();   // Hühnerleiter
      ctx.lineWidth = 2; ctx.beginPath(); for (let k = 1; k < 5; k++) { const lx = x - 48 - k * 9.4, ly = y - 90 + k * 12; ctx.moveTo(lx - 5, ly - 3); ctx.lineTo(lx + 5, ly + 3); } ctx.stroke();
      ctx.fillStyle = '#f2e9d8'; for (let k = 0; k < 4; k++) { ellipse(x + 40 + k * 16, y - 30 + (k % 2) * 6, 5, 6.5); ctx.fill(); }   // Eier im Nest
      ctx.fillStyle = '#c9a04a'; ellipse(x + 64, y - 24, 38, 9); ctx.fill();
      ctx.fillStyle = '#f2e9d8'; for (let k = 0; k < 3; k++) { ellipse(x + 48 + k * 14, y - 30, 5, 6.5); ctx.fill(); }
      break;
    }
    case 'labor': {   // 🔬 v78: Forschungslabor mit Reagenzgläsern, Mikroskop und blubberndem Glas
      ctx.fillStyle = 'rgba(0,0,0,0.2)'; ellipse(x, y - 30, 120, 14); ctx.fill();
      ctx.fillStyle = '#d8dee8'; ctx.fillRect(x - 110, y - 90, 220, 14); ctx.fillStyle = '#9aa4b5'; ctx.fillRect(x - 104, y - 76, 10, 46); ctx.fillRect(x + 94, y - 76, 10, 46);   // Tisch
      ctx.fillStyle = '#3f5468'; ctx.fillRect(x - 90, y - 210, 180, 90); ctx.fillStyle = '#0b2a3a'; ctx.fillRect(x - 82, y - 202, 164, 74);   // Bildschirm
      ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 2; ctx.beginPath(); for (let k = 0; k <= 160; k += 4) { const yy = y - 165 + Math.sin(k * 0.12 + zeit * 3) * 14 * Math.sin(k * 0.03); k ? ctx.lineTo(x - 80 + k, yy) : ctx.moveTo(x - 80, yy); } ctx.stroke();
      text('🧬', x + 60, y - 182, 18, '#fff', 'center', false);
      for (let k = 0; k < 4; k++) { const f = ['#ff6b9d', '#4ade80', '#ffd166', '#4dabf7'][k]; ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect(x - 96 + k * 14, y - 124, 8, 34); ctx.fillStyle = f; ctx.fillRect(x - 96 + k * 14, y - 110, 8, 20); }   // Reagenzgläser
      ctx.fillStyle = '#2b3242'; ctx.fillRect(x + 50, y - 96, 30, 6); ctx.fillRect(x + 62, y - 130, 6, 34); ctx.save(); ctx.translate(x + 70, y - 128); ctx.rotate(0.5); ctx.fillRect(-4, -22, 9, 26); ctx.restore();   // Mikroskop
      ctx.fillStyle = 'rgba(160,255,200,0.6)'; ctx.beginPath(); ctx.arc(x, y - 106, 14, 0, 7); ctx.fill(); ctx.fillRect(x - 4, y - 132, 8, 16);   // Kolben
      for (let k = 0; k < 3; k++) { const p = (zeit + k / 3) % 1; ctx.fillStyle = `rgba(200,255,220,${1 - p})`; ellipse(x + Math.sin(k * 2 + zeit) * 3, y - 134 - p * 30, 2 + p * 3, 2 + p * 3); ctx.fill(); }
      break;
    }
    case 'seegras': {   // 🌿 v78: Seegrasfarm – Beete mit wogendem Seegras
      ctx.fillStyle = 'rgba(0,0,0,0.2)'; ellipse(x, y - 30, 130, 16); ctx.fill();
      for (let r = 0; r < 3; r++) {
        ctx.fillStyle = '#c2b28a'; ctx.fillRect(x - 120, y - 140 + r * 38, 240, 26); ctx.strokeStyle = '#8a7a5a'; ctx.lineWidth = 2; ctx.strokeRect(x - 120, y - 140 + r * 38, 240, 26);
        for (let k = 0; k < 10; k++) {
          const bx = x - 110 + k * 24, by = y - 124 + r * 38, wog = Math.sin(zeit * 1.6 + k * 0.7 + r) * 7;
          ctx.strokeStyle = k % 2 ? '#2f8a4a' : '#4caf50'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(bx + wog, by - 18, bx + wog * 1.6, by - 34); ctx.stroke();
        }
      }
      ctx.lineCap = 'butt';
      ctx.fillStyle = '#9aa4b5'; ctx.fillRect(x + 100, y - 170, 8, 40); ctx.fillStyle = '#7dd8ff'; ellipse(x + 104, y - 172, 8, 5); ctx.fill();   // Wasserdüse
      break;
    }
    case 'wasserfall': {   // 💦 v77: Wasserfall aus dem Felsen mit Becken und Regenbogen
      ctx.fillStyle = '#3b3634'; ctx.beginPath(); ctx.moveTo(x - 110, y - 40); ctx.lineTo(x - 90, y - 230); ctx.lineTo(x - 30, y - 250); ctx.lineTo(x + 40, y - 245); ctx.lineTo(x + 100, y - 220); ctx.lineTo(x + 115, y - 40); ctx.fill();
      ctx.fillStyle = '#4a4442'; ctx.beginPath(); ctx.moveTo(x - 90, y - 230); ctx.lineTo(x - 30, y - 250); ctx.lineTo(x + 40, y - 245); ctx.lineTo(x + 30, y - 225); ctx.lineTo(x - 60, y - 215); ctx.fill();
      ctx.fillStyle = '#3f8a2f'; for (const [mx, my] of [[-85, -200], [80, -190], [-95, -120], [95, -100]]) { ellipse(x + mx, y + my, 16, 10); ctx.fill(); }
      ctx.fillStyle = '#4fb0e6'; ctx.fillRect(x - 30, y - 230, 60, 180);   // fallendes Wasser
      ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2; ctx.beginPath();
      for (let k = -24; k <= 24; k += 8) { const v = (zeit * 120 + k * 13) % 40; for (let yy = -230 + v; yy < -60; yy += 40) { ctx.moveTo(x + k, y + yy); ctx.lineTo(x + k, y + yy + 16); } }
      ctx.stroke();
      ctx.fillStyle = '#2f8fcc'; ellipse(x, y - 40, 95, 26); ctx.fill(); ctx.fillStyle = '#4fb0e6'; ellipse(x, y - 42, 80, 18); ctx.fill();
      for (let k = 0; k < 6; k++) { const p = (zeit * 1.5 + k / 6) % 1; ctx.fillStyle = `rgba(255,255,255,${0.7 * (1 - p)})`; ellipse(x - 25 + k * 10, y - 50 - p * 14, 4 + p * 6, 3 + p * 4); ctx.fill(); }   // Gischt
      ctx.lineWidth = 3; ['#ff4d4d', '#ffd166', '#7be08a', '#4dabf7'].forEach((f, i) => { ctx.strokeStyle = f + '88'; ctx.beginPath(); ctx.arc(x + 40, y - 40, 60 - i * 4, Math.PI * 1.1, Math.PI * 1.6); ctx.stroke(); });   // Regenbogen
      break;
    }
    case 'ausgrabung': {   // 🦴 v77: Dino-Skelett in der Grube mit Werkzeug
      ctx.fillStyle = '#8a6a4a'; ellipse(x, y - 60, 120, 50); ctx.fill();
      ctx.fillStyle = '#6b5035'; ellipse(x, y - 56, 104, 40); ctx.fill();
      ctx.strokeStyle = '#f0c040'; ctx.lineWidth = 2; ctx.setLineDash([8, 6]); ctx.strokeRect(x - 115, y - 115, 230, 105); ctx.setLineDash([]);   // Absperrband
      ctx.fillStyle = '#efe6d2'; ctx.strokeStyle = '#b5a888'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(x - 50, y - 70, 22, 14, -0.2, 0, 7); ctx.fill(); ctx.stroke();   // Schädel
      ctx.fillStyle = '#3a2c1e'; ellipse(x - 56, y - 73, 4, 4); ctx.fill(); ctx.fillStyle = '#efe6d2';
      for (let k = 0; k < 4; k++) { ctx.fillRect(x - 68 + k * 5, y - 60, 3, 5); }   // Zähne
      for (let k = 0; k < 8; k++) { ctx.beginPath(); ctx.ellipse(x - 22 + k * 11, y - 64 + Math.sin(k * 0.6) * 3, 5, 4, 0, 0, 7); ctx.fill(); ctx.stroke(); }   // Wirbelsäule
      for (let k = 0; k < 4; k++) { ctx.strokeStyle = '#efe6d2'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x + k * 12, y - 52, 14, 0.2, Math.PI - 0.2); ctx.stroke(); }   // Rippen
      ctx.strokeStyle = '#8a5a2e'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x + 80, y - 30); ctx.lineTo(x + 100, y - 100); ctx.stroke(); ctx.fillStyle = '#9aa4b5'; ctx.fillRect(x + 92, y - 112, 18, 12);   // Schaufel
      ctx.fillStyle = '#c9925a'; ctx.fillRect(x - 110, y - 32, 30, 18); ctx.fillStyle = '#f5f0e0'; ctx.fillRect(x - 106, y - 28, 10, 8);   // Kiste
      break;
    }
    case 'teleskop': {   // 🔭 v76: Sternwarte mit großem Teleskop und Fenster ins All
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; ellipse(x, y - 30, 110, 16); ctx.fill();
      ctx.fillStyle = '#0a0e24'; ctx.fillRect(x - 110, y - 230, 220, 90);   // großes Fenster
      for (let k = 0; k < 18; k++) { const tw = 0.5 + Math.sin(zeit * 2 + k) * 0.5; ctx.fillStyle = `rgba(255,255,255,${0.4 + tw * 0.6})`; ctx.fillRect(x - 106 + fester(k, 1) * 212, y - 226 + fester(1, k) * 82, 2, 2); }
      ctx.fillStyle = '#c87adf'; ellipse(x + 60, y - 200, 14, 14); ctx.fill(); ctx.strokeStyle = '#e8c0ff'; ctx.lineWidth = 2; ellipse(x + 60, y - 200, 24, 6); ctx.stroke();   // Ringplanet
      ctx.strokeStyle = '#4a5262'; ctx.lineWidth = 8; ctx.strokeRect(x - 110, y - 230, 220, 90);
      ctx.fillStyle = '#3a4252'; ctx.fillRect(x - 16, y - 90, 32, 60); ctx.fillRect(x - 40, y - 36, 80, 8);   // Ständer
      ctx.save(); ctx.translate(x, y - 95); ctx.rotate(-0.55 + Math.sin(zeit * 0.4) * 0.12);
      ctx.fillStyle = '#d8dee8'; ctx.fillRect(-30, -14, 110, 28); ctx.fillStyle = '#9aa4b5'; ctx.fillRect(78, -18, 14, 36);
      ctx.fillStyle = '#2b3242'; ctx.fillRect(-48, -8, 20, 16); ctx.fillStyle = '#4dabf7'; ellipse(92, 0, 3, 15); ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#2b3242'; ellipse(x, y - 95, 12, 12); ctx.fill();
      break;
    }
    case 'wrack': {   // 🏴‍☠️ v75: Gestrandetes Piratenschiff mit gebrochenem Mast und Kisten
      ctx.fillStyle = 'rgba(0,0,0,0.18)'; ellipse(x, y - 30, 130, 18); ctx.fill();
      ctx.save(); ctx.translate(x, y - 70); ctx.rotate(-0.12);
      ctx.fillStyle = '#5d3a1e'; ctx.beginPath(); ctx.moveTo(-125, -45); ctx.lineTo(115, -45); ctx.lineTo(90, 35); ctx.lineTo(-100, 35); ctx.closePath(); ctx.fill();
      for (let k = 0; k < 4; k++) { ctx.fillStyle = k % 2 ? '#6e4423' : '#7a4a26'; ctx.fillRect(-118 + k * 2, -40 + k * 18, 226 - k * 8, 14); }
      ctx.fillStyle = '#2b1a0e'; ctx.beginPath(); ctx.moveTo(10, -10); ctx.lineTo(45, -18); ctx.lineTo(55, 15); ctx.lineTo(20, 28); ctx.closePath(); ctx.fill();   // Loch im Rumpf
      ctx.fillStyle = '#3a2412'; for (const kx of [-70, -30]) { ellipse(kx, -5, 7, 7); ctx.fill(); }   // Kanonenluken
      ctx.fillStyle = '#6b4626'; ctx.fillRect(-12, -150, 10, 108);   // Mast
      ctx.save(); ctx.translate(-7, -150); ctx.rotate(0.9); ctx.fillRect(-4, -60, 8, 60); ctx.restore();   // abgebrochene Spitze
      ctx.fillStyle = '#e8e0c8'; ctx.beginPath(); ctx.moveTo(-2, -140); ctx.quadraticCurveTo(50, -110, 30, -60); ctx.lineTo(-2, -60); ctx.fill();   // zerrissenes Segel
      ctx.fillStyle = '#222'; ctx.fillRect(-2, -150, 30, 18); text('☠', 13, -136, 14, '#fff', 'center', false);
      ctx.restore();
      for (const [kx, kf] of [[-95, '#c0392b'], [-60, '#2980b9'], [80, '#27ae60']]) { ctx.fillStyle = kf; ctx.fillRect(x + kx - 14, y - 40, 28, 26); ctx.strokeStyle = '#3a2412'; ctx.lineWidth = 2; ctx.strokeRect(x + kx - 14, y - 40, 28, 26); ctx.beginPath(); ctx.moveTo(x + kx - 14, y - 27); ctx.lineTo(x + kx + 14, y - 27); ctx.stroke(); }
      break;
    }
    case 'bananen': {   // 🍌 v75: Bananenstand mit Bananenstauden
      ctx.fillStyle = 'rgba(0,0,0,0.18)'; ellipse(x, y - 30, 120, 14); ctx.fill();
      for (const sx of [-80, 80]) {   // Bananenstauden
        ctx.fillStyle = '#7a5a2e'; ctx.fillRect(x + sx - 5, y - 150, 10, 120);
        for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + (k - 2.5) * 0.5 + Math.sin(zeit * 1.5 + k) * 0.05; ctx.strokeStyle = '#3f8a2f'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x + sx, y - 150); ctx.quadraticCurveTo(x + sx + Math.cos(a) * 40, y - 150 + Math.sin(a) * 40 - 10, x + sx + Math.cos(a) * 60, y - 150 + Math.sin(a) * 60 + 15); ctx.stroke(); }
        ctx.lineCap = 'butt';
        for (let k = 0; k < 5; k++) { ctx.fillStyle = '#ffd23f'; ellipse(x + sx - 8 + (k % 3) * 8, y - 128 + Math.floor(k / 3) * 10, 4, 8); ctx.fill(); }
      }
      ctx.fillStyle = '#c9925a'; ctx.fillRect(x - 55, y - 80, 110, 50);   // Stand
      ctx.fillStyle = '#a8743e'; ctx.fillRect(x - 60, y - 86, 120, 10);
      ctx.strokeStyle = '#8a5a2e'; ctx.lineWidth = 2; for (let k = -40; k <= 40; k += 20) { ctx.beginPath(); ctx.moveTo(x + k, y - 76); ctx.lineTo(x + k, y - 30); ctx.stroke(); }
      for (let k = 0; k < 4; k++) { ctx.fillStyle = '#ffd23f'; ctx.save(); ctx.translate(x - 36 + k * 24, y - 94); ctx.rotate(0.4); ellipse(0, 0, 11, 5); ctx.fill(); ctx.restore(); }
      ctx.fillStyle = '#ff6b6b'; ctx.fillRect(x - 60, y - 140, 120, 14); ctx.fillStyle = '#fff'; for (let k = 0; k < 6; k++) ctx.fillRect(x - 60 + k * 20, y - 140, 10, 14);   // Markise
      ctx.fillStyle = '#6b4626'; ctx.fillRect(x - 58, y - 126, 4, 46); ctx.fillRect(x + 54, y - 126, 4, 46);
      break;
    }
    case 'holzhuette': {   // 🪵 v74: Blockhütte mit Schneedach, Schornstein-Rauch und Axt im Hackklotz
      ctx.fillStyle = 'rgba(0,0,0,0.18)'; ellipse(x, y - 30, 120, 16); ctx.fill();
      ctx.fillStyle = '#7a4a26'; ctx.fillRect(x - 95, y - 160, 190, 125);
      for (let k = 0; k < 6; k++) { ctx.fillStyle = k % 2 ? '#8a5a2e' : '#6e4220'; ctx.fillRect(x - 100, y - 158 + k * 21, 200, 17); ctx.fillStyle = '#c9925a'; ellipse(x - 100, y - 149 + k * 21, 6, 8); ctx.fill(); ellipse(x + 100, y - 149 + k * 21, 6, 8); ctx.fill(); }   // Baumstämme
      ctx.fillStyle = '#5d3a1e'; dreieck(x - 118, y - 160, x + 118, y - 160, x, y - 225);
      ctx.fillStyle = '#ffffff'; dreieck(x - 112, y - 163, x + 112, y - 163, x, y - 222); ctx.fillRect(x - 118, y - 166, 236, 7);
      ctx.fillStyle = '#7a4a3a'; ctx.fillRect(x + 45, y - 228, 20, 40); ctx.fillStyle = '#fff'; ctx.fillRect(x + 42, y - 232, 26, 6);
      for (let i = 0; i < 4; i++) { const p = (zeit * 0.4 + i / 4) % 1; ctx.fillStyle = `rgba(220,225,235,${0.55 * (1 - p)})`; ellipse(x + 55 + p * 22, y - 240 - p * 70, 7 + p * 12, 6 + p * 10); ctx.fill(); }
      ctx.fillStyle = '#3a2412'; ctx.fillRect(x - 22, y - 95, 44, 60);
      ctx.fillStyle = '#ffd66e'; ctx.fillRect(x + 35, y - 125, 36, 28); ctx.strokeStyle = '#3a2412'; ctx.lineWidth = 3; ctx.strokeRect(x + 35, y - 125, 36, 28);
      ctx.fillStyle = '#8a5a2e'; ellipse(x - 60, y - 22, 16, 8); ctx.fill(); ctx.fillStyle = '#c9925a'; ellipse(x - 60, y - 26, 14, 6); ctx.fill();   // Hackklotz
      ctx.save(); ctx.translate(x - 58, y - 30); ctx.rotate(-0.5); ctx.fillStyle = '#8a5a2e'; ctx.fillRect(-2, -26, 4, 26); ctx.fillStyle = '#9aa4b5'; ctx.fillRect(-2, -28, 12, 8); ctx.restore();
      break;
    }
    case 'marktstand': {   // 🎄 v74: Weihnachtsmarkt-Bude mit Lichterkette und dampfendem Punsch
      ctx.fillStyle = 'rgba(0,0,0,0.18)'; ellipse(x, y - 30, 115, 14); ctx.fill();
      ctx.fillStyle = '#8a3a2a'; ctx.fillRect(x - 100, y - 150, 200, 115);
      ctx.fillStyle = '#5d2a1e'; ctx.fillRect(x - 100, y - 150, 200, 14);
      ctx.fillStyle = '#c9925a'; ctx.fillRect(x - 108, y - 72, 216, 16);   // Theke
      ctx.fillStyle = '#2b1a12'; ctx.fillRect(x - 90, y - 136, 180, 64);   // innen dunkel
      for (let k = 0; k < 5; k++) { ctx.fillStyle = '#e8e2d4'; ctx.fillRect(x - 80 + k * 34, y - 86, 14, 14); const p = (zeit * 0.8 + k * 0.3) % 1; ctx.fillStyle = `rgba(255,255,255,${0.6 * (1 - p)})`; ellipse(x - 73 + k * 34, y - 92 - p * 26, 3 + p * 4, 3 + p * 4); ctx.fill(); }   // Tassen mit Dampf
      ctx.fillStyle = '#b5442e'; dreieck(x - 120, y - 150, x + 120, y - 150, x, y - 205);
      ctx.fillStyle = '#ffffff'; dreieck(x - 112, y - 153, x + 112, y - 153, x, y - 201);
      for (let k = 0; k < 9; k++) { const an = Math.sin(zeit * 5 + k * 1.3) > -0.2; ctx.fillStyle = an ? ['#ff4d4d', '#ffd166', '#4dabf7', '#7be08a'][k % 4] : '#555'; ellipse(x - 100 + k * 25, y - 140 + Math.sin(k * 1.1) * 4, 4, 4); ctx.fill(); }   // Lichterkette
      text('PUNSCH', x, y - 172, 16, '#ffd166', 'center', false);
      ctx.fillStyle = '#d63a3a'; ctx.fillRect(x + 70, y - 52, 30, 22); ctx.fillStyle = '#ffd23f'; ctx.fillRect(x + 83, y - 52, 4, 22);   // Geschenk
      break;
    }
    case 'obstgarten': {   // 🍎 v71: Apfelbäume, Leiter und Obstkisten
      for (const [bx, by, br] of [[-80, -110, 46], [70, -125, 50], [0, -170, 40]]) {
        ctx.fillStyle = 'rgba(0,0,0,0.18)'; ellipse(x + bx, y + by + br + 10, br, 10); ctx.fill();
        ctx.fillStyle = '#6b4626'; ctx.fillRect(x + bx - 7, y + by, 14, br + 10);
        ctx.fillStyle = '#2f7d2a'; ellipse(x + bx, y + by - 10, br, br * 0.85); ctx.fill();
        ctx.fillStyle = '#47a33c'; ellipse(x + bx - br * 0.3, y + by - br * 0.4, br * 0.5, br * 0.4); ctx.fill();
        ctx.fillStyle = '#e8322a'; for (let k = 0; k < 6; k++) { ellipse(x + bx - br * 0.7 + fester(bx, k) * br * 1.4, y + by - br * 0.6 + fester(k, by) * br, 5, 5); ctx.fill(); }
      }
      ctx.strokeStyle = '#a07040'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x + 20, y - 20); ctx.lineTo(x + 45, y - 150); ctx.moveTo(x + 40, y - 20); ctx.lineTo(x + 63, y - 145); ctx.stroke();   // Leiter
      ctx.lineWidth = 3; ctx.beginPath(); for (let k = 1; k < 6; k++) { ctx.moveTo(x + 20 + k * 4.2, y - 20 - k * 21.6); ctx.lineTo(x + 40 + k * 3.9, y - 20 - k * 21); } ctx.stroke();
      ctx.fillStyle = '#b5864a'; ctx.fillRect(x - 70, y - 40, 50, 30); ctx.fillStyle = '#e8322a'; for (let k = 0; k < 4; k++) { ellipse(x - 62 + k * 11, y - 42, 6, 6); ctx.fill(); }
      ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 2; ctx.strokeRect(x - 70, y - 40, 50, 30);
      break;
    }
    case 'wiese':
      ctx.fillStyle = '#3d8b37'; ellipse(x, y - 80, 140, 45); ctx.fill();
      for (let i = 0; i < 30; i++) {
        const w = i * 2.4, r = 20 + (i * 37) % 100;
        ctx.fillStyle = ['#ff6fb5', '#ffd166', '#fff', '#c9a0ff'][i % 4];
        ellipse(x + Math.cos(w) * r * 1.2, y - 80 + Math.sin(w) * r * 0.35, 5, 5); ctx.fill();
      }
      text('🪣', x + 40, y - 10, 24, '#fff', 'center', false);
      break;
    case 'garten':
      ctx.fillStyle = '#7a5230'; ctx.fillRect(x - 120, y - 180, 240, 120);
      for (let r = 0; r < 3; r++) {
        for (let k = 0; k < 7; k++) {
          const gx = x - 100 + k * 33, gy = y - 155 + r * 38;
          ctx.fillStyle = '#e67e22'; dreieck(gx - 5, gy, gx + 5, gy, gx, gy + 14);
          ctx.fillStyle = '#27ae60'; ctx.fillRect(gx - 4, gy - 7, 8, 7);
        }
      }
      ctx.strokeStyle = '#d4ac6e'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(x - 130, y - 50); ctx.lineTo(x - 20, y - 50); ctx.moveTo(x + 10, y - 40); ctx.lineTo(x + 130, y - 55); ctx.stroke();
      break;
    case 'krippe':
      ctx.fillStyle = '#6b4f3a';
      ctx.fillRect(x - 85, y - 150, 8, 100); ctx.fillRect(x + 77, y - 150, 8, 100);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 100, y - 160, 200, 18);   // Dach mit Schnee
      ctx.fillStyle = '#8d6e4c'; ctx.fillRect(x - 100, y - 145, 200, 6);
      ctx.fillStyle = '#8d6e4c'; ctx.fillRect(x - 65, y - 85, 130, 35);
      ctx.fillStyle = '#e9c46a'; ellipse(x, y - 88, 62, 12); ctx.fill();
      break;
    case 'iglu':
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(x, y - 45, 95, Math.PI, 0); ctx.fill();
      ctx.strokeStyle = '#c5d8e8'; ctx.lineWidth = 2;
      for (let r = 1; r < 4; r++) { ctx.beginPath(); ctx.arc(x, y - 45, 95, Math.PI, 0); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - 95, y - 45 - r * 25); ctx.lineTo(x + 95, y - 45 - r * 25); ctx.stroke(); }
      ctx.fillStyle = '#35556b';
      ctx.beginPath(); ctx.arc(x, y - 45, 30, Math.PI, 0); ctx.fill();
      break;
    case 'glashaus':
      ctx.fillStyle = '#3d8b37'; ctx.fillRect(x - 100, y - 100, 200, 40);
      for (let i = 0; i < 12; i++) {
        ctx.fillStyle = ['#ff6fb5', '#ffd166', '#c9a0ff'][i % 3];
        ellipse(x - 85 + i * 15, y - 85 + (i % 2) * 12, 5, 5); ctx.fill();
      }
      ctx.fillStyle = 'rgba(200,240,255,0.45)';
      ctx.fillRect(x - 110, y - 190, 220, 130);
      dreieck(x - 120, y - 190, x + 120, y - 190, x, y - 210);
      ctx.strokeStyle = '#8fb3c7'; ctx.lineWidth = 3;
      ctx.strokeRect(x - 110, y - 190, 220, 130);
      for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x - 110 + i * 55, y - 190); ctx.lineTo(x - 110 + i * 55, y - 60); ctx.stroke(); }
      break;
    case 'brunnen':
      ctx.fillStyle = '#6e4b2a';
      ctx.fillRect(x - 55, y - 160, 8, 95); ctx.fillRect(x + 47, y - 160, 8, 95);
      ctx.fillStyle = '#c0392b'; dreieck(x - 70, y - 155, x + 70, y - 155, x, y - 195);
      ctx.fillStyle = '#9e9e9e'; ellipse(x, y - 65, 60, 26); ctx.fill();
      ctx.fillStyle = '#3b82f6'; ellipse(x, y - 68, 45, 16); ctx.fill();
      ctx.strokeStyle = '#444'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x, y - 155); ctx.lineTo(x, y - 100); ctx.stroke();
      ctx.fillStyle = '#8d6e4c'; ctx.fillRect(x - 9, y - 105, 18, 14);
      break;
    case 'leuchtturm': {
      // Lichtstrahl
      ctx.save(); ctx.translate(x, y - 240); ctx.rotate(zeit);
      ctx.fillStyle = 'rgba(255,240,150,0.25)'; dreieck(0, 0, 420, -45, 420, 45);
      ctx.restore();
      for (let i = 0; i < 5; i++) {
        const y1 = y - 50 - i * 36, y2 = y1 - 36;
        const b1 = 38 - i * 3.5, b2 = 38 - (i + 1) * 3.5;
        ctx.fillStyle = i % 2 ? '#ffffff' : '#e74c3c';
        ctx.beginPath(); ctx.moveTo(x - b1, y1); ctx.lineTo(x + b1, y1); ctx.lineTo(x + b2, y2); ctx.lineTo(x - b2, y2); ctx.fill();
      }
      ctx.fillStyle = '#ffe680'; ctx.fillRect(x - 20, y - 258, 40, 28);
      ctx.fillStyle = '#c0392b'; dreieck(x - 26, y - 258, x + 26, y - 258, x, y - 282);
      break;
    }
    case 'boot':
      ctx.fillStyle = '#3a9ad9'; ellipse(x, y - 150, 160, 75); ctx.fill();
      ctx.fillStyle = '#a0703c'; ctx.fillRect(x - 35, y - 210, 70, 160);
      ctx.strokeStyle = '#7a5230'; ctx.lineWidth = 2;
      for (let i = 1; i < 8; i++) { ctx.beginPath(); ctx.moveTo(x - 35, y - 210 + i * 20); ctx.lineTo(x + 35, y - 210 + i * 20); ctx.stroke(); }
      ctx.fillStyle = '#8d4f2a';
      ctx.beginPath(); ctx.moveTo(x + 50, y - 180); ctx.lineTo(x + 130, y - 180); ctx.lineTo(x + 115, y - 150); ctx.lineTo(x + 62, y - 150); ctx.fill();
      ctx.strokeStyle = '#444'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + 90, y - 180); ctx.lineTo(x + 90, y - 235); ctx.stroke();
      ctx.fillStyle = '#fff'; dreieck(x + 92, y - 232, x + 92, y - 185, x + 125, y - 190);
      break;
    // ===== 🚀 Raumschiff-Orte =====
    case 'kantine':
      ctx.fillStyle = '#9aa4b5'; rundesRechteck(x - 100, y - 170, 200, 115, 12); ctx.fill();
      ctx.fillStyle = '#2b3242'; rundesRechteck(x - 85, y - 158, 170, 40, 8); ctx.fill();
      text('🍽️ HEU-O-MAT', x, y - 138, 15, '#7df9ff', 'center', false);
      ctx.fillStyle = '#c9d2df'; ctx.fillRect(x - 95, y - 70, 190, 14);   // Theke
      ctx.fillStyle = '#f4d03f'; for (let i = 0; i < 3; i++) { ellipse(x - 50 + i * 50, y - 85, 18, 10); ctx.fill(); }   // Heu-Teller
      ctx.fillStyle = '#5b6474'; for (const s of [-1, 1]) { ctx.fillRect(x + s * 70 - 3, y - 56, 6, 16); ellipse(x + s * 70, y - 38, 14, 6); ctx.fill(); }
      break;
    case 'reaktor': {
      ctx.fillStyle = '#3a4150'; ctx.fillRect(x - 60, y - 70, 120, 20);
      ctx.fillStyle = '#9aa4b5'; ctx.fillRect(x - 40, y - 200, 80, 135);
      const puls = 0.6 + Math.sin(zeit * 4) * 0.4;
      const g = ctx.createRadialGradient(x, y - 135, 5, x, y - 135, 60);
      g.addColorStop(0, `rgba(120,255,200,${0.9 * puls})`); g.addColorStop(1, 'rgba(120,255,200,0)');
      ctx.fillStyle = g; ellipse(x, y - 135, 60, 60); ctx.fill();
      ctx.fillStyle = '#4dffb5'; ctx.fillRect(x - 22, y - 185, 44, 100);
      ctx.strokeStyle = '#5b6474'; ctx.lineWidth = 4;
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x - 40, y - 180 + i * 28); ctx.lineTo(x + 40, y - 180 + i * 28); ctx.stroke(); }
      ctx.fillStyle = '#c0392b'; dreieck(x - 50, y - 200, x + 50, y - 200, x, y - 228);
      break;
    }
    case 'tank':
      ctx.fillStyle = '#9aa4b5'; rundesRechteck(x - 70, y - 210, 140, 160, 30); ctx.fill();
      ctx.fillStyle = '#1b4f7a'; rundesRechteck(x - 55, y - 195, 110, 130, 22); ctx.fill();
      ctx.fillStyle = '#3ba3ff'; rundesRechteck(x - 55, y - 150 + Math.sin(zeit * 2) * 4, 110, 85, 22); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      for (let i = 0; i < 4; i++) { ellipse(x - 30 + i * 20, y - 80 - ((zeit * 40 + i * 37) % 70), 4, 4); ctx.fill(); }   // Blubberblasen
      ctx.fillStyle = '#5b6474'; ctx.fillRect(x + 60, y - 90, 50, 10); ctx.fillRect(x + 100, y - 90, 10, 40);   // Rohr
      break;
    case 'fracht':
      ctx.fillStyle = '#2b3242'; ctx.fillRect(x - 115, y - 190, 230, 140);
      ctx.strokeStyle = '#f1c40f'; ctx.lineWidth = 6; ctx.setLineDash([14, 10]);
      ctx.strokeRect(x - 112, y - 187, 224, 134); ctx.setLineDash([]);
      for (const [dx, dy, f] of [[-70, -95, '#e0a030'], [-20, -95, '#4a90d9'], [-45, -140, '#9b59b6'], [45, -95, '#3fb37f']]) {
        ctx.fillStyle = f; ctx.fillRect(x + dx - 22, y + dy - 22, 44, 44);
        ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 3; ctx.strokeRect(x + dx - 22, y + dy - 22, 44, 44);
      }
      ctx.fillStyle = '#fff'; ellipse(x + 75, y - 140, 16, 13); ctx.fill(); ellipse(x + 92, y - 130, 12, 10); ctx.fill();   // Wollknäuel
      break;
    case 'kuppel':
      ctx.fillStyle = '#3d8b37'; ellipse(x, y - 70, 120, 26); ctx.fill();
      for (let i = 0; i < 12; i++) {
        ctx.strokeStyle = '#2e7d32'; ctx.lineWidth = 3;
        const px = x - 90 + i * 16, ph = 30 + (i * 23) % 40;
        ctx.beginPath(); ctx.moveTo(px, y - 70); ctx.lineTo(px, y - 70 - ph); ctx.stroke();
        ctx.fillStyle = ['#ff6fb5', '#ffd166', '#c9a0ff', '#7df9ff'][i % 4]; ellipse(px, y - 72 - ph, 7, 7); ctx.fill();
      }
      ctx.fillStyle = 'rgba(160,230,255,0.28)';
      ctx.beginPath(); ctx.arc(x, y - 70, 125, Math.PI, 0); ctx.fill();
      ctx.strokeStyle = '#b8e8ff'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(x, y - 70, 125, Math.PI, 0); ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y - 70, 125, Math.PI * 1.25, Math.PI * 1.75); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.5)'; ellipse(x - 60, y - 150, 14, 6); ctx.fill();   // Glanz
      break;
    case 'cockpit': {
      ctx.fillStyle = KARTE.tiefsee ? '#0a4a7a' : '#05060f'; ctx.beginPath(); ctx.moveTo(x - 110, y - 120); ctx.lineTo(x - 80, y - 195); ctx.lineTo(x + 80, y - 195); ctx.lineTo(x + 110, y - 120); ctx.fill();   // Fenster ins All (🌊 ins Meer)
      if (KARTE.tiefsee) for (let i = 0; i < 3; i++) zeichneFischchen(x - 70 + ((i * 53 + zeit * 25) % 140), y - 180 + i * 20, 1, FISCH_FARBEN[i], 0.9);
      else { ctx.fillStyle = '#fff'; for (let i = 0; i < 14; i++) ctx.fillRect(x - 80 + ((i * 53 + zeit * 30) % 160), y - 185 + (i * 29) % 60, 2, 2); }
      ctx.strokeStyle = '#9aa4b5'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x - 110, y - 120); ctx.lineTo(x - 80, y - 195); ctx.lineTo(x + 80, y - 195); ctx.lineTo(x + 110, y - 120); ctx.closePath(); ctx.stroke();
      ctx.fillStyle = '#3a4150'; ctx.fillRect(x - 110, y - 118, 220, 60);   // Steuerpult
      for (let i = 0; i < 8; i++) { ctx.fillStyle = ['#ff6b6b', '#4ade80', '#ffd166', '#7df9ff'][i % 4]; if ((Math.floor(zeit * 3) + i) % 3) { ellipse(x - 90 + i * 26, y - 100, 6, 6); ctx.fill(); } }
      ctx.strokeStyle = '#ddd'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y - 72, 14, Math.PI, 0); ctx.stroke();   // Steuerrad
      break;
    }
    // ===== 🌋 Vulkaninsel-Orte =====
    case 'vulkan': {
      ctx.fillStyle = '#4a3530'; ctx.beginPath(); ctx.moveTo(x - 130, y - 50); ctx.lineTo(x - 35, y - 215); ctx.lineTo(x + 35, y - 215); ctx.lineTo(x + 130, y - 50); ctx.fill();
      ctx.fillStyle = '#5e4640'; ctx.beginPath(); ctx.moveTo(x - 130, y - 50); ctx.lineTo(x - 35, y - 215); ctx.lineTo(x - 12, y - 215); ctx.lineTo(x - 60, y - 50); ctx.fill();
      const puls = 0.55 + Math.sin(zeit * 3) * 0.3;
      const gl = ctx.createRadialGradient(x, y - 218, 5, x, y - 218, 80);
      gl.addColorStop(0, `rgba(255,140,40,${puls})`); gl.addColorStop(1, 'rgba(255,140,40,0)');
      ctx.fillStyle = gl; ellipse(x, y - 218, 80, 80); ctx.fill();
      ctx.fillStyle = '#ff7a1f'; ellipse(x, y - 214, 34, 8); ctx.fill();
      ctx.fillStyle = '#ffd23f'; ellipse(x - 6, y - 215, 16, 4); ctx.fill();
      ctx.strokeStyle = '#ff5a1f'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round';   // Lava läuft runter
      ctx.beginPath(); ctx.moveTo(x - 14, y - 210); ctx.lineTo(x - 30, y - 160); ctx.lineTo(x - 26, y - 120); ctx.lineTo(x - 52, y - 66);
      ctx.moveTo(x + 18, y - 210); ctx.lineTo(x + 38, y - 140); ctx.lineTo(x + 70, y - 80); ctx.stroke();
      rwRauch(x + 10, y - 225, 0.8, zeit);
      ctx.fillStyle = '#7a7a7a'; ctx.fillRect(x - 6, y - 72, 12, 24);   // Das Lava-Ventil
      ctx.save(); ctx.translate(x, y - 78); ctx.rotate(zeit * 0.6);
      ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.stroke();
      ctx.lineWidth = 3; ctx.beginPath(); for (let i = 0; i < 4; i++) { ctx.moveTo(0, 0); ctx.lineTo(Math.cos(i * Math.PI / 2) * 17, Math.sin(i * Math.PI / 2) * 17); } ctx.stroke();
      ctx.restore();
      break;
    }
    case 'quelle': {
      ctx.fillStyle = '#6e625c'; ellipse(x, y - 100, 145, 64); ctx.fill();
      ctx.fillStyle = '#3cc6c0'; ellipse(x, y - 102, 122, 50); ctx.fill();
      ctx.fillStyle = '#8ff0e6'; ellipse(x - 24, y - 112, 70, 22); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      for (let i = 0; i < 4; i++) { ellipse(x - 50 + i * 35, y - 90 - ((zeit * 30 + i * 23) % 30) * 0.3, 4, 4); ctx.fill(); }   // Blubb
      for (let i = 0; i < 6; i++) {   // Dampf
        const p = (zeit * 0.35 + i / 6) % 1;
        ctx.fillStyle = `rgba(255,255,255,${0.45 * (1 - p)})`; ellipse(x - 75 + i * 30 + Math.sin(zeit + i) * 8, y - 115 - p * 100, 14 + p * 18, 10 + p * 10); ctx.fill();
      }
      break;
    }
    case 'tempel': {
      for (let i = 0; i < 4; i++) { const b = 230 - i * 50; ctx.fillStyle = i % 2 ? '#8a8f6a' : '#7a7f5c'; ctx.fillRect(x - b / 2, y - 50 - (i + 1) * 36, b, 36); }
      ctx.fillStyle = '#a3a882'; ctx.fillRect(x - 18, y - 194, 36, 144);   // Treppe
      ctx.strokeStyle = '#7a7f5c'; ctx.lineWidth = 2; for (let k = 0; k < 12; k++) { ctx.beginPath(); ctx.moveTo(x - 18, y - 62 - k * 12); ctx.lineTo(x + 18, y - 62 - k * 12); ctx.stroke(); }
      ctx.fillStyle = '#6b6f4e'; ctx.fillRect(x - 32, y - 240, 64, 46);
      ctx.fillStyle = '#140c08'; ctx.fillRect(x - 12, y - 228, 24, 34);
      ctx.fillStyle = '#4caf50'; for (const [dx, dy] of [[-100, -60], [80, -95], [-60, -130], [50, -160], [-28, -236]]) { ellipse(x + dx, y + dy, 14, 6); ctx.fill(); }   // Moos
      for (const s of [-1, 1]) {   // Fackeln
        ctx.fillStyle = '#6e4b2a'; ctx.fillRect(x + s * 135 - 3, y - 90, 6, 40);
        ctx.fillStyle = '#ff7a1f'; dreieck(x + s * 135 - 8, y - 88, x + s * 135 + 8, y - 88, x + s * 135 + Math.sin(zeit * 12 + s) * 3, y - 112);
        ctx.fillStyle = '#ffd23f'; dreieck(x + s * 135 - 4, y - 88, x + s * 135 + 4, y - 88, x + s * 135, y - 102);
      }
      ctx.fillStyle = '#fff'; ellipse(x + 70, y - 62, 14, 11); ctx.fill(); ellipse(x + 88, y - 58, 11, 9); ctx.fill();   // Wollknäuel
      break;
    }
    case 'bruecke': {
      ctx.fillStyle = '#2b1a18'; rundesRechteck(x - 165, y - 142, 330, 68, 24); ctx.fill();
      ctx.fillStyle = '#ff5a1f'; rundesRechteck(x - 152, y - 132, 304, 48, 18); ctx.fill();
      ctx.fillStyle = `rgba(255,220,90,${0.6 + Math.sin(zeit * 3) * 0.3})`; for (let i = 0; i < 5; i++) { ellipse(x - 120 + i * 60, y - 108 + Math.sin(zeit * 2 + i) * 6, 14, 4); ctx.fill(); }
      for (let k = 0; k < 9; k++) {   // Bretter (eins fehlt – darum muss man sie reparieren!)
        if (k === 5) continue;
        ctx.fillStyle = k % 2 ? '#a0703c' : '#8a5a2b'; ctx.fillRect(x - 28, y - 168 + k * 14, 56, 10);
      }
      ctx.strokeStyle = '#d9b77a'; ctx.lineWidth = 3;
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + s * 30, y - 172); ctx.quadraticCurveTo(x + s * 34, y - 108, x + s * 30, y - 42); ctx.stroke(); }
      ctx.fillStyle = '#6e4b2a'; for (const s of [-1, 1]) for (const yy of [-180, -48]) ctx.fillRect(x + s * 30 - 4, y + yy - 6, 8, 18);
      break;
    }
    // ===== 🌊 Tiefsee-Orte =====
    case 'aquarium': {   // Großes Aquarium mit Fischen
      ctx.fillStyle = '#3f5468'; ctx.fillRect(x - 95, y - 40, 190, 40);   // Sockel
      ctx.fillStyle = '#1d6fa5'; ctx.fillRect(x - 90, y - 175, 180, 135);   // Wasser
      ctx.save(); ctx.beginPath(); ctx.rect(x - 90, y - 175, 180, 135); ctx.clip();
      for (let i = 0; i < 4; i++) { const r = i % 2 ? 1 : -1, u = ((zeit * (25 + i * 9) * r + i * 50) % 220 + 220) % 220 - 110; zeichneFischchen(x + u, y - 150 + i * 26 + Math.sin(zeit * 2 + i) * 4, r, FISCH_FARBEN[i], 1.1); }
      ctx.fillStyle = 'rgba(220,245,255,0.7)'; for (let i = 0; i < 5; i++) { const p = (zeit * 0.5 + i * 0.2) % 1; ellipse(x - 60 + i * 30, y - 45 - p * 125, 3, 3); ctx.fill(); }
      ctx.fillStyle = '#d9c9a3'; ctx.fillRect(x - 90, y - 52, 180, 12);   // Sand
      zeichneSeetang({ x: x - 60, y: y - 46, g: 0.75 }); zeichneSeetang({ x: x + 62, y: y - 46, g: 0.6 });
      ctx.restore();
      ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.fillRect(x - 84, y - 170, 8, 115);   // Glanz
      ctx.strokeStyle = '#9aa4b5'; ctx.lineWidth = 6; ctx.strokeRect(x - 90, y - 175, 180, 135);
      break;
    }
    case 'muscheln': {   // 🐚 Felsen mit Muscheln, die auf- und zugehen (manchmal sieht man eine Perle!)
      ctx.fillStyle = '#5c6670'; ellipse(x, y - 30, 110, 45); ctx.fill();
      ctx.fillStyle = '#6f7a85'; ellipse(x - 20, y - 45, 80, 30); ctx.fill();
      for (let i = 0; i < 4; i++) {
        const mx = x - 70 + i * 46, my = y - 40 - (i % 2) * 14, auf = Math.max(0, Math.sin(zeit * 1.5 + i * 1.7)) * 0.6;
        ctx.fillStyle = '#e8c9d8'; ctx.beginPath(); ctx.ellipse(mx, my, 17, 9, 0, 0, Math.PI); ctx.fill();
        if (auf > 0.15) { ctx.fillStyle = '#ffffff'; ellipse(mx, my + 2, 4, 4); ctx.fill(); }
        ctx.save(); ctx.translate(mx - 17, my); ctx.rotate(-auf); ctx.fillStyle = '#ffc6d9'; ctx.beginPath(); ctx.ellipse(17, 0, 17, 9, 0, Math.PI, Math.PI * 2); ctx.fill(); ctx.restore();
      }
      zeichneSeetang({ x: x + 95, y: y - 10, g: 1 }); zeichneKoralle({ x: x - 100, y: y - 10, g: 0.9, f: '#ff6b9d' });
      break;
    }
    case 'sauerstoff': {   // 🫧 Drei große Sauerstoff-Flaschen mit Anzeige
      for (let i = 0; i < 3; i++) {
        const fx = x - 60 + i * 60;
        ctx.fillStyle = i === 1 ? '#3fb37f' : '#4a90d9'; rundesRechteck(fx - 22, y - 160, 44, 150, 18); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(fx - 14, y - 150, 6, 120);
        ctx.fillStyle = '#9aa4b5'; ctx.fillRect(fx - 8, y - 178, 16, 20);
        text('O₂', fx, y - 80, 16, '#fff', 'center', false);
      }
      ctx.fillStyle = '#2d3e4f'; ctx.fillRect(x - 95, y - 14, 190, 14);
      ctx.fillStyle = '#ffffff'; ellipse(x + 95, y - 120, 18, 18); ctx.fill();   // Druck-Anzeige
      const zg = -2.4 + (Math.sin(zeit) + 1) * 1.4;
      ctx.strokeStyle = '#e03131'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + 95, y - 120); ctx.lineTo(x + 95 + Math.cos(zg) * 14, y - 120 + Math.sin(zg) * 14); ctx.stroke();
      ctx.fillStyle = 'rgba(220,245,255,0.7)'; for (let i = 0; i < 4; i++) { const p = (zeit * 0.7 + i * 0.25) % 1; ellipse(x - 60 + i * 40, y - 180 - p * 50, 3 + p * 3, 3 + p * 3); ctx.fill(); }
      break;
    }
    case 'thron': {   // 🏰 Goldener Thron mit Krone
      ctx.fillStyle = '#5a1a22'; ctx.fillRect(x - 70, y - 70, 140, 20);   // Stufe
      ctx.fillStyle = '#f1c40f'; rundesRechteck(x - 48, y - 230, 96, 170, 14); ctx.fill();
      ctx.fillStyle = '#b7950b'; rundesRechteck(x - 38, y - 220, 76, 120, 10); ctx.fill();
      ctx.fillStyle = '#8e44ad'; rundesRechteck(x - 40, y - 110, 80, 40, 8); ctx.fill();   // Kissen
      ctx.fillStyle = '#f1c40f'; ctx.fillRect(x - 62, y - 120, 16, 60); ctx.fillRect(x + 46, y - 120, 16, 60);   // Armlehnen
      ctx.fillStyle = '#ffd84d'; ctx.beginPath(); ctx.moveTo(x - 24, y - 236); ctx.lineTo(x - 24, y - 262); ctx.lineTo(x - 12, y - 248); ctx.lineTo(x, y - 268); ctx.lineTo(x + 12, y - 248); ctx.lineTo(x + 24, y - 262); ctx.lineTo(x + 24, y - 236); ctx.fill();   // Krone
      ctx.fillStyle = '#e74c3c'; ellipse(x, y - 250, 4, 4); ctx.fill();
      for (const sx of [-110, 110]) { ctx.fillStyle = '#6e4b2a'; ctx.fillRect(x + sx - 3, y - 230, 6, 180); ctx.fillStyle = '#8e44ad'; ctx.beginPath(); ctx.moveTo(x + sx + 3, y - 226); ctx.lineTo(x + sx + 3 + 50 * Math.sign(sx) * 0 + 40, y - 226); ctx.lineTo(x + sx + 3 + 40, y - 160); ctx.lineTo(x + sx + 23, y - 175); ctx.lineTo(x + sx + 3, y - 160); ctx.fill(); }   // Banner
      break;
    }
    case 'burgturm': {   // 🏰 Runder Steinturm mit Zinnen und Fahne
      const w = Math.sin(zeit * 4) * 6;
      ctx.fillStyle = '#857d70'; ctx.fillRect(x - 55, y - 270, 110, 220);
      ctx.fillStyle = '#9b9384'; ctx.fillRect(x - 55, y - 270, 30, 220);
      ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 2;
      for (let k = 0; k < 9; k++) { const yy = y - 250 + k * 24; ctx.beginPath(); ctx.moveTo(x - 55, yy); ctx.lineTo(x + 55, yy); ctx.stroke(); }
      ctx.fillStyle = '#857d70'; for (let k = 0; k < 5; k++) ctx.fillRect(x - 60 + k * 26, y - 292, 16, 24);   // Zinnen
      ctx.fillStyle = '#2b2118'; rundesRechteck(x - 12, y - 210, 24, 36, 10); ctx.fill();   // Fenster
      ctx.fillStyle = '#4a3526'; rundesRechteck(x - 20, y - 100, 40, 50, 18); ctx.fill();   // Tür
      ctx.fillStyle = '#5a4030'; ctx.fillRect(x - 2, y - 360, 4, 72);   // Fahnenstange
      ctx.fillStyle = '#c77dff'; ctx.beginPath(); ctx.moveTo(x + 2, y - 358); ctx.quadraticCurveTo(x + 30, y - 352 + w, x + 56, y - 345); ctx.lineTo(x + 2, y - 322); ctx.fill();
      break;
    }
    case 'schmiede': {   // 🏰 Esse mit Feuer und Amboss
      const flacker = 0.7 + Math.sin(zeit * 12) * 0.15 + Math.sin(zeit * 7) * 0.1;
      ctx.fillStyle = '#6a6156'; ctx.fillRect(x - 100, y - 190, 110, 140);   // Esse
      ctx.fillStyle = '#4a433b'; ctx.fillRect(x - 70, y - 250, 50, 60);       // Kamin
      ctx.fillStyle = `rgba(255,${120 + flacker * 80},40,${flacker})`; ellipse(x - 45, y - 95, 38, 22); ctx.fill();
      ctx.fillStyle = `rgba(255,230,120,${flacker})`; ellipse(x - 45, y - 98, 20, 10); ctx.fill();
      ctx.fillStyle = '#2b2b33'; ctx.fillRect(x + 40, y - 95, 70, 18); ctx.fillRect(x + 60, y - 77, 30, 28); ctx.fillRect(x + 50, y - 52, 50, 8);   // Amboss
      ctx.fillStyle = '#c0c0c8'; ctx.fillRect(x + 70, y - 108, 6, 14);   // Hufeisen drauf
      ctx.fillStyle = 'rgba(160,160,160,0.35)'; for (let i = 0; i < 3; i++) { const p = (zeit * 0.5 + i / 3) % 1; ellipse(x - 45 + Math.sin(p * 6 + i) * 10, y - 260 - p * 80, 12 + p * 14, 10 + p * 12); ctx.fill(); }
      break;
    }
    case 'kueche': {   // 🏰 Großer Suppenkessel über dem Feuer
      const flacker = 0.7 + Math.sin(zeit * 11) * 0.2;
      ctx.fillStyle = '#5a4030'; ctx.fillRect(x - 90, y - 210, 10, 160); ctx.fillRect(x + 80, y - 210, 10, 160); ctx.fillRect(x - 90, y - 214, 180, 10);   // Gestell
      ctx.fillStyle = `rgba(255,${120 + flacker * 90},40,${flacker})`; ellipse(x, y - 60, 60, 16); ctx.fill();
      ctx.fillStyle = '#222'; ctx.beginPath(); ctx.ellipse(x, y - 120, 75, 60, 0, 0, Math.PI); ctx.fill(); ctx.fillRect(x - 75, y - 150, 150, 30);
      ctx.fillStyle = '#7bd389'; ellipse(x, y - 150, 72, 14); ctx.fill();   // Suppe
      ctx.fillStyle = '#9be89b'; for (let i = 0; i < 4; i++) { const p = (zeit * 1.5 + i * 0.3) % 1; ellipse(x - 40 + i * 26, y - 152, 6 * (1 - p) + 2, 4 * (1 - p) + 2); ctx.fill(); }
      ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x + 20 + Math.sin(zeit * 3) * 15, y - 150); ctx.lineTo(x + 50 + Math.sin(zeit * 3) * 15, y - 210); ctx.stroke();   // Kochlöffel
      ctx.fillStyle = 'rgba(255,255,255,0.3)'; for (let i = 0; i < 3; i++) { const p = (zeit * 0.4 + i / 3) % 1; ellipse(x - 20 + i * 20, y - 170 - p * 70, 10 + p * 12, 8 + p * 10); ctx.fill(); }
      break;
    }
  }
  // Etwas Schnee auf Dächern im Winter
  if (KARTE.schnee && (o.bild === 'muehle')) { ctx.fillStyle = '#fff'; ctx.fillRect(x - 27, y - 194, 54, 8); }
  if (o.beweis) {   // ✨ Beweis-Aufgabe
    const seit = zeit - (ortLeuchten[ORTE.indexOf(o)] ?? -99);
    if (seit < 3) {
      const a = Math.max(0, 1 - seit / 3);
      const g = ctx.createRadialGradient(x, y - 110, 10, x, y - 110, 200);
      g.addColorStop(0, `rgba(255,240,150,${0.7 * a})`); g.addColorStop(1, 'rgba(255,240,150,0)');
      ctx.fillStyle = g; ellipse(x, y - 110, 200, 200); ctx.fill();
    }
    text(o.name + ' ✨', x, y + o.labelY, 18, '#fff4b0');
  } else text(o.name, x, y + o.labelY, 18, '#fff');
}

function zeichneTanne(t) {
  const { x, y, g } = t;
  ctx.fillStyle = 'rgba(0,0,0,0.12)'; ellipse(x, y + 4, 28 * g, 8 * g); ctx.fill();
  ctx.fillStyle = '#6b4f3a'; ctx.fillRect(x - 5 * g, y - 12 * g, 10 * g, 16 * g);
  for (let i = 0; i < 3; i++) {
    const unten = y - 8 * g - i * 24 * g, b = (60 - i * 14) * g, h = 36 * g;
    ctx.fillStyle = '#2f6b45'; dreieck(x - b / 2, unten, x + b / 2, unten, x, unten - h);
    ctx.fillStyle = '#fff'; dreieck(x - b * 0.15, unten - h * 0.7, x + b * 0.15, unten - h * 0.7, x, unten - h);
  }
}

function zeichnePalme(p) {
  const { x, y, g } = p;
  ctx.fillStyle = 'rgba(0,0,0,0.12)'; ellipse(x + 10 * g, y + 3, 30 * g, 8 * g); ctx.fill();
  ctx.strokeStyle = '#8d6e4c'; ctx.lineWidth = 9 * g; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 18 * g, y - 50 * g, x + 6 * g, y - 100 * g); ctx.stroke();
  ctx.fillStyle = '#2e8b57';
  for (let k = 0; k < 6; k++) {
    ctx.save(); ctx.translate(x + 6 * g, y - 100 * g); ctx.rotate(-Math.PI + k * Math.PI / 5 + 0.1);
    ellipse(30 * g, 0, 32 * g, 9 * g); ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#6b4226';
  ellipse(x + 2 * g, y - 94 * g, 6 * g, 6 * g); ctx.fill();
  ellipse(x + 12 * g, y - 92 * g, 6 * g, 6 * g); ctx.fill();
}

// ----- 🌋 Vulkaninsel: Lava-Spalten, Lavasteine, Höhlen -----
function zeichneLavaSpalte(d) {
  const dx = Math.cos(d.w), dy = Math.sin(d.w), punkte = [];
  for (let i = 0; i <= 6; i++) { const k = i / 6 - 0.5, quer = (i % 2 ? 1 : -1) * 8 * (i > 0 && i < 6 ? 1 : 0); punkte.push([d.x + dx * k * d.l - dy * quer, d.y + dy * k * d.l + dx * quer]); }
  const linie = () => { ctx.beginPath(); punkte.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); };
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = '#2b1a18'; ctx.lineWidth = 16; linie();
  ctx.strokeStyle = '#ff5a1f'; ctx.lineWidth = 8; linie();
  ctx.strokeStyle = `rgba(255,220,90,${0.5 + Math.sin(zeit * 3 + d.x) * 0.4})`; ctx.lineWidth = 3; linie();
}
function zeichneLavastein(d) {
  const { x, y, g } = d;
  ctx.fillStyle = 'rgba(0,0,0,0.15)'; ellipse(x, y + 3, 26 * g, 8 * g); ctx.fill();
  ctx.fillStyle = '#3b2f2c';
  ctx.beginPath(); ctx.moveTo(x - 24 * g, y); ctx.lineTo(x - 16 * g, y - 22 * g); ctx.lineTo(x + 2 * g, y - 32 * g); ctx.lineTo(x + 20 * g, y - 18 * g); ctx.lineTo(x + 25 * g, y); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = `rgba(255,${130 + Math.floor(Math.sin(zeit * 2 + x) * 60)},40,0.9)`; ctx.lineWidth = 2.5 * g; ctx.lineCap = 'round';   // Glühende Risse
  ctx.beginPath(); ctx.moveTo(x - 12 * g, y - 4 * g); ctx.lineTo(x - 4 * g, y - 14 * g); ctx.lineTo(x + 2 * g, y - 10 * g); ctx.lineTo(x + 10 * g, y - 22 * g);
  ctx.moveTo(x + 2 * g, y - 10 * g); ctx.lineTo(x + 14 * g, y - 4 * g); ctx.stroke();
}
function zeichneHoehle(x, y) {   // 🕳️ Eine dunkle Höhle im Felsen
  ctx.fillStyle = '#4e403b'; ellipse(x, y - 6, 52, 30); ctx.fill();
  ctx.fillStyle = '#655550'; ellipse(x - 18, y - 20, 24, 15); ctx.fill(); ellipse(x + 20, y - 16, 20, 13); ctx.fill();
  ctx.fillStyle = '#6fa84a'; ellipse(x - 30, y - 30, 10, 5); ctx.fill(); ellipse(x + 8, y - 33, 8, 4); ctx.fill();   // Moos
  ctx.fillStyle = '#120a08'; ctx.beginPath(); ctx.ellipse(x, y + 4, 30, 24, 0, Math.PI, 0); ctx.fill();
  ellipse(x, y + 4, 30, 9); ctx.fill();
}

// ----- 🧱 Wände (von oben gesehen, mit Vorderseite – damit sie dick aussehen) -----
function zeichneWaende() {
  if (KARTE.wandStil === 'burg') { zeichneBurgMauern(); return; }   // 🏰
  if (KARTE.wandStil === 'hecke') { zeichneHecken(); return; }   // 🌿 v71
  if (KARTE.wandStil === 'schnee') { zeichneSchneeWaende(); return; }   // ❄️ v74
  if (KARTE.wandStil === 'raumschiff') { for (const w of KARTE.waende) zeichneRaumschiffWand(w); return; }   // 🚀 v76
  if (KARTE.wandStil === 'insel') { for (const w of KARTE.waende) if (!w.wasser) zeichneFelswand(w); return; }   // 🪨 v75
  if (KARTE.wandStil === 'vulkan') { for (const w of KARTE.waende) if (!w.wasser) zeichneBasaltwand(w); return; }   // 🌋 v77
  if (KARTE.wandStil === 'glas') { zeichneGlasRoehren(); return; }   // 🌊
  for (const w of KARTE.waende) {
    ctx.fillStyle = '#262c3a'; ctx.fillRect(w.x, w.y, w.b, w.h);
    ctx.fillStyle = '#3a4150'; ctx.fillRect(w.x + 6, w.y + 6, w.b - 12, w.h - 38);   // Oben drauf
    ctx.fillStyle = '#4a5262'; ctx.fillRect(w.x, w.y + w.h - 26, w.b, 26);            // Vorderseite
    ctx.fillStyle = `rgba(125,249,255,${0.55 + Math.sin(zeit * 2 + w.x * 0.01) * 0.25})`;
    ctx.fillRect(w.x + 4, w.y + w.h - 15, w.b - 8, 3);                                // Leuchtstreifen
    ctx.strokeStyle = '#161a24'; ctx.lineWidth = 3; ctx.strokeRect(w.x, w.y, w.b, w.h);
  }
}

// ----- 🌊 Tiefsee-Sachen -----
const FISCH_FARBEN = ['#ffb347', '#ff6b9d', '#ffe066', '#7df9ff', '#c77dff'];
function zeichneFischchen(x, y, r, farbe, g = 1) {   // r = 1: schwimmt nach rechts, -1: nach links
  const d = r || 1;
  ctx.fillStyle = farbe;
  ellipse(x, y, 10 * g, 6 * g); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x - d * 8 * g, y); ctx.lineTo(x - d * 16 * g, y - 6 * g); ctx.lineTo(x - d * 16 * g, y + 6 * g); ctx.fill();   // Schwanzflosse
  ctx.fillStyle = '#10141c'; ellipse(x + d * 5 * g, y - 1.5 * g, 1.6 * g, 1.6 * g); ctx.fill();   // Auge
}
function zeichneGlasRoehren() {   // Glaswände: drinnen Wasser mit Fischen und Blasen
  for (const w of KARTE.waende) {
    ctx.fillStyle = '#2d3e4f'; ctx.fillRect(w.x, w.y, w.b, w.h);   // Metallrahmen
    const g = ctx.createLinearGradient(0, w.y, 0, w.y + w.h);
    g.addColorStop(0, '#1d6fa5'); g.addColorStop(1, '#0d3e66');
    ctx.fillStyle = g; ctx.fillRect(w.x + 5, w.y + 5, w.b - 10, w.h - 10);   // Wasser im Glas
    ctx.save(); ctx.beginPath(); ctx.rect(w.x + 5, w.y + 5, w.b - 10, w.h - 10); ctx.clip();
    const lang = w.b >= w.h, L = lang ? w.b : w.h;
    for (let i = 0; i < Math.max(1, Math.floor(L / 150)); i++) {   // 🐟 Fische schwimmen hin und her
      const r = i % 2 ? 1 : -1, tempo = 28 + (i * 17) % 25;
      const u = ((zeit * tempo * r + i * 137 + w.x) % (L + 60) + L + 60) % (L + 60) - 30;
      const fx = lang ? w.x + u : w.x + w.b / 2 + Math.sin(zeit + i) * (w.b / 5);
      const fy = lang ? w.y + w.h / 2 - 6 + Math.sin(zeit * 1.3 + i * 2) * (w.h / 5) : w.y + u;
      zeichneFischchen(fx, fy, r, FISCH_FARBEN[(i + Math.round(w.x)) % 5], 0.8);
    }
    ctx.fillStyle = 'rgba(220,245,255,0.6)';   // 🫧 Blasen steigen
    for (let i = 0; i < L / 60; i++) { const p = (zeit * 0.5 + i * 0.37) % 1; ellipse(w.x + 10 + (i * 61) % Math.max(1, w.b - 20), w.y + w.h - p * w.h, 2.5, 2.5); ctx.fill(); }
    ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(w.x + 8, w.y + 8, w.b - 16, 4);   // Glanz auf dem Glas
    ctx.fillStyle = '#3f5468'; ctx.fillRect(w.x, w.y + w.h - 12, w.b, 12);                 // Vorderkante aus Metall
    ctx.fillStyle = `rgba(125,220,255,${0.5 + Math.sin(zeit * 2 + w.x * 0.01) * 0.25})`; ctx.fillRect(w.x + 4, w.y + w.h - 8, w.b - 8, 2);
    ctx.strokeStyle = '#1a2633'; ctx.lineWidth = 3; ctx.strokeRect(w.x, w.y, w.b, w.h);
  }
}
function zeichneMeerFenster(x, y) {   // Rundes Fenster in der Außenwand: draußen das Meer
  ctx.fillStyle = '#9aa4b5'; ellipse(x, y, 24, 24); ctx.fill();
  ctx.fillStyle = '#0a4a7a'; ellipse(x, y, 18, 18); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, 18, 0, 7); ctx.clip();
  zeichneFischchen(x + ((zeit * 22 + x * 0.7 + y) % 70) - 35, y + Math.sin(zeit * 2 + x) * 5, 1, '#ffb347', 0.7);
  const p = (zeit * 0.6 + x * 0.01) % 1; ctx.fillStyle = 'rgba(220,245,255,0.7)'; ellipse(x - 8, y + 14 - p * 28, 2, 2); ctx.fill();
  ctx.restore();
}
function zeichneSeetang(d) {
  const { x, y, g } = d;
  ctx.strokeStyle = '#2e8b57'; ctx.lineWidth = 5 * g; ctx.lineCap = 'round';
  for (let k = -1; k <= 1; k++) {
    ctx.beginPath(); ctx.moveTo(x + k * 8 * g, y);
    for (let s2 = 1; s2 <= 6; s2++) ctx.lineTo(x + k * 8 * g + Math.sin(zeit * 1.5 + s2 * 0.8 + k + x) * 5 * g * s2 / 3, y - s2 * 11 * g * (1 - Math.abs(k) * 0.25));
    ctx.stroke();
  }
}
function zeichneKoralle(d) {
  const { x, y, g, f } = d;
  ctx.strokeStyle = f; ctx.lineWidth = 6 * g; ctx.lineCap = 'round';
  const ast = (x0, y0, w, l, tiefe) => {
    const x1 = x0 + Math.sin(w) * l, y1 = y0 - Math.cos(w) * l;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    if (tiefe > 0) { ast(x1, y1, w - 0.5, l * 0.7, tiefe - 1); ast(x1, y1, w + 0.5, l * 0.7, tiefe - 1); }
  };
  ast(x, y, 0, 22 * g, 2);
}

// 🕳️ Schächte an der Wand: Ist die Wand ÜBER dem Schacht, sieht man vorne an der Wand ein Gitter (bzw. in der Burg eine Geheimtür)
function zeichneWandSchaechte() {
  for (const g of KARTE.gruben) {
    if (g.wand !== 'oben') continue;
    const y = g.y - 28;   // Unterkante der Wand
    if (KARTE.wandStil === 'burg') {
      ctx.fillStyle = '#1a1410'; ctx.beginPath(); ctx.moveTo(g.x - 17, y); ctx.lineTo(g.x - 17, y - 16); ctx.arc(g.x, y - 16, 17, Math.PI, 0); ctx.lineTo(g.x + 17, y); ctx.fill();
      ctx.strokeStyle = '#6b6b76'; ctx.lineWidth = 3; ctx.beginPath();
      for (let dx = -10; dx <= 10; dx += 7) { ctx.moveTo(g.x + dx, y); ctx.lineTo(g.x + dx, y - 26 + Math.abs(dx) * 0.6); }
      ctx.moveTo(g.x - 16, y - 12); ctx.lineTo(g.x + 16, y - 12); ctx.stroke();
    } else {
      ctx.fillStyle = '#9aa4b5'; ctx.fillRect(g.x - 32, y - 24, 64, 21);
      ctx.fillStyle = '#0b0e16'; ctx.fillRect(g.x - 27, y - 21, 54, 15);
      ctx.fillStyle = '#6b7484'; for (let k = 0; k < 3; k++) ctx.fillRect(g.x - 27, y - 19 + k * 5, 54, 2);
    }
  }
}

// ----- 🌿 v71: Hecken (Bauernhof) -----
function zeichneHecken() {
  for (const w of KARTE.waende) {
    ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(w.x + 6, w.y + w.h - 4, w.b, 10);   // Schatten auf dem Boden
    ctx.fillStyle = '#25561d'; ctx.fillRect(w.x, w.y, w.b, w.h);
    ctx.fillStyle = '#3c8a2c'; ctx.fillRect(w.x + 3, w.y + 3, w.b - 6, Math.max(4, w.h - 28));   // Oben drauf
    ctx.fillStyle = '#2d6a22'; ctx.fillRect(w.x, w.y + w.h - 26, w.b, 26);                       // Vorderseite
    const lang = Math.max(w.b, w.h), quer = w.b >= w.h;
    for (let k = 8; k < lang - 4; k += 13) {   // Blätter-Büschel (immer gleich, damit nichts flackert)
      const z1 = fester(w.x + k, w.y), z2 = fester(w.y + k, w.x + 3);
      const bx = quer ? w.x + k : w.x + 6 + z1 * (w.b - 12), by = quer ? w.y + 6 + z2 * Math.max(4, w.h - 34) : w.y + k;
      ctx.fillStyle = z1 < 0.5 ? '#4fa03a' : '#46923a'; ellipse(bx, by, 7 + z2 * 4, 6 + z1 * 3); ctx.fill();
      if (by < w.y + w.h - 26) { ctx.fillStyle = 'rgba(255,255,255,0.12)'; ellipse(bx - 2, by - 2, 3, 2); ctx.fill(); }
      if (quer) { ctx.fillStyle = '#23521b'; ellipse(w.x + k, w.y + w.h - 12 + z2 * 6, 6, 5); ctx.fill(); }   // Blätter vorne
      if (z1 > 0.86) { ctx.fillStyle = z2 < 0.5 ? '#fff6f0' : '#ff9ecf'; ellipse(bx + 3, by + 2, 2.4, 2.4); ctx.fill(); }   // Blüten
    }
    ctx.strokeStyle = '#1b3f15'; ctx.lineWidth = 2; ctx.strokeRect(w.x, w.y, w.b, w.h);
  }
}
const fester = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };   // „Zufall“, der immer gleich bleibt

// ----- 🚀 v76: Raumschiff-Wände mit Platten, Rohren, Warnstreifen und Blinklichtern -----
function zeichneRaumschiffWand(w) {
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(w.x + 6, w.y + w.h - 4, w.b, 12);   // Schatten
  ctx.fillStyle = '#1e2330'; ctx.fillRect(w.x, w.y, w.b, w.h);
  const oben = Math.max(4, w.h - 34);
  ctx.fillStyle = '#3a4252'; ctx.fillRect(w.x + 4, w.y + 4, w.b - 8, oben);   // Deckplatte
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1.5; ctx.beginPath();   // Plattenfugen
  for (let k = 60; k < w.b - 8; k += 60) { ctx.moveTo(w.x + k, w.y + 4); ctx.lineTo(w.x + k, w.y + 4 + oben); }
  for (let k = 60; k < oben; k += 60) { ctx.moveTo(w.x + 4, w.y + 4 + k); ctx.lineTo(w.x + w.b - 4, w.y + 4 + k); }
  ctx.stroke();
  ctx.fillStyle = '#5a6478';   // Nieten
  for (let k = 12; k < w.b - 8; k += 30) { ctx.fillRect(w.x + k, w.y + 8, 3, 3); if (oben > 20) ctx.fillRect(w.x + k, w.y + oben - 2, 3, 3); }
  const quer = w.b >= w.h;
  if (quer && oben > 30) {   // Rohre oben drauf
    ctx.fillStyle = '#6b7488'; ctx.fillRect(w.x + 4, w.y + oben / 2 - 4, w.b - 8, 7);
    ctx.fillStyle = '#8a94a8'; ctx.fillRect(w.x + 4, w.y + oben / 2 - 4, w.b - 8, 2);
    ctx.fillStyle = '#b5442e'; ctx.fillRect(w.x + 4, w.y + oben / 2 + 6, w.b - 8, 4);
    ctx.fillStyle = '#4a5262'; for (let k = 40; k < w.b - 20; k += 90) ctx.fillRect(w.x + k, w.y + oben / 2 - 7, 8, 18);   // Rohrschellen
  } else if (!quer && w.b > 30) {
    ctx.fillStyle = '#6b7488'; ctx.fillRect(w.x + w.b / 2 - 4, w.y + 4, 7, w.h - 8);
    ctx.fillStyle = '#8a94a8'; ctx.fillRect(w.x + w.b / 2 - 4, w.y + 4, 2, w.h - 8);
    ctx.fillStyle = '#2e86c1'; ctx.fillRect(w.x + w.b / 2 + 6, w.y + 4, 4, w.h - 8);
  }
  // Vorderseite: Paneele, Warnstreifen an den Enden, Lichtleiste, Blinklichter
  const vy = w.y + w.h - 28;
  ctx.fillStyle = '#4a5262'; ctx.fillRect(w.x, vy, w.b, 28);
  ctx.strokeStyle = '#323848'; ctx.lineWidth = 1.5; ctx.beginPath(); for (let k = 40; k < w.b; k += 40) { ctx.moveTo(w.x + k, vy + 2); ctx.lineTo(w.x + k, w.y + w.h - 2); } ctx.stroke();
  for (const ende of [w.x, w.x + w.b - 18]) {
    if (w.b < 60) break;
    ctx.save(); ctx.beginPath(); ctx.rect(ende, vy, 18, 28); ctx.clip();
    ctx.fillStyle = '#f1c40f'; ctx.fillRect(ende, vy, 18, 28); ctx.fillStyle = '#222';
    for (let k = -28; k < 30; k += 10) { ctx.beginPath(); ctx.moveTo(ende + k, vy + 28); ctx.lineTo(ende + k + 5, vy + 28); ctx.lineTo(ende + k + 33, vy); ctx.lineTo(ende + k + 28, vy); ctx.fill(); }
    ctx.restore();
  }
  ctx.fillStyle = `rgba(125,249,255,${0.55 + Math.sin(zeit * 2 + w.x * 0.01) * 0.25})`;
  ctx.fillRect(w.x + 22, w.y + w.h - 14, Math.max(0, w.b - 44), 3);   // Lichtleiste
  for (let k = 50; k < w.b - 40; k += 140) {   // Blinklichter (rot/grün) und kleine Bildschirme
    const an = Math.sin(zeit * 3 + k + w.y) > 0.3;
    ctx.fillStyle = an ? (fester(k, w.y) > 0.5 ? '#ff4d4d' : '#4ade80') : '#2a2f3a'; ellipse(w.x + k, vy + 7, 3, 3); ctx.fill();
    if (fester(w.x, k) > 0.5) { ctx.fillStyle = '#0b1a2a'; ctx.fillRect(w.x + k + 10, vy + 3, 24, 9); ctx.fillStyle = '#4dd0e1'; for (let j = 0; j < 3; j++) ctx.fillRect(w.x + k + 12, vy + 5 + j * 2.5, 6 + ((zeit * 4 + j * 3 + k) % 14), 1.2); }
  }
  ctx.strokeStyle = '#11141c'; ctx.lineWidth = 2.5; ctx.strokeRect(w.x, w.y, w.b, w.h);
}

// ----- 🏝️ v75: Fluss mit Holzbrücken und Felswände (Schafsinsel) -----
function wasserBruecken() {   // Lücken zwischen zwei Wasser-Stücken in derselben Reihe = Brücke
  const br = [], ws = KARTE.waende.filter(w => w.wasser);
  for (const a of ws) for (const b of ws) {
    if (a === b) continue;
    if (a.y === b.y && a.h === b.h && b.x > a.x + a.b && b.x - (a.x + a.b) < 300 && !ws.some(c => c !== a && c !== b && c.y === a.y && c.x > a.x && c.x < b.x)) br.push({ x: a.x + a.b, y: a.y, b: b.x - a.x - a.b, h: a.h, quer: true, lava: !!a.lava });
    if (a.x === b.x && a.b === b.b && b.y > a.y + a.h && b.y - (a.y + a.h) < 300 && !ws.some(c => c !== a && c !== b && c.x === a.x && c.y > a.y && c.y < b.y)) br.push({ x: a.x, y: a.y + a.h, b: a.b, h: b.y - a.y - a.h, quer: false, lava: !!a.lava });
  }
  return br;
}
function zeichneWasserWaende(c, bewegt) {
  if (!KARTE.waende) return;
  const ws = KARTE.waende.filter(w => w.wasser);
  if (!ws.length) return;
  const t = bewegt ? zeit : 0;
  for (const w of ws) {
    if (w.lava) { zeichneLavaFluss(c, w, t, bewegt); continue; }   // 🔥 v77
    // Nasser Sand am Ufer, dann Wasser
    c.fillStyle = '#c9ad72'; c.fillRect(w.x - 8, w.y - 8, w.b + 16, w.h + 16);
    c.fillStyle = '#2f8fcc'; c.fillRect(w.x, w.y, w.b, w.h);
    c.fillStyle = '#4fb0e6'; c.fillRect(w.x, w.y + 6, w.b, w.h - 12);
    c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 2; c.beginPath();   // Wellen
    for (let yy = w.y + 16; yy < w.y + w.h - 8; yy += 22) for (let xx = w.x + 10; xx < w.x + w.b - 24; xx += 46) {
      const v = Math.sin(t * 2 + xx * 0.05 + yy) * 6, z = fester(xx, yy);
      c.moveTo(xx + v + z * 10, yy); c.quadraticCurveTo(xx + v + z * 10 + 8, yy - 4, xx + v + z * 10 + 16, yy);
    }
    c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.8)'; for (let k = 6; k < w.b; k += 14) { c.fillRect(w.x + k, w.y + 1, 6, 2); c.fillRect(w.x + k + 7, w.y + w.h - 3, 6, 2); }   // Schaum am Rand
    if (w.seerosen) for (let k = 0; k < 6; k++) {   // 🪷 v78: Seerosen
      const sx = w.x + 18 + fester(k, w.x) * (w.b - 36), sy = w.y + 16 + fester(w.y, k) * (w.h - 32), wipp = Math.sin(t + k) * 1.5;
      c.fillStyle = '#3f8a2f'; c.beginPath(); c.moveTo(sx, sy + wipp); c.arc(sx, sy + wipp, 13, 0.3, Math.PI * 2 - 0.1); c.fill();
      if (k % 2 === 0) { c.fillStyle = '#ffb3d1'; for (let j = 0; j < 5; j++) { c.beginPath(); c.ellipse(sx + Math.cos(j * 1.26) * 4, sy + wipp + Math.sin(j * 1.26) * 4, 4, 2.5, j * 1.26, 0, 7); c.fill(); } c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(sx, sy + wipp, 2.5, 0, 7); c.fill(); }
    }
    if (bewegt) for (let k = 0; k < Math.floor(w.b / 300) + 1; k++) {   // 🐟 Fisch-Schatten schwimmen vorbei
      const p = ((zeit * 0.06 + fester(w.x, k)) % 1), fx = w.x + 20 + p * (w.b - 40), fy = w.y + w.h * (0.3 + fester(k, w.y) * 0.4) + Math.sin(zeit * 3 + k) * 4;
      c.fillStyle = 'rgba(20,70,110,0.45)'; ellipse(fx, fy, 10, 4); c.fill(); c.beginPath(); c.moveTo(fx - 9, fy); c.lineTo(fx - 16, fy - 5); c.lineTo(fx - 16, fy + 5); c.fill();
    }
  }
  for (const b of wasserBruecken()) {   // 🪵 Holzbrücken über die Lücken
    if (b.lava) { zeichneSteinBruecke(c, b); continue; }   // 🪨 v77
    const x0 = b.quer ? b.x : b.x - 12, y0 = b.quer ? b.y - 12 : b.y;
    c.fillStyle = 'rgba(0,0,0,0.2)'; c.fillRect(x0 + 5, y0 + 6, b.quer ? b.b : b.b + 24, b.quer ? b.h + 24 : b.h);
    for (let k = 0; k < (b.quer ? b.b : b.h); k += 14) {
      c.fillStyle = (k / 14) % 2 ? '#a87a4a' : '#9a6c3e';
      if (b.quer) c.fillRect(b.x + k, y0, 12, b.h + 24); else c.fillRect(x0, b.y + k, b.b + 24, 12);
    }
    c.fillStyle = '#6b4626';   // Geländer-Pfosten
    if (b.quer) for (let k = 0; k <= b.b; k += Math.max(30, b.b / 4)) { c.fillRect(b.x + k - 3, y0 - 4, 6, 8); c.fillRect(b.x + k - 3, y0 + b.h + 20, 6, 8); }
    else for (let k = 0; k <= b.h; k += Math.max(30, b.h / 4)) { c.fillRect(x0 - 4, b.y + k - 3, 8, 6); c.fillRect(x0 + b.b + 20, b.y + k - 3, 8, 6); }
    c.strokeStyle = '#6b4626'; c.lineWidth = 3; c.beginPath();
    if (b.quer) { c.moveTo(b.x, y0); c.lineTo(b.x + b.b, y0); c.moveTo(b.x, y0 + b.h + 24); c.lineTo(b.x + b.b, y0 + b.h + 24); }
    else { c.moveTo(x0, b.y); c.lineTo(x0, b.y + b.h); c.moveTo(x0 + b.b + 24, b.y); c.lineTo(x0 + b.b + 24, b.y + b.h); }
    c.stroke();
  }
}
// ----- 🌋 v77: Lavafluss, Steinbrücken und Basaltfelsen (Vulkaninsel) -----
function zeichneLavaFluss(c, w, t, bewegt) {
  c.fillStyle = '#2b211d'; c.fillRect(w.x - 10, w.y - 10, w.b + 20, w.h + 20);   // verkohltes Ufer
  c.fillStyle = 'rgba(255,90,20,0.35)'; c.fillRect(w.x - 5, w.y - 5, w.b + 10, w.h + 10);   // Glühen
  c.fillStyle = '#c0300f'; c.fillRect(w.x, w.y, w.b, w.h);
  c.fillStyle = '#ff6b1f'; c.fillRect(w.x, w.y + 8, w.b, w.h - 16);
  for (let yy = w.y + 14; yy < w.y + w.h - 8; yy += 20) for (let xx = w.x + 6; xx < w.x + w.b - 20; xx += 38) {   // fließende helle Adern
    const z = fester(xx, yy), v = ((t * 18 + z * 38) % 38);
    c.fillStyle = z > 0.5 ? '#ffd23f' : '#ffa53a'; c.fillRect(xx + v - 19, yy, 16 + z * 10, 3);
  }
  c.fillStyle = 'rgba(60,30,20,0.55)';   // schwimmende Krusten
  for (let k = 20; k < w.b - 20; k += 70) { const z = fester(k, w.x), v = (t * 12 + z * 70) % 70; ellipse(w.x + k + v - 35, w.y + w.h * (0.3 + z * 0.4), 12 + z * 8, 5 + z * 3); c.fill(); }
  if (bewegt) for (let k = 0; k < Math.floor(w.b / 150) + 1; k++) {   // 🫧 Blasen ploppen
    const p = (zeit * 0.8 + fester(w.x, k)) % 1, bx = w.x + 15 + fester(k, w.y) * (w.b - 30), by = w.y + w.h * (0.25 + fester(w.y, k) * 0.5);
    if (p < 0.7) { c.fillStyle = '#ffb347'; ellipse(bx, by, 3 + p * 8, 3 + p * 8); c.fill(); c.fillStyle = '#ffe08a'; ellipse(bx - p * 2, by - p * 2, 1 + p * 2, 1 + p * 2); c.fill(); }
    else { c.strokeStyle = `rgba(255,220,120,${(1 - p) * 3})`; c.lineWidth = 2; c.beginPath(); c.arc(bx, by, 9 + (p - 0.7) * 30, 0, 7); c.stroke(); }
  }
}
function zeichneSteinBruecke(c, b) {
  const x0 = b.quer ? b.x : b.x - 12, y0 = b.quer ? b.y - 12 : b.y, bb = b.quer ? b.b : b.b + 24, hh = b.quer ? b.h + 24 : b.h;
  c.fillStyle = 'rgba(0,0,0,0.3)'; c.fillRect(x0 + 5, y0 + 6, bb, hh);
  c.fillStyle = '#6b6460'; c.fillRect(x0, y0, bb, hh);
  for (let yy = 0; yy < hh; yy += 18) for (let xx = (yy / 18) % 2 ? -14 : 0; xx < bb; xx += 28) {   // Pflastersteine
    c.fillStyle = fester(xx + x0, yy + y0) > 0.5 ? '#7d7570' : '#746c67'; c.fillRect(x0 + Math.max(0, xx) + 1, y0 + yy + 1, Math.min(26, bb - Math.max(0, xx) - 2), 16);
  }
  c.fillStyle = '#4a4440';   // Brüstung
  if (b.quer) { c.fillRect(x0, y0 - 6, bb, 8); c.fillRect(x0, y0 + hh - 2, bb, 8); } else { c.fillRect(x0 - 6, y0, 8, hh); c.fillRect(x0 + bb - 2, y0, 8, hh); }
}
function zeichneBasaltwand(w) {
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(w.x + 8, w.y + w.h - 6, w.b, 14);
  ctx.fillStyle = '#1f1b1a'; ctx.fillRect(w.x, w.y, w.b, w.h);
  const quer = w.b >= w.h, oben = Math.max(4, w.h - 24);
  // Basaltsäulen von oben: Sechsecke
  ctx.save(); ctx.beginPath(); ctx.rect(w.x, w.y, w.b, oben + 2); ctx.clip();
  for (let yy = w.y + 8; yy < w.y + oben + 10; yy += 16) for (let xx = w.x + ((yy - w.y) / 16 % 2 ? 9 : 0); xx < w.x + w.b + 10; xx += 18) {
    const z = fester(xx, yy);
    ctx.fillStyle = z > 0.66 ? '#4a4442' : z > 0.33 ? '#433d3b' : '#3b3634';
    ctx.beginPath(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + Math.PI / 6; ctx.lineTo(xx + Math.cos(a) * 9, yy + Math.sin(a) * 8); } ctx.fill();
    ctx.strokeStyle = '#1f1b1a'; ctx.lineWidth = 1.2; ctx.stroke();
  }
  ctx.restore();
  // Vorderseite: senkrechte Säulen mit glühenden Rissen
  const vy = w.y + w.h - 24;
  for (let k = 0; k < w.b; k += 12) { ctx.fillStyle = (k / 12) % 2 ? '#2e2928' : '#363130'; ctx.fillRect(w.x + k, vy, Math.min(12, w.b - k), 24); }
  const glut = 0.6 + Math.sin(zeit * 2.5 + w.x * 0.02) * 0.35;
  ctx.strokeStyle = `rgba(255,${110 + glut * 60},30,${glut})`; ctx.lineWidth = 2; ctx.beginPath();
  for (let k = 25; k < w.b - 10; k += 55) { const z = fester(k, w.y); ctx.moveTo(w.x + k, vy); ctx.lineTo(w.x + k + 5 * (z - 0.5), vy + 9); ctx.lineTo(w.x + k - 4, vy + 16); ctx.lineTo(w.x + k + 2, vy + 24); }
  if (!quer) for (let k = 30; k < w.h - 30; k += 70) { const z = fester(w.x, k); ctx.moveTo(w.x + w.b * 0.3, w.y + k); ctx.lineTo(w.x + w.b * (0.4 + z * 0.3), w.y + k + 14); ctx.lineTo(w.x + w.b * 0.7, w.y + k + 26); }
  ctx.stroke();
  for (let k = 40; k < Math.max(w.b, w.h) - 20; k += 160) {   // 💨 Rauchfaden steigt auf
    const p = (zeit * 0.3 + fester(k, w.x)) % 1, rx = quer ? w.x + k : w.x + w.b / 2, ry = quer ? w.y + 6 : w.y + k;
    ctx.fillStyle = `rgba(90,85,85,${0.35 * (1 - p)})`; ellipse(rx + Math.sin(p * 6 + k) * 6, ry - p * 50, 5 + p * 10, 4 + p * 8); ctx.fill();
  }
  ctx.strokeStyle = '#120f0e'; ctx.lineWidth = 2; ctx.strokeRect(w.x, w.y, w.b, w.h);
}

function zeichneFelswand(w) {
  ctx.fillStyle = 'rgba(60,40,20,0.22)'; ctx.fillRect(w.x + 8, w.y + w.h - 6, w.b, 14);   // Schatten
  ctx.fillStyle = '#6e6459'; ctx.fillRect(w.x, w.y, w.b, w.h);
  ctx.fillStyle = '#8f8478'; ctx.fillRect(w.x + 3, w.y + 3, w.b - 6, Math.max(4, w.h - 24));
  ctx.fillStyle = '#5c534a'; ctx.fillRect(w.x, w.y + w.h - 22, w.b, 22);   // Felswand vorne
  ctx.strokeStyle = 'rgba(40,32,26,0.5)'; ctx.lineWidth = 1.5; ctx.beginPath();   // Gesteinsschichten + Risse
  ctx.moveTo(w.x, w.y + w.h - 11); for (let k = 0; k <= w.b; k += 12) ctx.lineTo(w.x + k, w.y + w.h - 11 + (fester(k, w.y) - 0.5) * 5);
  for (let k = 20; k < w.b - 10; k += 37) { ctx.moveTo(w.x + k, w.y + w.h - 22); ctx.lineTo(w.x + k + 4, w.y + w.h - 12); ctx.lineTo(w.x + k - 2, w.y + w.h); }
  ctx.stroke();
  const quer = w.b >= w.h, lang = quer ? w.b : w.h;
  for (let k = 8; k < lang - 4; k += 20) {   // 🪨 Felsbrocken oben drauf
    const z = fester(w.x + k, w.y + k), z2 = fester(k, w.x);
    const bx = quer ? w.x + k : w.x + 8 + z * (w.b - 16), by = quer ? w.y + 6 + z * Math.max(2, w.h - 34) : w.y + k;
    const r = 9 + z2 * 8;
    ctx.fillStyle = '#7d7266'; ellipse(bx + 2, by + 3, r, r * 0.75); ctx.fill();
    ctx.fillStyle = z2 > 0.5 ? '#a1968a' : '#968b7f'; ellipse(bx, by, r, r * 0.75); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; ellipse(bx - r * 0.35, by - r * 0.3, r * 0.35, r * 0.2); ctx.fill();
    if (z > 0.72) { ctx.fillStyle = '#6f9a3c'; ellipse(bx + r * 0.3, by - r * 0.45, r * 0.5, r * 0.25); ctx.fill(); }   // Moos
    if (z2 > 0.9) { ctx.strokeStyle = '#5b8a2c'; ctx.lineWidth = 2; ctx.beginPath(); for (const s2 of [-4, 0, 4]) { ctx.moveTo(bx + s2, by - r * 0.5); ctx.lineTo(bx + s2 * 1.6, by - r * 0.5 - 9); } ctx.stroke(); }   // Grasbüschel
  }
  if (fester(w.x, w.y) > 0.4) {   // 🐦 Eine Möwe sitzt drauf und schaut sich um
    const mx = w.x + w.b * (quer ? 0.3 + fester(w.y, 1) * 0.4 : 0.5), my = w.y + (quer ? 6 : w.h * (0.3 + fester(w.y, 1) * 0.4)), dreh = Math.sin(zeit * 0.8 + w.x) > 0 ? 1 : -1;
    ctx.fillStyle = '#ffffff'; ellipse(mx, my, 8, 5); ctx.fill(); ellipse(mx + dreh * 6, my - 5, 4, 4); ctx.fill();
    ctx.fillStyle = '#9aa4b0'; ellipse(mx - dreh * 2, my - 1, 6, 3); ctx.fill();
    ctx.fillStyle = '#f2b134'; ctx.beginPath(); ctx.moveTo(mx + dreh * 9, my - 6); ctx.lineTo(mx + dreh * 14, my - 5); ctx.lineTo(mx + dreh * 9, my - 4); ctx.fill();
    ctx.fillStyle = '#222'; ellipse(mx + dreh * 7, my - 6, 1, 1); ctx.fill();
  }
  ctx.strokeStyle = '#4a4239'; ctx.lineWidth = 2; ctx.strokeRect(w.x, w.y, w.b, w.h);
}

// ----- ❄️ v74: Schneewälle mit Eiszapfen und Häuser mit verschneitem Dach (Winterdorf) -----
function zeichneSchneeWaende() {
  for (const w of KARTE.waende) { if (w.haus) zeichneDorfHaus(w); else zeichneSchneewall(w); }
}
function zeichneSchneewall(w) {
  ctx.fillStyle = 'rgba(60,90,130,0.18)'; ctx.fillRect(w.x + 6, w.y + w.h - 4, w.b, 10);   // Schatten
  ctx.fillStyle = '#b9cde0'; ctx.fillRect(w.x, w.y, w.b, w.h);
  ctx.fillStyle = '#f4f8fc'; ctx.fillRect(w.x + 2, w.y + 2, w.b - 4, Math.max(4, w.h - 26));   // Oben: frischer Schnee
  ctx.fillStyle = '#d6e3ef'; ctx.fillRect(w.x, w.y + w.h - 26, w.b, 26);                       // Vorderseite: Eisblöcke
  ctx.strokeStyle = 'rgba(120,150,185,0.55)'; ctx.lineWidth = 1.5; ctx.beginPath();
  ctx.moveTo(w.x, w.y + w.h - 13); ctx.lineTo(w.x + w.b, w.y + w.h - 13);
  for (let xx = w.x; xx < w.x + w.b; xx += 30) for (let k = 0; k < 2; k++) { const sx = xx + k * 15; if (sx < w.x + w.b) { ctx.moveTo(sx, w.y + w.h - 26 + k * 13); ctx.lineTo(sx, w.y + w.h - 13 + k * 13); } }
  ctx.stroke();
  ctx.fillStyle = '#ffffff';   // Schnee-Buckel oben drauf
  const quer = w.b >= w.h, lang = quer ? w.b : w.h;
  for (let k = 10; k < lang - 6; k += 18) { const z = fester(w.x + k, w.y); ellipse(quer ? w.x + k : w.x + w.b / 2 + (z - 0.5) * (w.b - 16), quer ? w.y + 4 + z * 6 : w.y + k, 9 + z * 4, 6 + z * 3); ctx.fill(); }
  if (quer) {   // 🧊 Eiszapfen vorne (manche tropfen)
    for (let k = 8; k < w.b - 4; k += 11) {
      const z = fester(k, w.y + w.x), l = 6 + z * 12;
      ctx.fillStyle = 'rgba(200,235,255,0.95)'; ctx.beginPath(); ctx.moveTo(w.x + k - 3, w.y + w.h); ctx.lineTo(w.x + k + 3, w.y + w.h); ctx.lineTo(w.x + k, w.y + w.h + l); ctx.fill();
      if (z > 0.8) { const p = (zeit * 0.7 + z * 3) % 1; ctx.fillStyle = `rgba(170,220,255,${1 - p})`; ellipse(w.x + k, w.y + w.h + l + p * 18, 1.6, 2.4); ctx.fill(); }
    }
  }
  const glitzer = (zeit * 1.3 + w.x * 0.01) % 1;   // ✨ Glitzern
  if (glitzer < 0.15) { ctx.fillStyle = `rgba(255,255,255,${1 - glitzer / 0.15})`; const gx = w.x + fester(w.y, Math.floor(zeit)) * w.b, gy = w.y + 6 + fester(Math.floor(zeit), w.x) * Math.max(4, w.h - 32); ctx.fillRect(gx - 4, gy - 0.6, 8, 1.2); ctx.fillRect(gx - 0.6, gy - 4, 1.2, 8); }
  ctx.strokeStyle = '#8ea7bf'; ctx.lineWidth = 2; ctx.strokeRect(w.x, w.y, w.b, w.h);
}
function zeichneDorfHaus(w) {
  const front = Math.min(70, w.h * 0.45), dachH = w.h - front;
  ctx.fillStyle = 'rgba(40,60,90,0.25)'; ctx.fillRect(w.x + 8, w.y + w.h - 4, w.b, 12);   // Schatten
  // Dach (von oben gesehen) mit Schnee und First
  ctx.fillStyle = '#6b3a2a'; ctx.fillRect(w.x - 6, w.y - 4, w.b + 12, dachH + 8);
  ctx.fillStyle = '#f7fbff'; ctx.fillRect(w.x - 4, w.y - 2, w.b + 8, dachH + 2);
  ctx.fillStyle = '#dfeaf4'; ctx.fillRect(w.x - 4, w.y + dachH * 0.5, w.b + 8, dachH * 0.5);   // Schattenseite
  ctx.strokeStyle = '#c3d3e2'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(w.x - 4, w.y + dachH * 0.5); ctx.lineTo(w.x + w.b + 4, w.y + dachH * 0.5); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.95)'; for (let k = 0; k < w.b + 8; k += 14) { ellipse(w.x - 4 + k, w.y + dachH, 8, 5); ctx.fill(); }   // Schneekante
  // Schornstein mit Rauch
  const kx = w.x + w.b * 0.72, ky = w.y + dachH * 0.3;
  ctx.fillStyle = '#7a4a3a'; ctx.fillRect(kx - 10, ky - 16, 20, 24); ctx.fillStyle = '#fff'; ctx.fillRect(kx - 12, ky - 19, 24, 5);
  for (let i = 0; i < 4; i++) { const p = (zeit * 0.35 + i / 4) % 1; ctx.fillStyle = `rgba(220,225,235,${0.5 * (1 - p)})`; ellipse(kx + Math.sin(p * 5 + i) * 8 + p * 18, ky - 22 - p * 60, 6 + p * 12, 5 + p * 10); ctx.fill(); }
  // Hauswand vorne mit Tür und leuchtenden Fenstern
  ctx.fillStyle = w.haus; ctx.fillRect(w.x, w.y + dachH, w.b, front);
  ctx.strokeStyle = 'rgba(0,0,0,0.15)'; ctx.lineWidth = 1; ctx.beginPath(); for (let yy = w.y + dachH + 10; yy < w.y + w.h; yy += 10) { ctx.moveTo(w.x, yy); ctx.lineTo(w.x + w.b, yy); } ctx.stroke();   // Holzbretter
  const tuer = w.x + w.b / 2;
  ctx.fillStyle = '#4a2c1a'; ctx.fillRect(tuer - 12, w.y + w.h - 38, 24, 38); ctx.fillStyle = '#ffd166'; ellipse(tuer + 7, w.y + w.h - 18, 2, 2); ctx.fill();
  ctx.fillStyle = '#2e6b3a'; ellipse(tuer, w.y + w.h - 46, 9, 9); ctx.fill(); ctx.fillStyle = '#e8322a'; ellipse(tuer, w.y + w.h - 38, 3, 2); ctx.fill();   // Kranz
  const flacker = 0.85 + Math.sin(zeit * 3 + w.x) * 0.08;
  for (const fx of [w.x + w.b * 0.22, w.x + w.b * 0.78]) {
    const fy = w.y + dachH + front * 0.25;
    ctx.fillStyle = `rgba(255,210,110,${0.25 * flacker})`; ellipse(fx, fy + 10, 26, 18); ctx.fill();   // Lichtschein
    ctx.fillStyle = `rgba(255,214,120,${flacker})`; ctx.fillRect(fx - 11, fy, 22, 20);
    ctx.strokeStyle = '#4a2c1a'; ctx.lineWidth = 2.5; ctx.strokeRect(fx - 11, fy, 22, 20); ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx, fy + 20); ctx.moveTo(fx - 11, fy + 10); ctx.lineTo(fx + 11, fy + 10); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.fillRect(fx - 13, fy - 3, 26, 4);   // Schnee auf dem Fensterbrett
  }
  ctx.strokeStyle = '#3a2418'; ctx.lineWidth = 2; ctx.strokeRect(w.x, w.y + dachH, w.b, front);
}

// ----- 🌾 v71: Requisiten (Sachen, die auf der Karte herumstehen) -----
function zeichneRequisit(d) {
  const { x, y } = d, g = d.g || 1;
  ctx.save(); ctx.translate(x, y); ctx.scale(g, g);
  if (d.art !== 'lampe' && d.art !== 'krabbe' && d.art !== 'putzroboter' && d.art !== 'qualle') { ctx.fillStyle = 'rgba(0,0,0,0.2)'; ellipse(0, 4, d.art === 'obstbaum' || d.art === 'weihnachtsbaum' ? 46 : 22, d.art === 'obstbaum' ? 14 : 7); ctx.fill(); }   // Schatten
  switch (d.art) {
    case 'heuballen':
      ctx.fillStyle = '#c99a32'; ctx.fillRect(-26, -34, 34, 36);
      ctx.fillStyle = '#e8bd4a'; ellipse(10, -16, 16, 18); ctx.fill();
      ctx.strokeStyle = '#b5862a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(10, -16, 11, 0, 5.2); ctx.arc(10, -16, 5, 0, 5.2); ctx.stroke();
      ctx.fillStyle = '#d9a93c'; ellipse(-26, -16, 6, 18); ctx.fill();
      ctx.strokeStyle = 'rgba(120,80,20,0.35)'; ctx.lineWidth = 1; ctx.beginPath(); for (let k = -22; k < 6; k += 6) { ctx.moveTo(k, -33); ctx.lineTo(k + 2, 1); } ctx.stroke();
      break;
    case 'heuhaufen':
      ctx.fillStyle = '#d9b24a'; ctx.beginPath(); ctx.ellipse(0, 0, 30, 26, 0, Math.PI, 0); ctx.fill();
      ctx.strokeStyle = '#f2d06b'; ctx.lineWidth = 1.5; ctx.beginPath();
      for (let k = 0; k < 14; k++) { const a = Math.PI + k / 13 * Math.PI; ctx.moveTo(Math.cos(a) * 12, Math.sin(a) * 10); ctx.lineTo(Math.cos(a) * 30, Math.sin(a) * 26); } ctx.stroke();
      ctx.strokeStyle = '#8a6a43'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(18, -2); ctx.lineTo(30, -44); ctx.stroke();   // Heugabel
      ctx.beginPath(); ctx.moveTo(25, -46); ctx.lineTo(28, -56); ctx.moveTo(30, -44); ctx.lineTo(32, -55); ctx.moveTo(35, -42); ctx.lineTo(36, -53); ctx.strokeStyle = '#999'; ctx.lineWidth = 1.5; ctx.stroke();
      break;
    case 'kuerbis':
      ctx.fillStyle = '#c85f12'; ellipse(-7, -10, 9, 11); ctx.fill(); ellipse(7, -10, 9, 11); ctx.fill();
      ctx.fillStyle = '#f08a24'; ellipse(0, -10, 10, 12); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.25)'; ellipse(-3, -15, 3, 4); ctx.fill();
      ctx.fillStyle = '#4a7a22'; ctx.fillRect(-1.5, -26, 3, 6);
      ctx.strokeStyle = '#3d8b37'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(6, -24, 5, Math.PI, 0); ctx.stroke();
      break;
    case 'milchkanne':
      ctx.fillStyle = '#8f9aa6'; ctx.fillRect(-9, -26, 18, 26); ctx.fillStyle = '#b8c2cc'; ctx.fillRect(-9, -26, 6, 26);
      ctx.fillStyle = '#7a8591'; ctx.fillRect(-6, -34, 12, 8); ctx.fillStyle = '#5d6772'; ellipse(0, -35, 7, 3); ctx.fill();
      ctx.strokeStyle = '#5d6772'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, -20, 11, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      break;
    case 'schubkarre':
      ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-30, -18); ctx.lineTo(-6, -12); ctx.moveTo(-26, -16); ctx.lineTo(-24, 0); ctx.stroke();
      ctx.fillStyle = '#2e7dd1'; ctx.beginPath(); ctx.moveTo(-14, -26); ctx.lineTo(22, -26); ctx.lineTo(16, -10); ctx.lineTo(-8, -10); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#7a5230'; ellipse(4, -27, 15, 4); ctx.fill();   // Erde drin
      ctx.fillStyle = '#222'; ellipse(18, -5, 7, 7); ctx.fill(); ctx.fillStyle = '#888'; ellipse(18, -5, 2.5, 2.5); ctx.fill();
      break;
    case 'obstbaum': {
      ctx.fillStyle = '#6b4626'; ctx.fillRect(-6, -50, 12, 52);
      ctx.fillStyle = '#2f7d2a'; for (const [bx, by, br] of [[0, -78, 34], [-24, -62, 24], [24, -62, 24], [0, -100, 22]]) { ellipse(bx, by, br, br * 0.9); ctx.fill(); }
      ctx.fillStyle = '#47a33c'; for (const [bx, by, br] of [[-8, -86, 16], [16, -72, 12], [-22, -66, 10]]) { ellipse(bx, by, br, br * 0.85); ctx.fill(); }
      ctx.fillStyle = '#e8322a'; for (let k = 0; k < 7; k++) { ellipse(-22 + fester(x, k) * 44, -100 + fester(k, y) * 52, 4, 4); ctx.fill(); }
      break;
    }
    case 'ruestung': {   // 🛡️ Ritterrüstung auf Sockel
      ctx.fillStyle = '#5e574d'; ctx.fillRect(-16, -8, 32, 10);
      ctx.fillStyle = '#b8c0cc'; ctx.fillRect(-7, -38, 6, 30); ctx.fillRect(1, -38, 6, 30);   // Beine
      ctx.fillStyle = '#d0d6de'; ctx.beginPath(); ctx.moveTo(-14, -66); ctx.lineTo(14, -66); ctx.lineTo(10, -36); ctx.lineTo(-10, -36); ctx.fill();   // Brust
      ctx.fillStyle = '#9aa4b0'; ctx.fillRect(-20, -66, 7, 24); ctx.fillRect(13, -66, 7, 24);   // Arme
      ctx.fillStyle = '#d0d6de'; ellipse(0, -76, 10, 11); ctx.fill(); ctx.fillStyle = '#2a2f3a'; ctx.fillRect(-7, -79, 14, 3);   // Helm + Sehschlitz
      ctx.fillStyle = '#c0392b'; ctx.beginPath(); ctx.moveTo(0, -87); ctx.quadraticCurveTo(10, -98, 14, -84); ctx.quadraticCurveTo(6, -90, 0, -85); ctx.fill();   // Feder
      ctx.fillStyle = '#2e5fa8'; ctx.beginPath(); ctx.moveTo(14, -62); ctx.lineTo(30, -62); ctx.lineTo(30, -46); ctx.lineTo(22, -38); ctx.lineTo(14, -46); ctx.fill();   // Schild
      ctx.fillStyle = '#ffd23f'; ctx.fillRect(21, -60, 2, 18); ctx.fillRect(16, -54, 12, 2);
      ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(-10, -62, 3, 20);
      break;
    }
    case 'kerzenleuchter': {   // 🕯️ mit 3 flackernden Kerzen
      ctx.fillStyle = '#c9a227'; ctx.fillRect(-2, -50, 4, 50); ctx.fillRect(-10, -4, 20, 4); ctx.fillRect(-16, -50, 32, 3);
      ctx.fillStyle = `rgba(255,200,90,${0.15 + Math.sin(zeit * 7 + x) * 0.05})`; ellipse(0, -66, 30, 22); ctx.fill();
      for (const kx of [-14, 0, 14]) {
        ctx.fillStyle = '#f5f0e0'; ctx.fillRect(kx - 2.5, -64 + (kx ? 4 : 0), 5, 14 - (kx ? 4 : 0));
        const f = Math.sin(zeit * 12 + kx + x) * 1.2;
        ctx.fillStyle = '#ffb030'; ellipse(kx + f * 0.5, -69 + (kx ? 4 : 0), 2.5, 5); ctx.fill(); ctx.fillStyle = '#fff3b0'; ellipse(kx + f * 0.5, -68 + (kx ? 4 : 0), 1.2, 2.5); ctx.fill();
      }
      break;
    }
    case 'banner': {   // 🚩 Fahne an der Stange, weht im Wind
      const farbe = ['#9c2a35', '#2e5fa8', '#2f7a3a'][Math.floor(fester(x, y) * 3)];
      ctx.fillStyle = '#5d3a1e'; ctx.fillRect(-2, -90, 4, 90); ctx.fillStyle = '#c9a227'; ellipse(0, -92, 4, 4); ctx.fill();
      ctx.fillStyle = farbe; ctx.beginPath(); ctx.moveTo(2, -86);
      for (let k = 0; k <= 30; k += 5) ctx.lineTo(2 + k, -86 + Math.sin(zeit * 4 + k * 0.2) * 3);
      for (let k = 30; k >= 0; k -= 5) ctx.lineTo(2 + k, -50 + Math.sin(zeit * 4 + k * 0.2) * 3 + (k === 15 ? -8 : 0));
      ctx.fill();
      text('🐑', 17, -64 + Math.sin(zeit * 4 + 3) * 3, 14, '#fff', 'center', false);
      break;
    }
    case 'taucherhelm': {   // 🤿 alter Messing-Taucherhelm
      ctx.fillStyle = '#b5833a'; ellipse(0, -22, 20, 20); ctx.fill();
      ctx.fillStyle = '#8a6228'; ctx.fillRect(-22, -6, 44, 8);
      ctx.fillStyle = '#1a3a5a'; ellipse(0, -24, 10, 10); ctx.fill(); ctx.strokeStyle = '#d9a441'; ctx.lineWidth = 3; ctx.stroke();
      ctx.strokeStyle = '#8a6228'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-10, -24); ctx.lineTo(10, -24); ctx.moveTo(0, -34); ctx.lineTo(0, -14); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.5)'; ellipse(-8, -32, 4, 3); ctx.fill();
      for (const sx of [-17, 17]) { ctx.fillStyle = '#1a3a5a'; ellipse(sx, -20, 4, 4); ctx.fill(); }
      const p = (zeit * 0.5 + fester(x, y)) % 1; ctx.strokeStyle = `rgba(200,240,255,${1 - p})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(6, -46 - p * 40, 3 + p * 2, 0, 7); ctx.stroke();
      break;
    }
    case 'qualle': {   // 🪼 schwebt auf und ab und leuchtet
      const hoch = Math.sin(zeit * 1.3 + fester(x, y) * 6) * 10, puls = 1 + Math.sin(zeit * 3 + x) * 0.08, farbe = fester(y, x) > 0.5 ? '255,130,220' : '140,200,255';
      ctx.fillStyle = 'rgba(0,0,0,0.15)'; ellipse(0, 2, 14, 5); ctx.fill();
      ctx.translate(0, -60 + hoch);
      ctx.fillStyle = `rgba(${farbe},0.25)`; ellipse(0, 0, 30 * puls, 26); ctx.fill();
      ctx.strokeStyle = `rgba(${farbe},0.7)`; ctx.lineWidth = 2; ctx.beginPath();
      for (let k = -12; k <= 12; k += 6) { ctx.moveTo(k, 0); ctx.quadraticCurveTo(k + Math.sin(zeit * 3 + k) * 6, 16, k, 30); } ctx.stroke();
      ctx.fillStyle = `rgba(${farbe},0.75)`; ctx.beginPath(); ctx.ellipse(0, 0, 16 * puls, 13, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.5)'; ellipse(-5, -6, 4, 3); ctx.fill();
      ctx.translate(0, 60 - hoch);
      break;
    }
    case 'anker':
      ctx.save(); ctx.rotate(-0.3);
      ctx.strokeStyle = '#4a5262'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, -60); ctx.lineTo(0, -6); ctx.moveTo(-14, -48); ctx.lineTo(14, -48); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -22, 18, 0.2, Math.PI - 0.2); ctx.stroke();
      ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, -66, 6, 0, 7); ctx.stroke();
      ctx.fillStyle = '#3f8a2f'; ellipse(-6, -30, 4, 6); ctx.fill(); ctx.restore();   // etwas Algen
      break;
    case 'tiki': {   // 🗿 geschnitzter Holz-Kopf
      ctx.fillStyle = '#6b4626'; ctx.fillRect(-14, -64, 28, 64);
      ctx.fillStyle = '#8a5a2e'; ctx.fillRect(-14, -64, 28, 6); ctx.fillRect(-14, -32, 28, 4);
      ctx.fillStyle = '#2a1a0e'; ctx.fillRect(-10, -52, 8, 6); ctx.fillRect(2, -52, 8, 6); ctx.fillRect(-8, -42, 16, 6);   // Augen + Mund
      ctx.fillStyle = '#fff'; for (let k = 0; k < 4; k++) ctx.fillRect(-7 + k * 4, -42, 2, 3);
      ctx.fillStyle = '#3f8a2f'; for (let k = -2; k <= 2; k++) { ctx.save(); ctx.translate(k * 6, -64); ctx.rotate(k * 0.3); ctx.fillRect(-2, -14, 4, 14); ctx.restore(); }
      ctx.fillStyle = '#c0392b'; ctx.fillRect(-14, -22, 28, 3);
      break;
    }
    case 'fackel': {   // 🔥 flackernde Fackel
      const f = Math.sin(zeit * 13 + x) * 2, g2 = 0.8 + Math.sin(zeit * 9 + y) * 0.2;
      ctx.fillStyle = `rgba(255,150,40,${0.18 * g2})`; ellipse(0, -60, 34, 34); ctx.fill();
      ctx.fillStyle = '#5d3a1e'; ctx.fillRect(-3, -54, 6, 54); ctx.fillStyle = '#3a2412'; ctx.fillRect(-5, -58, 10, 8);
      ctx.fillStyle = '#ff6b1f'; ctx.beginPath(); ctx.moveTo(-7, -58); ctx.quadraticCurveTo(-8 + f, -72, 0 + f, -82 * g2); ctx.quadraticCurveTo(8 + f, -70, 7, -58); ctx.fill();
      ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.moveTo(-3, -58); ctx.quadraticCurveTo(-3 + f, -66, 0 + f, -72 * g2); ctx.quadraticCurveTo(4 + f, -65, 3, -58); ctx.fill();
      break;
    }
    case 'papagei': {   // 🦜 auf einer Stange, wippt und schaut herum
      const wipp = Math.sin(zeit * 2 + x) * 2, dreh = Math.sin(zeit * 0.7 + y) > 0 ? 1 : -1;
      ctx.fillStyle = '#6b4626'; ctx.fillRect(-2, -50, 4, 50); ctx.fillRect(-14, -50, 28, 4);
      ctx.translate(0, wipp);
      ctx.fillStyle = '#2e86c1'; ctx.beginPath(); ctx.moveTo(-dreh * 2, -54); ctx.lineTo(-dreh * 8, -36); ctx.lineTo(dreh * 2, -40); ctx.fill();   // Schwanz
      ctx.fillStyle = '#e8322a'; ellipse(0, -60, 7, 10); ctx.fill();
      ctx.fillStyle = '#ffd23f'; ellipse(-dreh * 3, -58, 3, 6); ctx.fill();   // Flügel
      ctx.fillStyle = '#e8322a'; ellipse(dreh * 2, -72, 6, 6); ctx.fill();
      ctx.fillStyle = '#fff'; ellipse(dreh * 4, -73, 2.5, 2.5); ctx.fill(); ctx.fillStyle = '#222'; ellipse(dreh * 4.5, -73, 1.2, 1.2); ctx.fill();
      ctx.fillStyle = '#333'; ctx.beginPath(); ctx.moveTo(dreh * 6, -73); ctx.quadraticCurveTo(dreh * 12, -72, dreh * 7, -66); ctx.fill();
      ctx.translate(0, -wipp);
      break;
    }
    case 'konsole': {   // 🖥️ Computer-Pult mit blinkenden Knöpfen
      ctx.fillStyle = '#2b3242'; ctx.fillRect(-26, -30, 52, 30);
      ctx.fillStyle = '#3a4252'; ctx.beginPath(); ctx.moveTo(-28, -30); ctx.lineTo(28, -30); ctx.lineTo(22, -52); ctx.lineTo(-22, -52); ctx.fill();
      ctx.fillStyle = '#0b1a2a'; ctx.fillRect(-18, -50, 36, 16);
      ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 1.5; ctx.beginPath(); for (let k = 0; k <= 34; k += 2) { const yy = -42 + Math.sin(k * 0.5 + zeit * 5 + x) * 5; k ? ctx.lineTo(-17 + k, yy) : ctx.moveTo(-17, yy); } ctx.stroke();
      for (let k = 0; k < 6; k++) { const an = Math.sin(zeit * 4 + k * 2.1 + x) > 0; ctx.fillStyle = an ? ['#ff4d4d', '#ffd166', '#4dabf7'][k % 3] : '#1a1e28'; ctx.fillRect(-20 + k * 7, -26, 5, 4); }
      break;
    }
    case 'putzroboter': {   // 🤖 fährt im Kreis und putzt
      const a = zeit * 0.6 + fester(x, y) * 6, px = Math.cos(a) * 40, py = Math.sin(a) * 20;
      ctx.translate(px, py);
      ctx.fillStyle = 'rgba(0,0,0,0.3)'; ellipse(0, 2, 16, 6); ctx.fill();
      ctx.fillStyle = '#c9d2de'; ellipse(0, -6, 15, 9); ctx.fill(); ctx.fillStyle = '#8a94a8'; ctx.fillRect(-15, -6, 30, 5);
      ctx.fillStyle = '#e8eef5'; ellipse(0, -9, 12, 6); ctx.fill();
      ctx.fillStyle = Math.sin(zeit * 6) > 0 ? '#4ade80' : '#1a3a28'; ellipse(0, -10, 3, 2); ctx.fill();
      ctx.fillStyle = '#222'; ellipse(-5, -10, 1.6, 1.6); ctx.fill(); ellipse(5, -10, 1.6, 1.6); ctx.fill();
      ctx.fillStyle = 'rgba(180,230,255,0.3)'; ellipse(-Math.sin(a) * 20, Math.cos(a) * 8, 10, 4); ctx.fill();   // glänzender Boden
      ctx.translate(-px, -py);
      break;
    }
    case 'raumanzug': {   // 🧑‍🚀 Raumanzug am Ständer
      ctx.fillStyle = '#4a5262'; ctx.fillRect(-18, -4, 36, 6); ctx.fillRect(-2, -70, 4, 66);
      ctx.fillStyle = '#e8e8e8'; ctx.fillRect(-14, -58, 28, 34); ctx.fillRect(-12, -26, 10, 22); ctx.fillRect(2, -26, 10, 22);
      ctx.fillRect(-22, -56, 9, 26); ctx.fillRect(13, -56, 9, 26);
      ctx.fillStyle = '#f08a24'; ctx.fillRect(-14, -46, 28, 4);
      ctx.fillStyle = '#e8e8e8'; ellipse(0, -70, 13, 13); ctx.fill(); ctx.fillStyle = '#2a4a7a'; ellipse(0, -70, 9, 8); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.6)'; ellipse(-3, -73, 3, 2); ctx.fill();
      ctx.fillStyle = '#4dabf7'; ctx.fillRect(-6, -54, 6, 5); ctx.fillStyle = '#ff4d4d'; ctx.fillRect(2, -54, 5, 5);
      break;
    }
    case 'gasflaschen':
      for (const [gx, gf] of [[-14, '#2e86c1'], [0, '#27ae60'], [14, '#c0392b']]) {
        ctx.fillStyle = gf; ctx.fillRect(gx - 6, -46, 12, 46); ellipse(gx, -46, 6, 4); ctx.fill();
        ctx.fillStyle = '#9aa4b5'; ctx.fillRect(gx - 2, -54, 4, 7); ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(gx - 4, -42, 2, 38);
      }
      ctx.fillStyle = '#f1c40f'; ctx.fillRect(-21, -26, 42, 4);   // Sicherungsband
      break;
    case 'sonnenschirm': {   // ⛱️ mit Handtuch
      ctx.fillStyle = fester(x, 1) > 0.5 ? '#4dabf7' : '#ff6b6b'; ctx.fillRect(4, -10, 34, 18); ctx.fillStyle = 'rgba(255,255,255,0.7)'; for (let k = 0; k < 3; k++) ctx.fillRect(8 + k * 10, -10, 4, 18);
      ctx.fillStyle = '#ddd'; ctx.fillRect(-1.5, -66, 3, 66);
      const f = ['#ff6b6b', '#ffffff'];
      for (let k = 0; k < 8; k++) { ctx.fillStyle = f[k % 2]; ctx.beginPath(); ctx.moveTo(0, -64); ctx.arc(0, -64, 34, Math.PI + k * Math.PI / 8, Math.PI + (k + 1) * Math.PI / 8); ctx.fill(); }
      ctx.fillStyle = '#ffd166'; ellipse(0, -66, 3, 3); ctx.fill();
      break;
    }
    case 'sandburg':
      ctx.fillStyle = '#d9b874'; ctx.fillRect(-24, -18, 48, 18);
      for (const [tx, th] of [[-20, 30], [0, 40], [20, 30]]) { ctx.fillStyle = '#e3c58a'; ctx.fillRect(tx - 7, -th, 14, th); ctx.fillStyle = '#c9a862'; for (let k = 0; k < 3; k++) ctx.fillRect(tx - 7 + k * 5, -th - 4, 4, 4); }
      ctx.fillStyle = '#8a6a3a'; ctx.beginPath(); ctx.arc(0, -4, 5, Math.PI, 0); ctx.fill();
      ctx.strokeStyle = '#555'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, -40); ctx.lineTo(0, -54); ctx.stroke(); ctx.fillStyle = '#ff4d4d'; dreieck(0, -54, 10, -50, 0, -46);
      ctx.fillStyle = '#ff9f43'; ctx.fillRect(28, -12, 12, 12); ctx.fillRect(31, -16, 6, 4);   // Eimerchen
      break;
    case 'krabbe': {   // 🦀 läuft seitwärts hin und her
      const p = Math.sin(zeit * 0.9 + fester(x, y) * 6) * 30, bein = Math.sin(zeit * 14) * 2;
      ctx.translate(p, 0);
      ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 2; ctx.beginPath();
      for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) { ctx.moveTo(sx * 6, -4 + k * 3); ctx.lineTo(sx * 14, -2 + k * 4 + (k % 2 ? bein : -bein)); }
      ctx.stroke();
      ctx.fillStyle = '#e74c3c'; ellipse(0, -4, 10, 7); ctx.fill();
      for (const sx of [-1, 1]) { ctx.fillStyle = '#e74c3c'; ellipse(sx * 14, -12, 5, 4); ctx.fill(); ctx.fillStyle = '#222'; ellipse(sx * 3, -12, 1.8, 1.8); ctx.fill(); }
      ctx.translate(-p, 0);
      break;
    }
    case 'schatzkiste':
      ctx.fillStyle = '#7a4a26'; ctx.fillRect(-20, -22, 40, 22);
      ctx.fillStyle = '#ffd23f'; for (let k = 0; k < 5; k++) { ellipse(-12 + k * 6, -24 - (k % 2) * 3, 4, 3); ctx.fill(); }
      ctx.fillStyle = '#8a5a2e'; ctx.save(); ctx.translate(-20, -26); ctx.rotate(-0.5); ctx.fillRect(0, -10, 40, 10); ctx.restore();
      ctx.fillStyle = '#c9a227'; ctx.fillRect(-20, -14, 40, 3); ctx.fillRect(-3, -18, 6, 8);
      if (Math.sin(zeit * 3 + x) > 0.9) { ctx.fillStyle = '#fff'; ctx.fillRect(4, -34, 6, 1.5); ctx.fillRect(6.2, -36.5, 1.5, 6); }
      break;
    case 'kokosnuesse':
      for (const [kx, ky] of [[-8, -6], [6, -5], [-1, -13]]) { ctx.fillStyle = '#6b4626'; ellipse(kx, ky, 7, 6); ctx.fill(); ctx.fillStyle = '#3a2412'; ellipse(kx - 2, ky - 1, 1.2, 1.2); ctx.fill(); ellipse(kx + 1, ky - 2, 1.2, 1.2); ctx.fill(); }
      ctx.fillStyle = '#f5f0e0'; ctx.beginPath(); ctx.arc(18, -5, 6, 0, Math.PI); ctx.fill(); ctx.strokeStyle = '#6b4626'; ctx.lineWidth = 2; ctx.stroke();   // halbe Kokosnuss
      break;
    case 'schneemann': {   // ⛄
      for (const [by, br] of [[-12, 16], [-36, 12], [-55, 9]]) { ctx.fillStyle = '#c9d8e6'; ellipse(1.5, by + 1.5, br, br); ctx.fill(); ctx.fillStyle = '#ffffff'; ellipse(0, by, br, br); ctx.fill(); }
      ctx.fillStyle = '#222'; ellipse(-3.5, -58, 1.6, 1.6); ctx.fill(); ellipse(3.5, -58, 1.6, 1.6); ctx.fill(); for (const k of [-34, -40]) { ellipse(0, k, 1.8, 1.8); ctx.fill(); }
      ctx.fillStyle = '#f08a24'; ctx.beginPath(); ctx.moveTo(0, -54); ctx.lineTo(12, -52); ctx.lineTo(0, -51); ctx.fill();   // Karottennase
      ctx.fillStyle = '#d63a3a'; ctx.fillRect(-11, -48, 22, 5); ctx.fillRect(5, -46, 5, 12);   // Schal
      ctx.fillStyle = '#222'; ctx.fillRect(-9, -72, 18, 10); ctx.fillRect(-12, -63, 24, 3);   // Hut
      ctx.strokeStyle = '#6b4626'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-12, -38); ctx.lineTo(-26, -48); ctx.moveTo(12, -38); ctx.lineTo(25, -46); ctx.stroke();
      break;
    }
    case 'schlitten':
      ctx.strokeStyle = '#8a8f99'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-26, -2); ctx.lineTo(22, -2); ctx.arc(22, -9, 7, Math.PI / 2, -Math.PI / 2, true); ctx.stroke();
      ctx.fillStyle = '#b5442e'; ctx.fillRect(-24, -16, 40, 8); ctx.fillStyle = '#8a2f1f'; for (const sx of [-18, 8]) ctx.fillRect(sx, -9, 4, 8);
      ctx.strokeStyle = '#d9a441'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-20, -12); ctx.lineTo(12, -12); ctx.stroke();
      break;
    case 'holzstapel':
      ctx.fillStyle = '#5d3a1e'; ctx.fillRect(-28, -32, 56, 34);
      for (let r2 = 0; r2 < 3; r2++) for (let k = 0; k < 5 - (r2 % 2); k++) { const hx = -22 + k * 11 + (r2 % 2) * 5.5, hy = -6 - r2 * 11; ctx.fillStyle = '#c9925a'; ellipse(hx, hy, 5.5, 5.5); ctx.fill(); ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(hx, hy, 2.5, 0, 7); ctx.stroke(); }
      ctx.fillStyle = '#fff'; ctx.fillRect(-29, -36, 58, 5);   // Schnee drauf
      break;
    case 'lampe': {   // 🏮 Straßenlaterne mit Lichtschein
      const f = 0.85 + Math.sin(zeit * 4 + x) * 0.06;
      ctx.fillStyle = `rgba(255,214,120,${0.18 * f})`; ellipse(0, 0, 46, 18); ctx.fill();
      ctx.fillStyle = '#2b2f3a'; ctx.fillRect(-2.5, -70, 5, 72); ctx.fillRect(-7, -2, 14, 4);
      ctx.fillStyle = `rgba(255,214,120,${0.3 * f})`; ellipse(0, -76, 22, 22); ctx.fill();
      ctx.fillStyle = '#2b2f3a'; ctx.fillRect(-8, -86, 16, 3); ctx.fillRect(-6, -68, 12, 3);
      ctx.fillStyle = `rgba(255,224,140,${f})`; ctx.fillRect(-6, -83, 12, 15);
      ctx.fillStyle = '#fff'; ctx.fillRect(-9, -90, 18, 4);
      break;
    }
    case 'weihnachtsbaum': {   // 🎄 mit blinkenden Lichtern und Stern
      ctx.fillStyle = '#5d3a1e'; ctx.fillRect(-6, -14, 12, 16);
      for (const [ty, tb, th] of [[-14, 46, 40], [-40, 38, 36], [-64, 28, 32]]) { ctx.fillStyle = '#1f5d3a'; dreieck(-tb, ty, tb, ty, 0, ty - th); ctx.fillStyle = '#fff'; ctx.fillRect(-tb + 4, ty - 4, tb * 2 - 8, 3); }
      const farben = ['#ff4d4d', '#ffd166', '#4dabf7', '#ff9ecf'];
      for (let k = 0; k < 12; k++) { const an = Math.sin(zeit * 4 + k * 1.7) > 0; ctx.fillStyle = an ? farben[k % 4] : 'rgba(0,0,0,0.25)'; ellipse(-30 + fester(k, 3) * 60 * (1 - (k % 3) * 0.28), -20 - (k % 3) * 24 - fester(3, k) * 10, 3, 3); ctx.fill(); }
      ctx.fillStyle = '#ffd23f'; text('★', 0, -98, 24, '#ffd23f', 'center', false);
      break;
    }
    case 'huhn': {
      const pick = Math.max(0, Math.sin(zeit * 3 + x * 0.1)) > 0.85, r = fester(x, y) < 0.5 ? 1 : -1;
      ctx.scale(r, 1);
      ctx.fillStyle = '#f4f1ea'; ellipse(0, -9, 10, 8); ctx.fill();
      ctx.fillStyle = '#e8e2d4'; ellipse(-8, -13, 5, 6); ctx.fill();   // Schwanzfedern
      const kx = pick ? 11 : 8, ky = pick ? -6 : -17;
      ctx.fillStyle = '#f4f1ea'; ellipse(kx, ky, 5.5, 5.5); ctx.fill();
      ctx.fillStyle = '#e32b2b'; ellipse(kx, ky - 5, 3, 2.5); ctx.fill(); ellipse(kx + 3, ky + 3, 1.6, 2.4); ctx.fill();
      ctx.fillStyle = '#f2a516'; ctx.beginPath(); ctx.moveTo(kx + 4, ky - 1); ctx.lineTo(kx + 9, ky + 1); ctx.lineTo(kx + 4, ky + 2); ctx.fill();
      ctx.fillStyle = '#000'; ellipse(kx + 1.5, ky - 1, 1, 1); ctx.fill();
      ctx.strokeStyle = '#f2a516'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-2, -2); ctx.lineTo(-3, 3); ctx.moveTo(3, -2); ctx.lineTo(4, 3); ctx.stroke();
      break;
    }
  }
  ctx.restore();
}

// ----- 🏰 Burg-Sachen -----
function zeichneBurgMauern() {
  for (const w of KARTE.waende) {
    if (w.wasser) continue;   // 🪷 v78 (Teich wird beim Boden gemalt)
    ctx.fillStyle = '#5e574d'; ctx.fillRect(w.x, w.y, w.b, w.h);
    ctx.fillStyle = '#8a8274'; ctx.fillRect(w.x + 4, w.y + 4, w.b - 8, Math.max(4, w.h - 34));   // Oben drauf (Wehrgang)
    ctx.fillStyle = '#756d60'; ctx.fillRect(w.x, w.y + w.h - 30, w.b, 30);                       // Vorderseite
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1.5; ctx.beginPath();                  // Steine
    for (let yy = w.y + w.h - 30; yy < w.y + w.h; yy += 10) { ctx.moveTo(w.x, yy); ctx.lineTo(w.x + w.b, yy); }
    for (let xx = w.x; xx < w.x + w.b; xx += 22) for (let k = 0; k < 3; k++) { const yy = w.y + w.h - 30 + k * 10, sx = xx + (k % 2) * 11; if (sx < w.x + w.b) { ctx.moveTo(sx, yy); ctx.lineTo(sx, yy + 10); } }
    ctx.stroke();
    ctx.fillStyle = '#9a9284';   // Zinnen
    if (w.b >= w.h) for (let xx = w.x + 4; xx < w.x + w.b - 10; xx += 24) ctx.fillRect(xx, w.y - 8, 12, 10);
    else for (let yy = w.y + 4; yy < w.y + w.h - 40; yy += 24) { ctx.fillRect(w.x - 6, yy, 8, 12); ctx.fillRect(w.x + w.b - 2, yy, 8, 12); }
    ctx.strokeStyle = '#3e3832'; ctx.lineWidth = 3; ctx.strokeRect(w.x, w.y, w.b, w.h);
  }
  // 🔥 Fackeln an den Toren
  for (const w of KARTE.waende) {
    if (w.b < 200 && w.h < 200) continue;
    const enden = w.b >= w.h ? [[w.x + 10, w.y + w.h - 18], [w.x + w.b - 10, w.y + w.h - 18]] : [[w.x + w.b / 2, w.y + 14], [w.x + w.b / 2, w.y + w.h - 40]];
    for (const [fx, fy] of enden) {
      const f = 0.7 + Math.sin(zeit * 13 + fx) * 0.2;
      ctx.fillStyle = '#5a4030'; ctx.fillRect(fx - 2, fy - 4, 4, 12);
      ctx.fillStyle = `rgba(255,${150 + f * 70},50,${f})`; ellipse(fx, fy - 10, 5, 9); ctx.fill();
    }
  }
}
function zeichneFalltuer(x, y) {   // 🕳️ Holz-Falltür mit Eisenbändern
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(x - 36, y - 20, 76, 46);
  ctx.fillStyle = '#7a5230'; ctx.fillRect(x - 38, y - 24, 76, 46);
  ctx.strokeStyle = '#5a3a20'; ctx.lineWidth = 2; for (let k = -26; k <= 26; k += 13) { ctx.beginPath(); ctx.moveTo(x + k, y - 24); ctx.lineTo(x + k, y + 22); ctx.stroke(); }
  ctx.fillStyle = '#3a3a40'; ctx.fillRect(x - 38, y - 14, 76, 5); ctx.fillRect(x - 38, y + 8, 76, 5);
  ctx.strokeStyle = '#c0c0c8'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x + 22, y, 6, 0, Math.PI * 2); ctx.stroke();   // Ring zum Aufziehen
}
function zeichneFass(d) {
  const { x, y, g } = d;
  ctx.fillStyle = 'rgba(0,0,0,0.22)'; ellipse(x, y + 3, 20 * g, 7 * g); ctx.fill();
  ctx.fillStyle = '#8a5a2b'; rundesRechteck(x - 17 * g, y - 44 * g, 34 * g, 44 * g, 8 * g); ctx.fill();
  ctx.fillStyle = '#3a3a40'; ctx.fillRect(x - 17 * g, y - 36 * g, 34 * g, 4 * g); ctx.fillRect(x - 17 * g, y - 12 * g, 34 * g, 4 * g);
  ctx.fillStyle = '#a0703c'; ellipse(x, y - 44 * g, 16 * g, 5 * g); ctx.fill();
}

// ----- 🚀 Raumschiff-Sachen -----
function zeichneBullauge(x, y) {
  ctx.fillStyle = '#9aa4b5'; ellipse(x, y, 22, 22); ctx.fill();
  ctx.fillStyle = '#05060f'; ellipse(x, y, 16, 16); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.fillRect(x - 6, y - 4, 2, 2); ctx.fillRect(x + 5, y + 3, 2, 2); ctx.fillRect(x + 1, y - 9, 1.5, 1.5);
}
function zeichneKiste(k) {
  const { x, y, g } = k, b = 46 * g;
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ellipse(x, y + 3, b * 0.65, 8 * g); ctx.fill();
  ctx.fillStyle = k.f; ctx.fillRect(x - b / 2, y - b, b, b);
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(x - b / 2, y - b, b, 8 * g);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 3; ctx.strokeRect(x - b / 2, y - b, b, b);
  ctx.beginPath(); ctx.moveTo(x - b / 2, y - b); ctx.lineTo(x + b / 2, y); ctx.stroke();
}
function zeichneSchacht(x, y) {   // Ein Lüftungsschacht mit Gitter
  ctx.fillStyle = '#9aa4b5'; rundesRechteck(x - 42, y - 22, 84, 44, 6); ctx.fill();
  ctx.fillStyle = '#0b0e16'; ctx.fillRect(x - 34, y - 15, 68, 30);
  ctx.strokeStyle = '#6b7484'; ctx.lineWidth = 4;
  for (let i = -26; i <= 26; i += 13) { ctx.beginPath(); ctx.moveTo(x + i, y - 15); ctx.lineTo(x + i, y + 15); ctx.stroke(); }
  ctx.fillStyle = '#ccd3dd'; for (const [dx, dy] of [[-37, -17], [37, -17], [-37, 17], [37, 17]]) { ellipse(x + dx, y + dy, 2.5, 2.5); ctx.fill(); }   // Schrauben
}
function zeichneLuftschleuse(t, offen) {
  const zu = offen ? Math.min(1, (sabotage.alter || 0) * 2) : 0;   // Wie weit die Tür offen ist
  ctx.fillStyle = '#2b3242'; ctx.fillRect(t.x - 95, t.y - 120, 190, 125);   // Rahmen
  ctx.fillStyle = offen ? (KARTE.tiefsee ? '#0a4a7a' : '#05060f') : '#3a4150'; ctx.fillRect(t.x - 75, t.y - 105, 150, 105);
  if (offen && KARTE.tiefsee) { ctx.fillStyle = 'rgba(220,245,255,0.7)'; for (let i = 0; i < 10; i++) { const p = (zeit * 0.8 + i * 0.1) % 1; ellipse(t.x - 70 + (i * 41) % 140, t.y - 5 - p * 95, 3, 3); ctx.fill(); } }   // 🌊 Wasser blubbert rein!
  else if (offen) { ctx.fillStyle = '#fff'; for (let i = 0; i < 10; i++) ctx.fillRect(t.x - 70 + (i * 41) % 140, t.y - 100 + (i * 23) % 95, 2, 2); }
  const b = 75 * (1 - zu * 0.9);
  ctx.fillStyle = '#9aa4b5'; ctx.fillRect(t.x - 75, t.y - 105, b, 105); ctx.fillRect(t.x + 75 - b, t.y - 105, b, 105);   // Zwei Schiebetüren
  ctx.strokeStyle = '#f1c40f'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(t.x - 75, t.y - 20); ctx.lineTo(t.x - 75 + b, t.y - 60); ctx.moveTo(t.x + 75, t.y - 20); ctx.lineTo(t.x + 75 - b, t.y - 60); ctx.stroke();
  const blink = offen && Math.floor(zeit * 4) % 2 === 0;
  ctx.fillStyle = blink ? '#ff3b3b' : (offen ? '#661515' : '#4ade80'); ellipse(t.x, t.y - 132, 12, 8); ctx.fill();
  text(offen ? 'Gatter (OFFEN!)' : 'Gatter', t.x, t.y - 155, 15, offen ? '#ff6b6b' : '#fff');
}

// 🌀 Die verfluchte Glocke: lila Wirbel und Ketten
function zeichneFluchGlocke() {
  const x = GLOCKE.x, y = GLOCKE.y - 68;
  ctx.save();
  for (let i = 0; i < 3; i++) {   // Wirbel
    ctx.strokeStyle = `rgba(190,120,255,${0.7 - i * 0.2})`; ctx.lineWidth = 4 - i;
    ctx.beginPath(); ctx.arc(x, y, 34 + i * 12, zeit * (2 + i) + i, zeit * (2 + i) + i + 4); ctx.stroke();
  }
  ctx.strokeStyle = '#8a8a99'; ctx.lineWidth = 4;   // Kette quer über die Glocke
  ctx.beginPath(); ctx.moveTo(x - 26, y - 20); ctx.lineTo(x + 26, y + 14); ctx.moveTo(x + 26, y - 20); ctx.lineTo(x - 26, y + 14); ctx.stroke();
  ctx.fillStyle = '#5b5b66'; rundesRechteck(x - 8, y - 6, 16, 14, 3); ctx.fill();   // Schloss
  ctx.restore();
  if (Math.random() < 0.3) partikel.push({ x: x + (Math.random() - 0.5) * 70, y: y + 20, vx: 0, vy: -40, t: 0.8, max: 0.8, farbe: zufall(['#c98bff', '#7b3fd1', '#ffffff']), groesse: 4, g: 0 });
  text('🔕', x, y - 48 + Math.sin(zeit * 4) * 3, 22, '#fff', 'center', false);
}

function zeichneLaterneUndGatter() {
  // Laterne
  const l = KARTE.laterne;
  const aus = sabotage && sabotage.art === 'nebel';
  if (!aus) {
    const g = ctx.createRadialGradient(l.x, l.y - 98, 5, l.x, l.y - 98, 70);
    g.addColorStop(0, 'rgba(255,230,120,0.6)'); g.addColorStop(1, 'rgba(255,230,120,0)');
    ctx.fillStyle = g; ellipse(l.x, l.y - 98, 70, 70); ctx.fill();
  }
  ctx.fillStyle = '#333'; ctx.fillRect(l.x - 4, l.y - 85, 8, 85);
  ctx.fillStyle = aus ? '#555' : '#ffe680'; ctx.fillRect(l.x - 13, l.y - 112, 26, 28);
  ctx.strokeStyle = '#333'; ctx.lineWidth = 3; ctx.strokeRect(l.x - 13, l.y - 112, 26, 28);
  text('Laterne', l.x, l.y - 130, 15);

  // Gatter
  const t = KARTE.gatter;
  const offen = sabotage && sabotage.art === 'gatter';
  if (station()) { zeichneLuftschleuse(t, offen); return; }
  ctx.fillStyle = '#6e4b2a';
  ctx.fillRect(t.x - 110, t.y - 60, 8, 60); ctx.fillRect(t.x + 102, t.y - 60, 8, 60);
  ctx.fillRect(t.x - 50, t.y - 75, 10, 75); ctx.fillRect(t.x + 40, t.y - 75, 10, 75);
  ctx.strokeStyle = '#8d6e4c'; ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(t.x - 106, t.y - 45); ctx.lineTo(t.x - 45, t.y - 45); ctx.moveTo(t.x - 106, t.y - 20); ctx.lineTo(t.x - 45, t.y - 20);
  ctx.moveTo(t.x + 45, t.y - 45); ctx.lineTo(t.x + 106, t.y - 45); ctx.moveTo(t.x + 45, t.y - 20); ctx.lineTo(t.x + 106, t.y - 20);
  ctx.stroke();
  ctx.strokeStyle = offen ? '#c0392b' : '#a0703c';
  ctx.beginPath();
  if (offen) {   // Gatter schwingt auf
    ctx.moveTo(t.x - 40, t.y - 55); ctx.lineTo(t.x - 15, t.y + 20);
    ctx.moveTo(t.x - 40, t.y - 25); ctx.lineTo(t.x - 15, t.y + 45);
  } else {
    ctx.moveTo(t.x - 40, t.y - 55); ctx.lineTo(t.x + 40, t.y - 55);
    ctx.moveTo(t.x - 40, t.y - 25); ctx.lineTo(t.x + 40, t.y - 25);
    ctx.moveTo(t.x - 40, t.y - 55); ctx.lineTo(t.x + 40, t.y - 25);
  }
  ctx.stroke();
  text(offen ? 'Gatter (OFFEN!)' : 'Gatter', t.x, t.y - 95, 15, offen ? '#ff6b6b' : '#fff');
}

function zeichneSandwege(c) {   // 🌾 Sandwege mit hellem Rand und Kieselsteinchen
  c.lineCap = 'round'; c.lineJoin = 'round';
  for (const [breite, farbe] of [[46, 'rgba(0,0,0,0.10)'], [40, KARTE.weg]]) {
    c.strokeStyle = farbe; c.lineWidth = breite;
    for (const w of KARTE.wege) { c.beginPath(); c.moveTo(w[0][0], w[0][1]); for (const [x, y] of w.slice(1)) c.lineTo(x, y); c.stroke(); }
  }
  c.fillStyle = 'rgba(120,90,50,0.35)';
  for (const w of KARTE.wege) for (let i = 1; i < w.length; i++) {
    const [ax, ay] = w[i - 1], [bx, by] = w[i], l = Math.hypot(bx - ax, by - ay);
    for (let k = 0; k < l; k += 23) { const z = fester(ax + k, ay - k); c.fillRect(ax + (bx - ax) * k / l + (z - 0.5) * 26, ay + (by - ay) * k / l + (fester(k, ax) - 0.5) * 26, 3, 3); }
  }
}
function zeichneWelt() {
  // Boden
  ctx.fillStyle = KARTE.boden;
  ctx.fillRect(0, 0, WELT_B, WELT_H);
  for (const b of KARTE.boeden || []) { ctx.fillStyle = b.f; ctx.fillRect(b.x, b.y, b.b, b.h); }   // 🏰 Rasen, Stroh, Teppich
  for (const d of deko) if (d.art === 'punkt') { ctx.fillStyle = d.f; ctx.fillRect(d.x, d.y, 3, 3); }
  // Wege (mit Wänden gibt es stattdessen Bodenplatten – außer die Karte hat eigene Sandwege)
  if (KARTE.wege) zeichneSandwege(ctx);   // 🌾 v71
  else if (KARTE.waende) {
    ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= WELT_B; x += 120) { ctx.moveTo(x, 0); ctx.lineTo(x, WELT_H); }
    for (let y = 0; y <= WELT_H; y += 120) { ctx.moveTo(0, y); ctx.lineTo(WELT_B, y); }
    ctx.stroke();
  } else {
    ctx.strokeStyle = KARTE.weg; ctx.lineWidth = 34; ctx.lineCap = 'round';
    for (const o of ORTE) { ctx.beginPath(); ctx.moveTo(GLOCKE.x, GLOCKE.y); ctx.lineTo(o.x, o.y); ctx.stroke(); }
  }
  zeichneWasserWaende(ctx, true);   // 🌊 v75
  ctx.fillStyle = KARTE.platz; ellipse(GLOCKE.x, GLOCKE.y, 150, KARTE.waende ? 90 : 110); ctx.fill();
  // Rand: Zaun, Meer oder Raumschiff-Wand
  if (KARTE.rand === 'all') {
    ctx.strokeStyle = '#2b3242'; ctx.lineWidth = 70;
    ctx.strokeRect(0, 0, WELT_B, WELT_H);
    ctx.strokeStyle = '#f1c40f'; ctx.lineWidth = 8; ctx.setLineDash([24, 18]);   // Warnstreifen
    ctx.strokeRect(40, 40, WELT_B - 80, WELT_H - 80); ctx.setLineDash([]);
    for (let x = 150; x < WELT_B - 100; x += 300) zeichneBullauge(x, 17);   // Runde Fenster ins All
    for (let x = 150; x < WELT_B - 100; x += 300) zeichneBullauge(x, WELT_H - 17);
    ctx.fillStyle = `rgba(125,249,255,${0.5 + Math.sin(zeit * 3) * 0.3})`;   // Blaue Lichtleisten
    ctx.fillRect(35, 100, 4, WELT_H - 200); ctx.fillRect(WELT_B - 39, 100, 4, WELT_H - 200);
  } else if (KARTE.rand === 'tiefsee') {   // 🌊 Dicke Stationswand mit runden Fenstern ins Meer
    ctx.strokeStyle = '#2d3e4f'; ctx.lineWidth = 70; ctx.strokeRect(0, 0, WELT_B, WELT_H);
    ctx.strokeStyle = '#3fa7d6'; ctx.lineWidth = 6; ctx.setLineDash([30, 14]); ctx.strokeRect(40, 40, WELT_B - 80, WELT_H - 80); ctx.setLineDash([]);
    for (let x = 150; x < WELT_B - 100; x += 300) { zeichneMeerFenster(x, 17); zeichneMeerFenster(x, WELT_H - 17); }
    for (let y = 200; y < WELT_H - 100; y += 300) { zeichneMeerFenster(17, y); zeichneMeerFenster(WELT_B - 17, y); }
  } else if (KARTE.rand === 'lava') {   // 🌋 Rundherum blubbert Lava!
    ctx.strokeStyle = '#d9381e'; ctx.lineWidth = 80;
    ctx.strokeRect(0, 0, WELT_B, WELT_H);
    ctx.strokeStyle = '#ff8a2a'; ctx.lineWidth = 22; ctx.strokeRect(-4, -4, WELT_B + 8, WELT_H + 8);
    ctx.strokeStyle = `rgba(255,200,70,${0.6 + Math.sin(zeit * 3) * 0.3})`; ctx.lineWidth = 6;   // Glühende Kante
    ctx.strokeRect(38, 38, WELT_B - 76, WELT_H - 76);
    ctx.strokeStyle = '#3a2a26'; ctx.lineWidth = 8; ctx.strokeRect(45, 45, WELT_B - 90, WELT_H - 90);   // Schwarzer Fels am Ufer
    for (let i = 0; i < 48; i++) {   // Blubberblasen
      const u = (i * 0.618) % 1, seite = i % 4, r = 4 + Math.max(0, Math.sin(zeit * 2.5 + i * 1.7)) * 9;
      const x = seite < 2 ? u * WELT_B : (seite === 2 ? 18 : WELT_B - 18), y = seite < 2 ? (seite === 0 ? 18 : WELT_H - 18) : u * WELT_H;
      ctx.fillStyle = '#ffd23f'; ellipse(x, y, r, r * 0.7); ctx.fill();
    }
  } else if (KARTE.rand === 'meer') {
    ctx.strokeStyle = '#3a9ad9'; ctx.lineWidth = 80;
    ctx.strokeRect(0, 0, WELT_B, WELT_H);
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 4;
    const welle = Math.sin(zeit * 2) * 3;
    ctx.strokeRect(40 + welle, 40 + welle, WELT_B - 80 - welle * 2, WELT_H - 80 - welle * 2);
  } else {
    ctx.strokeStyle = '#8d6e4c'; ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, WELT_B - 20, WELT_H - 20);
  }
  // Bäume
  for (const d of deko) {
    if (d.art === 'tannen') zeichneTanne(d);
    if (d.art === 'palmen') zeichnePalme(d);
    if (d.art === 'kiste') zeichneKiste(d);
    if (d.art === 'spalte') zeichneLavaSpalte(d);
    if (d.art === 'lavastein') zeichneLavastein(d);
    if (d.art === 'fass') zeichneFass(d);   // 🏰
    if (d.req) zeichneRequisit(d);   // 🌾 v71
    if (d.art === 'seetang') zeichneSeetang(d);   // 🌊
    if (d.art === 'koralle') zeichneKoralle(d);
  }
  // Gruben (im Raumschiff: Lüftungsschächte)
  if (station()) for (const g of KARTE.gruben) zeichneSchacht(g.x, g.y);
  else if (KARTE.rand === 'lava') for (const g of KARTE.gruben) zeichneHoehle(g.x, g.y);
  else if (KARTE.wandStil === 'burg') for (const g of KARTE.gruben) zeichneFalltuer(g.x, g.y);   // 🏰
  else for (const g of KARTE.gruben) {
    ctx.fillStyle = '#6b4f3a'; ellipse(g.x, g.y, 40, 19); ctx.fill();
    ctx.fillStyle = '#140c06'; ellipse(g.x, g.y + 1, 32, 13); ctx.fill();
    ctx.fillStyle = '#8a8a8a';
    ellipse(g.x - 38, g.y + 6, 7, 5); ctx.fill(); ellipse(g.x + 36, g.y - 6, 6, 4); ctx.fill();
  }
  if (KARTE.waende) { zeichneWaende(); zeichneWandSchaechte(); }
  // Orte
  for (const o of ORTE) zeichneOrt(o);
  zeichneLaterneUndGatter();
  // Glocke
  ctx.fillStyle = '#6e4b2a'; ctx.fillRect(GLOCKE.x - 4, GLOCKE.y - 90, 8, 80);
  ctx.fillRect(GLOCKE.x - 30, GLOCKE.y - 92, 60, 8);
  ctx.fillStyle = glockeGenutzt ? '#999' : '#f1c40f';
  ctx.beginPath();
  ctx.moveTo(GLOCKE.x - 16, GLOCKE.y - 55);
  ctx.quadraticCurveTo(GLOCKE.x - 14, GLOCKE.y - 84, GLOCKE.x, GLOCKE.y - 84);
  ctx.quadraticCurveTo(GLOCKE.x + 14, GLOCKE.y - 84, GLOCKE.x + 16, GLOCKE.y - 55);
  ctx.fill();
  text('Glocke', GLOCKE.x, GLOCKE.y - 105, 16);
  if (fluchAktiv()) zeichneFluchGlocke();
  // Deine Aufgaben-Markierungen
  for (const i of spieler.aufgaben) {
    const o = ORTE[i];
    const puls = 1 + Math.sin(zeit * 4) * 0.15;
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4;
    ellipse(o.x, o.y, 30 * puls, 14 * puls); ctx.stroke();
    text('!', o.x, o.y - 40, 26, '#ffd166');
  }
}

// 🔦 Werwolf-Jagd: Alles ist stockdunkel – nur deine Taschenlampe leuchtet!
let dunkelC = null;
function lichtKegel(c, s, r, farbe, staerke) {   // Ein Lichtkegel in Blickrichtung (plus ein kleiner Schein drumherum)
  const x = s.x - kamera.x, y = s.y - kamera.y;
  let g = c.createRadialGradient(x, y, 10, x, y, JAGD_NAH);
  g.addColorStop(0, `rgba(${farbe},${staerke})`); g.addColorStop(1, `rgba(${farbe},0)`);
  c.fillStyle = g; c.beginPath(); c.arc(x, y, JAGD_NAH, 0, Math.PI * 2); c.fill();
  g = c.createRadialGradient(x, y, 15, x, y, r);
  g.addColorStop(0, `rgba(${farbe},${staerke})`); g.addColorStop(0.7, `rgba(${farbe},${staerke * 0.75})`); g.addColorStop(1, `rgba(${farbe},0)`);
  c.fillStyle = g; c.beginPath(); c.moveTo(x, y); c.arc(x, y, r, (s.blick || 0) - JAGD_LAMPE_WINKEL, (s.blick || 0) + JAGD_LAMPE_WINKEL); c.closePath(); c.fill();
}
function zeichneLampenDunkel() {
  if (!dunkelC) { dunkelC = document.createElement('canvas'); dunkelC.width = W; dunkelC.height = H; }
  const d = dunkelC.getContext('2d');
  d.globalCompositeOperation = 'source-over';
  d.clearRect(0, 0, W, H);
  d.fillStyle = 'rgba(4,6,18,0.95)'; d.fillRect(0, 0, W, H);
  d.globalCompositeOperation = 'destination-out';   // Das Licht "radiert" die Dunkelheit weg
  if (spieler.inGrube == null) lichtKegel(d, spieler, JAGD_LAMPE_WEITE, '0,0,0', 1);
  else { const g = d.createRadialGradient(spieler.x - kamera.x, spieler.y - kamera.y, 5, spieler.x - kamera.x, spieler.y - kamera.y, 60); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = g; d.fillRect(0, 0, W, H); }
  d.globalCompositeOperation = 'source-over';
  ctx.drawImage(dunkelC, 0, 0);
  // 👀 Rote Werwolf-Augen im Dunkeln ...
  if (wolf && wolf !== spieler && jagdZ.phase === 'jagd' && wolf.lebt && !imLicht(wolf) && dist(wolf, spieler) < 520) {
    const x = wolf.x - kamera.x + wolf.richtung * 30, y = wolf.y - kamera.y - 20, blinzeln = Math.sin(zeit * 1.7) > 0.95;
    if (!blinzeln) {
      ctx.save(); ctx.shadowColor = '#ff2a2a'; ctx.shadowBlur = 12; ctx.fillStyle = '#ff3a3a';
      ellipse(x - 5, y, 3.5, 2.5); ctx.fill(); ellipse(x + 5, y, 3.5, 2.5); ctx.fill();
      ctx.restore();
    }
  }
}

// 🧱 Alles, was hinter einer Wand liegt, wird dunkel
let schattenC = null;
function zeichneWandSchatten() {
  if (!schattenC) { schattenC = document.createElement('canvas'); schattenC.width = W; schattenC.height = H; }
  const d = schattenC.getContext('2d');
  d.globalCompositeOperation = 'source-over';
  d.clearRect(0, 0, W, H);
  d.fillStyle = 'rgba(8,10,22,0.93)'; d.fillRect(0, 0, W, H);
  d.globalCompositeOperation = 'destination-out';
  const punkte = sichtVieleck(spieler.x, spieler.y, 1400);
  d.fillStyle = '#000'; d.beginPath();
  punkte.forEach((p, i) => { const x = p.x - kamera.x, y = p.y - kamera.y; if (i) d.lineTo(x, y); else d.moveTo(x, y); });
  d.closePath(); d.fill();
  d.globalCompositeOperation = 'source-over';
  ctx.drawImage(schattenC, 0, 0);
}

function zeichneDunkel() {
  if (lampenModus() && spieler.lebt && zustand === 'spiel') { zeichneLampenDunkel(); return; }
  const sx = spieler.x - kamera.x, sy = spieler.y - kamera.y;
  const nebel = sabotage && sabotage.art === 'nebel';
  const farbe = nebel ? '90,95,110' : '10,15,40';
  const g = ctx.createRadialGradient(sx, sy, Math.max(10, sicht - 70), sx, sy, sicht + 10);
  g.addColorStop(0, `rgba(${farbe},0)`);
  g.addColorStop(1, `rgba(${farbe},${nebel ? 0.92 : 0.75})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // 🐺 Als Wolf siehst du einen Kreis: So weit sieht ein Schaf!
  if (spielerIstWolf) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 3;
    ctx.setLineDash([14, 10]);           // gestrichelte Linie
    ctx.lineDashOffset = -zeit * 20;     // die Striche wandern langsam im Kreis
    ctx.beginPath();
    ctx.arc(sx, sy, SICHT, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

// Schnee, Pfeil zur Sabotage und roter Rand
function zeichneExtras() {
  zeichneAlarm();   // 🚨
  if (KARTE.rand === 'lava') {   // 🌋 Glühende Funken steigen auf
    for (let i = 0; i < 40; i++) {
      const x = (i * 97.3 + Math.sin(zeit * 0.7 + i) * 30 + W * 5) % W;
      const y = H - ((zeit * (25 + (i * 13) % 30) + i * 61) % (H + 20));
      ctx.fillStyle = `rgba(255,${140 + (i * 37) % 100},40,${0.5 + 0.4 * Math.sin(zeit * 5 + i)})`;
      ctx.fillRect(x, y, 3, 3);
    }
  }
  if (KARTE.schnee) {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (const f of schneeflocken) {
      const x = (f.x + Math.sin(zeit + f.p) * 20 + W) % W;
      const y = (f.y + zeit * f.v) % H;
      ellipse(x, y, 2.5, 2.5); ctx.fill();
    }
  }
  // 😱 Angsthase: Pfeil zur Wolle (für alle sichtbar)
  if (zustand === 'spiel') {
    for (const w of wolle) {
      if (!w.angst) continue;
      const sx = w.x - kamera.x, sy = w.y - kamera.y;
      const puls = 1 + Math.sin(zeit * 8) * 0.15;
      if (sx > 30 && sx < W - 30 && sy > 30 && sy < H - 30) {
        ctx.strokeStyle = '#ff4d4d'; ctx.lineWidth = 4;
        ellipse(sx, sy, 34 * puls, 20 * puls); ctx.stroke();
        text('😱', sx, sy - 40, 26 * puls, '#fff', 'center', false);
      } else {
        // Pfeil am Bildschirmrand
        const px = spieler.x - kamera.x, py = spieler.y - kamera.y;
        const winkel = Math.atan2(sy - py, sx - px);
        const dx = Math.cos(winkel), dy = Math.sin(winkel);
        const rand = 45;
        const f = Math.min(dx ? (dx > 0 ? W - rand - px : rand - px) / dx : 1e9, dy ? (dy > 0 ? H - rand - py : rand - py) / dy : 1e9);
        const ax = px + dx * f, ay = py + dy * f;
        ctx.save(); ctx.translate(ax, ay); ctx.rotate(winkel); ctx.scale(puls, puls);
        ctx.fillStyle = '#ff4d4d'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(22, 0); ctx.lineTo(-12, -16); ctx.lineTo(-5, 0); ctx.lineTo(-12, 16); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.restore();
        text('😱', ax - dx * 30, ay - dy * 30, 22, '#fff', 'center', false);
      }
    }
  }
  if (!sabotage || zustand !== 'spiel') return;
  if (sabotage.art === 'gatter') {
    ctx.strokeStyle = `rgba(255,0,0,${0.35 + 0.3 * Math.sin(zeit * 8)})`;
    ctx.lineWidth = 16;
    ctx.strokeRect(0, 0, W, H);
  }
  if (sabotage.art === 'fluch') {   // 🌀 Lila Fluch-Rand
    ctx.strokeStyle = `rgba(160,80,255,${0.3 + 0.2 * Math.sin(zeit * 3)})`;
    ctx.lineWidth = 12;
    ctx.strokeRect(0, 0, W, H);
  }
  if (!spielerIstWolf) {
    const p = sabotagePunkt();
    const d = dist(p, spieler);
    if (d > 150) {
      const w = Math.atan2(p.y - spieler.y, p.x - spieler.x);
      const sx = spieler.x - kamera.x + Math.cos(w) * 75, sy = spieler.y - kamera.y + Math.sin(w) * 75;
      ctx.save(); ctx.translate(sx, sy); ctx.rotate(w);
      ctx.fillStyle = sabotage.art === 'gatter' ? '#ff4d4d' : sabotage.art === 'fluch' ? '#c98bff' : '#ffe680';
      ctx.strokeStyle = '#000'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(-10, -13); ctx.lineTo(-4, 0); ctx.lineTo(-10, 13); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.restore();
    }
  }
}

function zeichneJagdHUD() {   // 🌕 Werwolf-Jagd: Zeit und was du tun sollst
  const J = jagdZ, zaehlt = J.phase === 'zaehlen';
  ctx.fillStyle = spielerIstWolf ? 'rgba(70,10,20,0.85)' : 'rgba(20,20,50,0.85)';
  rundesRechteck(14, 12, 320, 100, 10); ctx.fill();
  let z1, z3;
  if (!spieler.lebt) { z1 = '👻 Du bist ein Geist!'; z3 = 'Schau zu, ob die Schafe es schaffen!'; }
  else if (spielerIstWolf && J.sns) { z1 = zaehlt ? '🙈 Augen zu! Du zählst ...' : J.finale ? '🌕 Du bist jetzt ein WERWOLF!' : `🎭 Du siehst aus wie: ${spieler.verkleidet ? spieler.verkleidet.als.name : '?'}`; z3 = J.finale ? 'Fang die letzten Schafe!' : `Q = neue Gestalt${spieler.snsPause > 0 ? ` (in ${Math.ceil(spieler.snsPause)} s)` : ''} · Schleich dich an!`; }
  else if (spielerIstWolf) { z1 = zaehlt ? '🙈 Augen zu! Du zählst ...' : '🌕 Du bist der WERWOLF!'; z3 = 'Fang alle Schafe! In Gruben kommst du nicht.'; }
  else if (J.sns) { z1 = zaehlt ? `🏃 Lauf weg! ${wolf ? wolf.name : '?'} zählt ...` : J.finale ? '🔥 Er zeigt sich! LAUF!' : '🎭 Wer ist der Doppelgänger?'; z3 = `🕳️ Noch ${spieler.grubenUebrig ?? 0} Grubensprünge · Gibt es ein Schaf ZWEIMAL? 👀`; }
  else { z1 = zaehlt ? '🏃 Lauf weg! Der Werwolf zählt ...' : '🐑 Lauf vor dem Werwolf weg!'; z3 = `🕳️ Noch ${spieler.grubenUebrig ?? 0} Grubensprünge · Werwolf: ${wolf ? wolf.name : '?'}`; }
  text(z1, 26, 32, 16, spielerIstWolf ? '#ff6b6b' : '#ffd166', 'left', false);
  const sek = Math.max(0, Math.ceil(zaehlt ? J.t : J.rest));
  const finale = J.finale && !zaehlt;
  text(zaehlt ? `⏳ Noch ${sek} Sekunden zählen` : `${finale ? '🔥' : '☀️'} Sonnenaufgang in ${Math.floor(sek / 60)}:${String(sek % 60).padStart(2, '0')}`, 26, 60, finale ? 17 + Math.sin(zeit * 8) * 1.5 : 16, finale ? '#ff6b6b' : '#fff', 'left', false);
  if (jagdBlitz > 0) { ctx.fillStyle = `rgba(255,30,20,${jagdBlitz * 0.45})`; ctx.fillRect(0, 0, W, H); }   // 🔥 Roter Blitz
  if (finale && zustand === 'spiel') {
    const gross = 1 + Math.max(0, (jagdBlitz - 0.5)) * 1.2;
    text('🔥 FINALE JAGD 🔥', W / 2, spielerIstWolf ? 40 : 88, 22 * gross, '#ff4d4d');
    zeichneWitterung();
  }
  text(z3, 26, 88, 12, '#c9c3ff', 'left', false);
  // Deine Aufgaben (jede bringt die Sonne früher!)
  if (!spielerIstWolf && spieler.lebt && spieler.alleAufgaben.length) {
    ctx.fillStyle = 'rgba(20,20,50,0.8)';
    rundesRechteck(14, 118, 260, 30 + spieler.alleAufgaben.length * 22, 10); ctx.fill();
    text(`Aufgaben (je ⏩ ${JAGD_AUFGABE_ZEIT} s früher Sonne):`, 26, 134, 13, '#ffd166', 'left', false);
    spieler.alleAufgaben.forEach((i, n) => {
      const fertig = !spieler.aufgaben.includes(i);
      text(`${fertig ? '✅' : '⬜'} ${ORTE[i].aufgabe}`, 26, 158 + n * 22, 13, fertig ? '#8f8' : '#fff', 'left', false);
    });
  }
  // 📡 Wolf-Detektor (wie bei Among Us)
  if (!zaehlt && !spielerIstWolf && spieler.lebt) {
    const n = wolfNaehe(), x = W / 2 - 150, y = 12, teile = 10, an = Math.ceil(n * teile - 0.01);
    ctx.fillStyle = 'rgba(20,20,50,0.85)'; rundesRechteck(x, y, 300, 54, 10); ctx.fill();
    if (n > 0.7) { ctx.strokeStyle = `rgba(255,60,60,${0.5 + Math.sin(zeit * 12) * 0.5})`; ctx.lineWidth = 4; rundesRechteck(x - 2, y - 2, 304, 58, 12); ctx.stroke(); }
    text(n > 0.7 ? `📡 ${jaegerName().toUpperCase()} GANZ NAH!` : n > 0.35 ? `📡 ${jaegerName()} in der Nähe ...` : '📡 Wolf-Detektor', W / 2, y + 14, 13, n > 0.7 ? '#ff6b6b' : '#fff', 'center', false);
    for (let i = 0; i < teile; i++) {
      const f = i / (teile - 1);
      ctx.fillStyle = i < an ? `rgb(${Math.round(80 + 175 * f)},${Math.round(220 - 170 * f)},60)` : 'rgba(255,255,255,0.15)';
      rundesRechteck(x + 12 + i * 28, y + 28, 24, 18, 4); ctx.fill();
    }
  }
  if (zaehlt && zustand === 'spiel') {   // Der große Countdown
    if (spielerIstWolf) {
      ctx.fillStyle = 'rgba(0,0,0,0.88)'; ctx.fillRect(0, 0, W, H);
      text('🙈 Augen zu und zählen!', W / 2, H / 2 - 90, 34, '#ff9a9a');
      text(String(sek), W / 2, H / 2 + 10, 120 + Math.sin(zeit * 8) * 6, '#ff4d4d');
      text(J.sns ? 'Gleich verwandelst du dich in ein Schaf ... 🎭' : 'Gleich bist du ein Werwolf ... 🌕', W / 2, H / 2 + 110, 20, '#c9c3ff', 'center', false);
    } else {
      text(`Der ${jaegerName()} zählt: ${sek}`, W / 2, 70, 34 + (sek <= 5 ? Math.sin(zeit * 10) * 3 : 0), sek <= 5 ? '#ff4d4d' : '#ffd166');
      text('LAUF! 🏃💨', W / 2, 108, 22, '#fff');
    }
  }
}

function zeichneHUD() {
  if (jagdZ) zeichneJagdHUD();
  else {
  // Fortschritt der Herde
  ctx.fillStyle = 'rgba(20,20,50,0.8)';
  rundesRechteck(14, 12, 300, 60, 10); ctx.fill();
  text('Aufgaben der Herde', 26, 28, 14, '#fff', 'left', false);
  ctx.fillStyle = '#333'; ctx.fillRect(26, 42, 276, 18);
  ctx.fillStyle = '#4ade80'; ctx.fillRect(26, 42, 276 * fortschritt(), 18);

  if (!spieler.lebt) {
    ctx.fillStyle = 'rgba(60,60,90,0.85)';
    rundesRechteck(14, 80, 300, 96, 10); ctx.fill();
    text('👻 Du bist ein Geist!', 26, 98, 16, '#e0e0ff', 'left', false);
    text('Niemand kann dich sehen.', 26, 122, 13, '#fff', 'left', false);
    text('Schau zu, ob die Herde gewinnt!', 26, 150, 14, '#ffd166', 'left', false);
  } else if (spielerIstWolf) {
    ctx.fillStyle = 'rgba(70,10,20,0.85)';
    rundesRechteck(14, 80, 300, 96, 10); ctx.fill();
    text('🐺 Du bist der Wolf!', 26, 98, 16, '#ff6b6b', 'left', false);
    const freunde = woelfe.filter(w => !w.istSpieler && w.lebt).map(w => w.name);
    text(freunde.length ? `Wolf-Freund: ${freunde.join(', ')} 🐺` : 'Friss die Schafe, bevor sie fertig sind!', 26, 122, 13, freunde.length ? '#ff9a9a' : '#fff', 'left', false);
    if (spieler.cooldown > 0) text(`Fressen in ${Math.ceil(spieler.cooldown)} Sekunden ...`, 26, 150, 15, '#c9c3ff', 'left', false);
    else text('Fressen ist bereit! 😋', 26, 150, 15, '#4ade80', 'left', false);
  } else if (spieler.rolle === 'schaefer') {
    ctx.fillStyle = 'rgba(30,80,40,0.85)';
    rundesRechteck(14, 80, 300, 96, 10); ctx.fill();
    text('🧑‍🌾 Du bist der Schäfer!', 26, 98, 16, '#9be89b', 'left', false);
    text('Keine Aufgaben: Finde den Wolf!', 26, 122, 13, '#fff', 'left', false);
    text('Triffst du ein Schaf, musst DU gehen!', 26, 150, 13, '#ffd166', 'left', false);
    zeichneHirtenstab(290, 130, 0.8, 0.2);
  } else if (spieler.rolle === 'geier') {
    ctx.fillStyle = 'rgba(90,55,30,0.88)';
    rundesRechteck(14, 80, 300, 96, 10); ctx.fill();
    text('🦅 Du bist der Geier!', 26, 98, 16, '#e0b48a', 'left', false);
    text('Friss Wolle (E), bevor sie jemand meldet!', 26, 122, 13, '#fff', 'left', false);
    const n = spieler.geierWolle || 0, ziel = geierZiel();
    for (let i = 0; i < ziel; i++) text(i < n ? '🧶' : '⬜', 30 + i * 28, 152, 18, '#fff', 'left', false);
    text(`${n} / ${ziel}`, 40 + ziel * 28, 152, 15, '#ffd166', 'left', false);
  } else if (spieler.rolle === 'ziege') {
    ctx.fillStyle = 'rgba(120,70,10,0.85)';
    rundesRechteck(14, 80, 300, 96, 10); ctx.fill();
    text('🐐 Du bist die Ziege!', 26, 98, 16, '#ffb347', 'left', false);
    text('Lass dich beim Herden-Treffen verjagen!', 26, 122, 13, '#fff', 'left', false);
    text('Tipp: Benimm dich verdächtig! 😏', 26, 150, 14, '#ffd166', 'left', false);
  } else {
  // Deine Aufgaben
  ctx.fillStyle = 'rgba(20,20,50,0.8)';
  rundesRechteck(14, 80, 240, 30 + spieler.alleAufgaben.length * 22, 10); ctx.fill();
  text('Deine Aufgaben:', 26, 96, 14, '#ffd166', 'left', false);
  spieler.alleAufgaben.forEach((i, n) => {
    const fertig = !spieler.aufgaben.includes(i);
    text(`${fertig ? '✅' : '⬜'} ${ORTE[i].aufgabe}${ORTE[i].beweis ? ' ✨' : ''}`, 26, 120 + n * 22, 13, fertig ? '#8f8' : (ORTE[i].beweis ? '#fff4b0' : '#fff'), 'left', false);
  });
  }
  }

  // Anzahl Schafe
  const lebend = schafe.filter(s => s.lebt && !(jagdZ && s.istWolf)).length;
  ctx.fillStyle = 'rgba(20,20,50,0.8)';
  rundesRechteck(W - 194, 12, 180, 36, 10); ctx.fill();
  text(`🐑 Noch ${lebend} Schafe`, W - 104, 30, 15, '#fff', 'center', false);

  // Sabotage-Knöpfe für den Wolf
  if (spielerIstWolf && zustand === 'spiel' && !miniSpiel && !jagdZ && !E.sns) {
    const bereit = !sabotage && sabotagePause <= 0;
    [[SAB_NEBEL, '🌫️ Nebel [1]'], [SAB_GATTER, '🚪 Gatter [2]'], [SAB_FLUCH, '🌀 Fluch [3]']].forEach(([r, t]) => {
      ctx.fillStyle = bereit ? (imRechteck(maus, r) ? '#ff8a8a' : 'rgba(200,40,60,0.9)') : 'rgba(80,60,70,0.8)';
      rundesRechteck(r.x, r.y, r.w, r.h, 10); ctx.fill();
      text(t, r.x + r.w / 2, r.y + r.h / 2, 15, bereit ? '#fff' : '#aaa', 'center', false);
    });
    if (!bereit && !sabotage) text(`Sabotage in ${Math.ceil(sabotagePause)} s`, W - 104, SAB_FLUCH.y + 62, 13, '#c9c3ff', 'center', false);
  }

  // In der Grube
  if (spieler.inGrube != null && zustand === 'spiel') {
    ctx.fillStyle = 'rgba(20,12,6,0.9)';
    rundesRechteck(W / 2 - 200, H - 190, 400, 40, 10); ctx.fill();
    text(jagdZ || (spieler.rolle === 'maehneur' && !spielerIstWolf) ? `🕳️ In der Grube! Noch ${Math.max(0, Math.ceil((jagdZ ? JAGD_GRUBE_MAX : (E.maehneurZeit ?? MAEHNEUR_ZEIT)) - (zeit - (spieler.grubeStart ?? zeit))))} s · 1 2 3 / Pfeil klicken · E raus` : '🕳️ In der Grube! Pfeil klicken oder 1 2 3 · E raus', W / 2, H - 170, 16, '#fff', 'center', false);
    zeichneSchachtKarte();
    zeichneKnopf(GRUBE_LINKS, '◀ Grube', '#c9a27a');
    zeichneKnopf(GRUBE_RAUS, '⬆ Raus', '#ffd166');
    zeichneKnopf(GRUBE_RECHTS, 'Grube ▶', '#c9a27a');
  }

  // Deine Rolle (unten links)
  if (zustand === 'spiel' && !miniSpiel && !touchModus && spieler.lebt && !jagdZ) {
    const r = ROLLEN[spieler.rolle];
    const a = rollenAktion();
    const bereit = a && spieler.faehigkeit <= 0 && a.moeglich;
    ctx.fillStyle = bereit ? (imRechteck(maus, ROLLE_KNOPF) ? '#8fd3ff' : 'rgba(40,110,170,0.9)') : 'rgba(20,20,50,0.85)';
    rundesRechteck(ROLLE_KNOPF.x, ROLLE_KNOPF.y, ROLLE_KNOPF.w, ROLLE_KNOPF.h, 10); ctx.fill();
    if (bereit) {   // Leuchtet, wenn die Fähigkeit bereit ist
      ctx.strokeStyle = `rgba(255,255,255,${0.5 + Math.sin(zeit * 5) * 0.4})`; ctx.lineWidth = 3;
      rundesRechteck(ROLLE_KNOPF.x - 3, ROLLE_KNOPF.y - 3, ROLLE_KNOPF.w + 6, ROLLE_KNOPF.h + 6, 12); ctx.stroke();
    }
    text(`${r.emoji} ${r.name}`, ROLLE_KNOPF.x + 12, ROLLE_KNOPF.y + 16, 15, '#ffd166', 'left', false);
    if (spieler.rolle === 'schaefer') zeichneHirtenstab(ROLLE_KNOPF.x + ROLLE_KNOPF.w - 26, ROLLE_KNOPF.y + 26, 0.75, 0.15);
    let zeile;
    if (!a) zeile = r.text;
    else if (spieler.faehigkeit > 0) zeile = `${r.knopf} in ${Math.ceil(spieler.faehigkeit)} s`;
    else zeile = `[Q] ${a.text}`;
    text(zeile, ROLLE_KNOPF.x + 12, ROLLE_KNOPF.y + 37, a ? 14 : 11, bereit ? '#fff' : '#c9c3ff', 'left', false);
  }

  // Warnung bei Sabotage
  if (sabotage && zustand === 'spiel') {
    const blink = 0.75 + Math.sin(zeit * 6) * 0.25;
    ctx.fillStyle = sabotage.art === 'fluch' ? `rgba(90,30,140,${0.88 * blink})` : `rgba(150,20,30,${0.85 * blink})`;
    rundesRechteck(W / 2 - 160, 12, 320, 52, 12); ctx.fill();
    if (sabotage.art === 'fluch') {
      text(spielerIstWolf ? '🌀 Wolfsfluch wirkt! 😈' : '🌀 Wolfsfluch! Brich ihn bei der Glocke!', W / 2, 30, 16, '#fff', 'center', false);
      text(`Kein Treffen · Rollen gebannt · noch ${Math.ceil(sabotage.t)} s`, W / 2, 52, 13, '#e0c3ff', 'center', false);
    } else if (sabotage.art === 'gatter') {
      text(spielerIstWolf ? '🚪 Gatter ist offen! 😈' : '🚪 Gatter offen! Schnell zumachen!', W / 2, 30, 16, '#fff', 'center', false);
      text(`Noch ${Math.ceil(sabotage.t)} Sekunden!`, W / 2, 52, 15, '#ffd166', 'center', false);
    } else {
      text(spielerIstWolf ? '🌫️ Nebel ist aktiv 😈' : '🌫️ Nebel! Mach die Laterne an!', W / 2, 30, 16, '#fff', 'center', false);
      text(`Noch ${Math.ceil(sabotage.t)} Sekunden`, W / 2, 52, 14, '#ddd', 'center', false);
    }
  }

  // Handy: Joystick und runder Fähigkeits-Knopf
  const handyKnoepfe = touchModus && zustand === 'spiel' && !miniSpiel;
  if (handyKnoepfe && spieler.inGrube == null) zeichneJoystick();
  if (handyKnoepfe && !jagdZ) zeichneFaehigkeitRund();

  // 🎮 Aktions-Knöpfe – jeder mit eigenem Icon
  zeichneAktionsKnoepfe();

  if (nachricht) {
    ctx.font = 'bold 18px system-ui, sans-serif';
    const b = ctx.measureText(nachricht.text).width + 40;
    const mx = zustand === 'spiel' ? Math.max(b / 2 + 8, Math.min(W / 2, 735 - b / 2)) : W / 2;   // (nicht über die Aktions-Knöpfe)
    ctx.fillStyle = 'rgba(20,20,50,0.9)';
    rundesRechteck(mx - b / 2, H - 130, b, 44, 12); ctx.fill();
    text(nachricht.text, mx, H - 108, 18, '#fff', 'center', false);
  }
}

function zeichneAktionsKnoepfe() {
  for (const k of aktionsKnoepfe()) {
    const a = k.aktion, an = !!a, hover = dist(maus, k) < AKTIONS_R;
    const cd = k.art === 'fressen' && spieler.cooldown > 0 ? Math.ceil(spieler.cooldown) : 0;
    const puls = an ? 1 + Math.sin(zeit * 5) * 0.03 : 1, r = AKTIONS_R * puls;
    ctx.save();
    ctx.globalAlpha = an ? 1 : 0.55;
    if (an) { ctx.shadowColor = k.farbe; ctx.shadowBlur = 18; }
    ctx.fillStyle = an ? (hover ? '#ffffff' : k.farbe) : 'rgba(40,40,60,0.85)';
    ellipse(k.x, k.y, r, r); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = an ? '#fff' : 'rgba(255,255,255,0.35)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.globalAlpha = an ? 1 : 0.4;
    text(a && a.icon && k.art === 'benutzen' ? a.icon : k.icon, k.x, k.y - 8, 30, '#fff', 'center', false);
    ctx.globalAlpha = an ? 1 : 0.7;
    text(k.name, k.x, k.y + 24, k.name.length > 9 ? 9 : 11, an ? '#1b1f3a' : '#ddd', 'center', false);
    ctx.restore();
    if (cd) { ctx.fillStyle = 'rgba(0,0,0,0.55)'; ellipse(k.x, k.y, AKTIONS_R, AKTIONS_R); ctx.fill(); text(String(cd), k.x, k.y, 30, '#fff'); }
    if (!touchModus) text(`[${k.taste}]`, k.x, k.y - 33, 10, an ? '#1b1f3a' : '#aaa', 'center', false);
    if (an && k.art === 'benutzen') {   // Was genau? (z. B. „Glocke läuten“)
      ctx.font = 'bold 13px system-ui, sans-serif';
      const b = ctx.measureText(a.text).width + 18;
      const links = k.x - AKTIONS_R - 8 - (spielerIstWolf ? 104 : 0);   // (links neben den Knöpfen)
      ctx.fillStyle = 'rgba(20,20,50,0.9)'; rundesRechteck(links - b, k.y - 12, b, 24, 8); ctx.fill();
      text(a.text, links - b / 2, k.y, 13, '#ffd166', 'center', false);
    }
  }
}

const GRUBE_LINKS = { x: W / 2 - 215, y: H - 140, w: 130, h: 44 };
const SCHACHT_KARTE = { x: W - 250, y: H - 400, w: 230, h: 170 };   // 🗺️ Kleine Karte, rechts unten
// 🗺️ Wohin kannst du? (px/py = wo man klicken kann: Pfeil-Spitze in 2D und Punkt auf der kleinen Karte)
function schachtZiele() {
  if (!spieler || spieler.inGrube == null) return [];
  const K = SCHACHT_KARTE, sk = Math.min((K.w - 20) / WELT_B, (K.h - 34) / WELT_H), L = [];
  schachtNachbarn(spieler.inGrube).forEach((i, n) => {
    const g = KARTE.gruben[i], a = Math.atan2(g.y - spieler.y, g.x - spieler.x);
    const k = { i, n, g, a, kx: K.x + 10 + g.x * sk, ky: K.y + 26 + g.y * sk };
    if (!d3Aktiv()) L.push({ ...k, px: spieler.x - kamera.x + Math.cos(a) * 95, py: spieler.y - kamera.y + Math.sin(a) * 95 });
    L.push({ ...k, px: k.kx, py: k.ky });
  });
  return L;
}
function zeichneSchachtKarte() {
  const K = SCHACHT_KARTE, sk = Math.min((K.w - 20) / WELT_B, (K.h - 34) / WELT_H), G = KARTE.gruben, ich = G[spieler.inGrube];
  const ziele = schachtZiele(), nah = ziele.find(z => Math.hypot(maus.x - z.px, maus.y - z.py) < 26);
  // 2D: Pfeile um dich herum
  if (!d3Aktiv()) for (const z of ziele) {
    if (z.px === z.kx && z.py === z.ky) continue;
    const sx = spieler.x - kamera.x, sy = spieler.y - kamera.y, an = nah && nah.i === z.i;
    ctx.save(); ctx.translate(sx, sy); ctx.rotate(z.a);
    ctx.fillStyle = an ? '#fff' : 'rgba(255,209,102,0.92)'; ctx.strokeStyle = '#3a2410'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(45, -9); ctx.lineTo(80, -9); ctx.lineTo(80, -20); ctx.lineTo(112, 0); ctx.lineTo(80, 20); ctx.lineTo(80, 9); ctx.lineTo(45, 9); ctx.closePath(); ctx.stroke(); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#3a2410'; ellipse(z.px, z.py, 12, 12); ctx.fill();
    text(String(z.n + 1), z.px, z.py + 5, 15, '#ffd166', 'center', false);
    text(naechsterOrt(z.g).name, sx + Math.cos(z.a) * 140, sy + Math.sin(z.a) * 140 + 5, 13, '#fff', 'center', true);
  }
  // Kleine Karte
  ctx.fillStyle = 'rgba(15,12,30,0.88)'; rundesRechteck(K.x, K.y, K.w, K.h, 12); ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2; rundesRechteck(K.x, K.y, K.w, K.h, 12); ctx.stroke();
  text('🗺️ Schacht-Karte', K.x + K.w / 2, K.y + 18, 14, '#ffd166', 'center', false);
  const P = g => [K.x + 10 + g.x * sk, K.y + 26 + g.y * sk];
  if (KARTE.waende) { for (const w of KARTE.waende) ctx.fillStyle = w.wasser ? (w.lava ? 'rgba(255,107,61,0.7)' : 'rgba(58,154,217,0.6)') : 'rgba(160,170,200,0.35)', ctx.fillRect(K.x + 10 + w.x * sk, K.y + 26 + w.y * sk, Math.max(1, w.b * sk), Math.max(1, w.h * sk)); }
  const [ix, iy] = P(ich);
  ctx.setLineDash([5, 4]); ctx.strokeStyle = 'rgba(255,209,102,0.8)'; ctx.lineWidth = 2;
  for (const z of ziele) if (z.px === z.kx) { ctx.beginPath(); ctx.moveTo(ix, iy); ctx.lineTo(z.kx, z.ky); ctx.stroke(); }
  ctx.setLineDash([]);
  G.forEach((g, j) => { const [x, y] = P(g); ctx.fillStyle = 'rgba(200,160,110,0.6)'; ellipse(x, y, 3, 3); ctx.fill(); });
  for (const z of ziele) if (z.px === z.kx) {
    const an = nah && nah.i === z.i;
    ctx.fillStyle = an ? '#fff' : '#ffd166'; ellipse(z.kx, z.ky, 9, 9); ctx.fill();
    text(String(z.n + 1), z.kx, z.ky + 4, 12, '#3a2410', 'center', false);
  }
  ctx.fillStyle = '#ff5a5a'; ellipse(ix, iy, 6 + Math.sin(zeit * 6) * 1.5, 6 + Math.sin(zeit * 6) * 1.5); ctx.fill();   // Du bist hier
}
const GRUBE_RAUS = { x: W / 2 - 65, y: H - 140, w: 130, h: 44 };
const GRUBE_RECHTS = { x: W / 2 + 85, y: H - 140, w: 130, h: 44 };
const ROLLE_KNOPF = { x: 14, y: H - 66, w: 300, h: 52 };
const SAB_NEBEL = { x: W - 194, y: 56, w: 180, h: 40 };
const SAB_GATTER = { x: W - 194, y: 102, w: 180, h: 40 };
const SAB_FLUCH = { x: W - 194, y: 148, w: 180, h: 40 };   // 🌀

function zeichneJoystick() {
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ellipse(JOY.x, JOY.y, JOY.r, JOY.r); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 3; ctx.stroke();
  const kx = JOY.x + joystick.dx * JOY.r, ky = JOY.y + joystick.dy * JOY.r;
  ctx.fillStyle = joystick.id !== null ? 'rgba(255,255,255,0.7)' : 'rgba(255,255,255,0.45)';
  ellipse(kx, ky, 30, 30); ctx.fill();
}

function zeichneFaehigkeitRund() {
  const r = ROLLEN[spieler.rolle];
  const a = rollenAktion();
  if (!a) return;
  const F = FAEHIGKEIT_RUND;
  const bereit = spieler.faehigkeit <= 0 && a.moeglich;
  ctx.fillStyle = bereit ? 'rgba(40,110,170,0.95)' : 'rgba(20,20,50,0.85)';
  ellipse(F.x, F.y, F.r, F.r); ctx.fill();
  if (bereit) {
    ctx.strokeStyle = `rgba(255,255,255,${0.5 + Math.sin(zeit * 5) * 0.4})`; ctx.lineWidth = 4;
    ellipse(F.x, F.y, F.r + 3, F.r + 3); ctx.stroke();
  }
  if (spieler.rolle === 'schaefer') zeichneHirtenstab(F.x - 6, F.y + 2, 1.1, 0.15);   // Knopf mit Hirtenstab!
  else text(r.emoji, F.x, F.y - 2, 30, '#fff', 'center', false);
  if (spieler.faehigkeit > 0) {   // Countdown als "Tortenstück"
    const anteil = Math.min(1, spieler.faehigkeit / faehigkeitsPause());
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.beginPath(); ctx.moveTo(F.x, F.y);
    ctx.arc(F.x, F.y, F.r, -Math.PI / 2, -Math.PI / 2 + anteil * Math.PI * 2);
    ctx.closePath(); ctx.fill();
    text(String(Math.ceil(spieler.faehigkeit)), F.x, F.y + 2, 20, '#fff');
  }
  text(r.knopf, F.x, F.y - F.r - 10, 13, '#fff');
}

function zeichneTonKnopf() {
  // 🎮 Der 3D-Knopf (daneben)
  const K = KNOPF_3D, ueber = imRechteck(maus, K) && !d3Gefangen();
  ctx.fillStyle = D3.an ? (ueber ? '#8fd3ff' : 'rgba(60,140,230,0.95)') : (ueber ? 'rgba(70,70,120,0.95)' : 'rgba(20,20,50,0.8)');
  rundesRechteck(K.x, K.y, K.w, K.h, 10); ctx.fill();
  text(D3.laedt ? '⏳' : D3.an ? '2D' : '3D', K.x + K.w / 2, K.y + K.h / 2 + 1, 16, '#fff', 'center', false);
  const T = TON_KNOPF;
  ctx.fillStyle = 'rgba(20,20,50,0.8)';
  rundesRechteck(T.x, T.y, T.w, T.h, 10); ctx.fill();
  text(tonAn ? '🔊' : '🔇', T.x + T.w / 2, T.y + T.h / 2 + 1, 18, '#fff', 'center', false);
}

function tonUmschalten() {
  tonAn = !tonAn;
  zeigeNachricht(tonAn ? '🔊 Ton an' : '🔇 Ton aus', 1.5);
}

function zeichneKnopf(r, beschriftung, farbe) {
  const hover = imRechteck(maus, r);
  ctx.fillStyle = hover ? '#fff' : farbe;
  rundesRechteck(r.x, r.y, r.w, r.h, 12); ctx.fill();
  text(beschriftung, r.x + r.w / 2, r.y + r.h / 2, 18, '#1b1f3a', 'center', false);
}

// 🎭 Verkleidungs-Wolf: Als wen verkleidest du dich? (Idee von Tobias)
function verkleidZiele() { return spieler.rolle === 'doppelwolf' ? [spieler, ...woelfe.filter(w => w.lebt && w !== spieler)] : schafe.filter(s => s.lebt && s !== spieler && !s.istWolf); }   // (👥 Doppelwolf: Wen kopieren?)
const VK = { b: 140, h: 84, abstand: 10, proReihe: 4 };
function verkleidFenster() {
  const n = verkleidZiele().length, reihen = Math.max(1, Math.ceil(n / VK.proReihe));
  const w = VK.proReihe * VK.b + (VK.proReihe - 1) * VK.abstand + 30, h = 62 + reihen * (VK.h + VK.abstand) + 16;
  return { x: W / 2 - w / 2, y: Math.max(60, H / 2 - h / 2 - 20), w, h };
}
function verkleidKarte(i) {
  const f = verkleidFenster();
  return { x: f.x + 15 + (i % VK.proReihe) * (VK.b + VK.abstand), y: f.y + 50 + Math.floor(i / VK.proReihe) * (VK.h + VK.abstand), w: VK.b, h: VK.h };
}
function verkleidenAls(v) {
  if (spieler.rolle === 'doppelwolf') { kopieWahl(v); return; }   // 👥
  verkleidWahl = false;
  if (!v || !v.lebt || !spieler.lebt || spieler.rolle !== 'verkleider' || spieler.faehigkeit > 0) return;
  if (mp.rolle === 'gast') { mpSende({ t: 'faehigkeit', z: schafe.indexOf(v) }); spieler.faehigkeitZeit = zeit; }
  const vorher = spieler.verkleidet ? spieler.verkleidet.als : spieler;
  spieler.verkleidet = { als: v, t: E.verkleidung }; zeigeNachricht(`🎭 Du siehst jetzt aus wie ${v.name}!`, 2.5);
  if (mp.rolle !== 'gast') verwandlungsZeugen(spieler, 'wechsel', vorher, v);   // 👀 Hat dich wer gesehen? (Beim Gast macht das der Gastgeber)
  effektAn(spieler, 'maske', 1.2); koennen('verkleiden');
  spieler.faehigkeit = faehigkeitsPause();
}
function zeichneVerkleidWahl() {
  if (!verkleidWahl) return;
  const ziele = verkleidZiele();
  if (!spieler.lebt || (spieler.rolle !== 'verkleider' && spieler.rolle !== 'doppelwolf') || !ziele.length || miniSpiel) { verkleidWahl = false; return; }
  if (typeof document !== 'undefined' && document.pointerLockElement) document.exitPointerLock();   // (3D: Maus freigeben)
  const f = verkleidFenster();
  ctx.fillStyle = 'rgba(40,25,50,0.93)';
  rundesRechteck(f.x, f.y, f.w, f.h, 16); ctx.fill();
  ctx.strokeStyle = '#c9a0ff'; ctx.lineWidth = 3; ctx.stroke();
  text(spieler.rolle === 'doppelwolf' ? '👥 Von wem willst du eine Kopie machen?' : '🎭 Als wen willst du dich verkleiden?', W / 2, f.y + 26, 19, '#c9a0ff', 'center', false);
  ziele.forEach((s, i) => {
    const k = verkleidKarte(i), hover = imRechteck(maus, k);
    ctx.fillStyle = hover ? 'rgba(255,255,255,0.25)' : 'rgba(255,255,255,0.09)';
    rundesRechteck(k.x, k.y, k.w, k.h, 12); ctx.fill();
    if (hover) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke(); }
    zeichneSchafKoerper(k.x + k.w / 2, k.y + 40, s.farbe, 1, hover ? zeit * 10 : 0, hover, 0.7);
    text(s.name, k.x + k.w / 2, k.y + k.h - 11, 14, '#fff', 'center', false);
    if (i < 9) text(String(i + 1), k.x + 12, k.y + 13, 12, '#c9a0ff', 'center', false);
  });
  text(touchModus ? '(Daneben tippen = doch nicht)' : '(Klicken oder Taste 1–9  •  Esc = doch nicht)', W / 2, f.y + f.h - 10, 11, '#bfa9d9', 'center', false);
}
function verkleidKlick(p) {
  if (!verkleidWahl) return false;
  const ziele = verkleidZiele();
  for (let i = 0; i < ziele.length; i++) if (imRechteck(p, verkleidKarte(i))) { verkleidenAls(ziele[i]); return true; }
  if (!imRechteck(p, verkleidFenster())) verkleidWahl = false;   // Daneben = doch nicht
  return true;
}

// 📦 Du bist der Beweiser-Geist: Welches Item schickst du heimlich?
const BEWEIS_FENSTER = { x: W / 2 - 330, y: 64, w: 660, h: 150 };
function beweisKnopf(i) { return { x: BEWEIS_FENSTER.x + 15 + i * 215, y: BEWEIS_FENSTER.y + 50, w: 200, h: 50 }; }
function zeichneBeweisWahl() {
  zeichneGeschenkAnzeige();
  if (!beweisWahl) {
    if (!spieler.lebt && spieler.beweisBereit && !geschenkAnzeige)   // Kleiner Hinweis oben
      text(spieler.beweisPause > zeit ? `📦 Nächster Beweis in ${Math.ceil(spieler.beweisPause - zeit)} s ...` : '👻📦 Flieg zu einem Schaf und schick ihm heimlich einen Beweis! (Aktion / E)', W / 2, 78, 15, '#7fffb0', 'center', false);
    return;
  }
  if (typeof document !== 'undefined' && document.pointerLockElement) document.exitPointerLock();   // (3D: Maus freigeben)
  const f = BEWEIS_FENSTER;
  ctx.fillStyle = 'rgba(20,40,30,0.92)';
  rundesRechteck(f.x, f.y, f.w, f.h, 16); ctx.fill();
  ctx.strokeStyle = '#7fffb0'; ctx.lineWidth = 3; ctx.stroke();
  text(`📦 Was schickst du ${beweisWahl.an.name} heimlich?`, W / 2, f.y + 26, 18, '#7fffb0', 'center', false);
  BEWEIS_ITEMS.forEach((it, i) => {
    const k = beweisKnopf(i);
    zeichneKnopf(k, `${it.emoji} ${it.name} [${i + 1}]`, '#bff5d6');
    text(it.info, k.x + k.w / 2, k.y + k.h + 18, 11, '#ddd', 'center', false);
  });
  text('(Daneben klicken oder Esc = doch nicht)', W / 2, f.y + f.h - 10, 11, '#9fbfae', 'center', false);
}
// 🎁 Ein Geist hat DIR etwas geschickt – mit Bild!
function zeichneGeschenkAnzeige() {
  if (!geschenkAnzeige) return;
  if (zeit > geschenkAnzeige.bis) { geschenkAnzeige = null; return; }
  const g = geschenkAnzeige.g, f = { x: W / 2 - 330, y: 64, w: 660, h: 130 };
  ctx.globalAlpha = Math.min(1, (geschenkAnzeige.bis - zeit) / 0.6);
  ctx.fillStyle = 'rgba(25,20,50,0.93)';
  rundesRechteck(f.x, f.y, f.w, f.h, 16); ctx.fill();
  ctx.strokeStyle = '#c9a0ff'; ctx.lineWidth = 3; ctx.stroke();
  zeichneItemBild(g, f.x + 70, f.y + 65, 1);
  text(`👻 Der Geist von ${g.von} schickt dir heimlich etwas:`, f.x + 140, f.y + 30, 16, '#c9a0ff', 'left', false);
  umbrechen(geschenkText(g), f.x + 140, f.y + 52, f.w - 160, 18, 15, '#fff');
  text('🤫 Nur DU weißt davon!', f.x + 140, f.y + f.h - 16, 12, '#9f9fcf', 'left', false);
  ctx.globalAlpha = 1;
}
// Das Bild vom Item (x, y = Mitte, gr = Größe)
function zeichneItemBild(g, x, y, gr) {
  if (g.art === 'wolle') {   // 🧶 Wollknäuel – links die eine Farbe, rechts die andere
    const r = 38 * gr, fa = g.farben.length ? g.farben : ['#fff'];
    for (let i = 0; i < 2; i++) {
      ctx.fillStyle = fa[i] || fa[0];
      ctx.beginPath(); ctx.arc(x, y, r, Math.PI / 2 + i * Math.PI, Math.PI * 1.5 + i * Math.PI); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = Math.max(1, 2 * gr);
    for (const k of [0.3, 0.55, 0.8]) { ctx.beginPath(); ctx.arc(x - 4 * gr, y + 2 * gr, r * k, 0.2, 2.8); ctx.stroke(); }   // Woll-Fäden
    ctx.beginPath(); ctx.moveTo(x + r * 0.7, y + r * 0.7); ctx.quadraticCurveTo(x + r * 1.3, y + r, x + r * 1.1, y + r * 1.3); ctx.stroke();   // loser Faden
    ctx.strokeStyle = '#000'; ctx.lineWidth = Math.max(1, 2 * gr);
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  } else if (g.art === 'tinte') {   // 🪶 Pergament mit einer Tinten-Zeichnung vom Ort
    const bw = 110 * gr, bh = 100 * gr;
    ctx.fillStyle = '#f3e3bc';
    rundesRechteck(x - bw / 2, y - bh / 2, bw, bh, 6 * gr); ctx.fill();
    ctx.strokeStyle = '#a8865a'; ctx.lineWidth = 2; ctx.stroke();
    const o = ortVon(g.ortNr);
    ctx.save();
    rundesRechteck(x - bw / 2 + 4, y - bh / 2 + 4, bw - 8, bh - 8, 4); ctx.clip();
    ctx.translate(x, y + 18 * gr); ctx.scale(0.22 * gr, 0.22 * gr); ctx.translate(-o.x, -o.y);
    try { ctx.filter = 'grayscale(1) sepia(1) contrast(1.6) brightness(0.7)'; } catch (e) { /* egal */ }
    if (o === GLOCKE) { ctx.font = '200px serif'; ctx.textAlign = 'center'; ctx.fillText('🔔', o.x, o.y); } else zeichneOrt(o);
    ctx.restore();
    text('🪶', x + bw / 2 - 6, y - bh / 2 + 6, 26 * gr, '#000', 'center', false);
  } else {   // 🐾 Pfotenabdrücke
    for (let i = 0; i < 4; i++) text('🐾', x - 30 * gr + i * 20 * gr, y + 26 * gr - i * 18 * gr, 26 * gr, '#000', 'center', false);
  }
}
// 📦 Ein Beweis-Item beim Herden-Treffen (eine Zeile)
function zeichnePaket(p, y) {
  if (p.art === 'wolle') zeichneItemBild(p, 62, y, 0.24);   // 🧶 kleines Wollknäuel
  text(p.text, 78, y, 14, '#c9a0ff', 'left', false);
}
function beweisKlick(p) {
  if (!beweisWahl) return false;
  for (let i = 0; i < BEWEIS_ITEMS.length; i++) if (imRechteck(p, beweisKnopf(i))) { beweisSchicken(BEWEIS_ITEMS[i].art); return true; }
  if (!imRechteck(p, BEWEIS_FENSTER)) beweisWahl = null;   // Daneben = doch nicht
  return true;
}
// 🐾 Die Pfotenspur (nur für dich): Pfoten führen vom Spieler zum Wolf
function zeichnePfoten() {
  const pf = spieler.pfoten;
  if (!pf || zustand !== 'spiel') return;
  if (zeit > pf.bis || !pf.wolf || !pf.wolf.lebt) { spieler.pfoten = null; return; }
  const w = pf.wolf, rest = pf.bis - zeit;
  ctx.globalAlpha = Math.min(1, rest / 2);
  if (d3Aktiv()) { d3Pfeil(w, '#c9a0ff', `🐾 Die Spur führt da lang! (${Math.ceil(rest)} s)`); ctx.globalAlpha = 1; return; }
  const d = dist(spieler, w);
  if (d > 30) {
    const ux = (w.x - spieler.x) / d, uy = (w.y - spieler.y) / d, n = Math.min(8, Math.floor(d / 45));
    const a = Math.atan2(uy, ux);
    for (let i = 1; i <= n; i++) {
      const seite = i % 2 ? 9 : -9;
      const x = spieler.x + ux * i * 45 - uy * seite - kamera.x, y = spieler.y + uy * i * 45 + ux * seite - kamera.y;
      ctx.save(); ctx.translate(x, y); ctx.rotate(a + Math.PI / 2);
      ctx.fillStyle = `rgba(90,50,140,${0.85 - i * 0.07})`;
      ellipse(0, 3, 6, 7); ctx.fill();   // Ballen
      for (const [zx, zy] of [[-6, -6], [-2, -9], [2, -9], [6, -6]]) { ellipse(zx, zy, 2.3, 2.8); ctx.fill(); }   // Zehen
      ctx.restore();
    }
  }
  text(`🐾 Folge der Spur! (${Math.ceil(rest)} s)`, W / 2, H - 30, 15, '#c9a0ff', 'center', false);
  ctx.globalAlpha = 1;
}

function zeichneTreffen() {
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#2a2350';
  rundesRechteck(30, 20, 900, 560, 20); ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3; ctx.stroke();

  text('🔔 Herden-Treffen!', W / 2, 55, 30, '#ffd166');
  text(treffen.grund, W / 2, 92, 17, '#fff', 'center', false);
  (treffen.pakete || []).slice(-2).forEach((p, i) => zeichnePaket(p, 120 + i * 20));   // 📦

  for (const k of kartenRechtecke()) {
    const s = k.s;
    const hover = treffen.phase === 'waehlen' && spieler.lebt && !s.istSpieler && imRechteck(maus, k);
    const istRaus = treffen.phase === 'ergebnis' && treffen.raus === s;
    ctx.fillStyle = hover ? '#4a3f8a' : '#3a3170';
    rundesRechteck(k.x, k.y, k.w, k.h, 12); ctx.fill();
    ctx.strokeStyle = istRaus ? '#ff4d4d' : (hover ? '#ffd166' : '#5a4fa0');
    ctx.lineWidth = istRaus ? 5 : 2; ctx.stroke();

    const klein = k.h < 120;
    const freund = (spielerIstWolf && s.istWolf && !s.istSpieler) || !!s.entlarvt;   // (🤠 Geangelte Wölfe sind für alle rot)
    zeichneSchafKoerper(k.x + (klein ? 24 : 32), k.y + (klein ? 26 : 34), s.farbe, 1, 0, false, klein ? 0.6 : 0.8, false, s.outfit);
    text(s.name + (freund ? ' 🐺' : ''), k.x + (klein ? 46 : 62), k.y + (klein ? 24 : 30), klein ? 14 : 17, s.istSpieler ? '#ffd166' : (freund ? '#ff6b6b' : '#fff'), 'left', false);
    ctx.save();
    rundesRechteck(k.x, k.y, k.w, k.h, 12); ctx.clip();   // Text bleibt in der Karte
    umbrechen(treffen.aussagen.get(s) || '', k.x + 8, k.y + (klein ? 44 : 62), k.w - 16, klein ? 13 : 17, klein ? 11 : 13, '#ddd8ff');
    ctx.restore();

    // Wer hat für dieses Schaf gestimmt?
    if (treffen.phase === 'ergebnis') {
      let n = 0;
      for (const [waehler, ziel] of treffen.stimmen) {
        if (ziel === s) {
          ctx.fillStyle = waehler.farbe;
          ellipse(k.x + k.w - 14 - n * 16, k.y + 16, 7, 7); ctx.fill();
          ctx.strokeStyle = '#000'; ctx.lineWidth = 1; ctx.stroke();
          n++;
        }
      }
      if (istRaus) text('RAUS!', k.x + k.w - 40, k.y + k.h - 18, 18, '#ff4d4d');
    }
  }
  if (treffen.phase === 'ergebnis') zeichneLasso();   // 🤠

  if (treffen.phase === 'waehlen' && schlachtLaeuft()) {
    zeichneSchlacht();   // 🔪 Die Rate-Show
  } else if (mp.aktiv && treffen.phase === 'waehlen' && (mp.gewaehlt || !spieler.lebt)) {   // Multiplayer: warten
    const rest = Math.max(0, Math.ceil(60 - (zeit - mp.treffenStart)));
    text(spieler.lebt ? '✅ Du hast abgestimmt! Warte auf die anderen ...' : '👻 Du bist ein Geist und schaust zu.', W / 2, 432, 15, '#c9c3ff', 'center', false);
    text(`⏳ noch ${rest} s · 💬 Redet im Chat (T)!`, W / 2, 470, 14, '#ffd166', 'center', false);
  } else if (treffen.phase === 'waehlen' && !spieler.lebt) {
    text('👻 Du bist ein Geist und darfst nicht abstimmen.', W / 2, 432, 15, '#c9c3ff', 'center', false);
    zeichneKnopf(SKIP_KNOPF, 'Zuschauen ▶', '#c9c3ff');
  } else if (treffen.phase === 'waehlen' && schlachtWahl && kannSchlachten()) {
    text(schlachtWahl.wer ? '🔪 Welche Rolle hat es?' : '🔪 Wessen Rolle willst du raten? Klick auf ein Schaf!', W / 2, 432, 16, '#ff6b6b', 'center', false);
    zeichneKnopf(SCHLACHT_KNOPF, 'Doch nicht ✖', '#ff9a9a');
    if (schlachtWahl.wer) zeichneSchlachtFenster();
  } else if (fotoOffen()) {
    zeichneFotoShow();   // 📸
  } else if (treffen.phase === 'waehlen' && hammerWahl && kannHammern(spieler)) {
    text('🔨 Wen haust du? Wolf = er fliegt · Schaf/Ziege = DU fliegst!', W / 2, 432, 16, '#ffb347', 'center', false);
    zeichneKnopf(HAMMER_KNOPF, 'Doch nicht ✖', '#ffb347');
  } else if (treffen.phase === 'waehlen' && luegeWahl && kannLuegen()) {
    text('🤥 Wen willst du anschwärzen? Klick auf ein Schaf!', W / 2, 432, 16, '#ff9ecf', 'center', false);
    zeichneKnopf(LUEGE_KNOPF, 'Doch nicht ✖', '#ff9ecf');
  } else if (treffen.phase === 'waehlen') {
    if (kannLuegen()) zeichneKnopf(LUEGE_KNOPF, '🤥 Lügen!', '#ff9ecf');
    if (kannSchlachten()) zeichneKnopf(SCHLACHT_KNOPF, `🔪 Rolle raten! (${schlachtUebrig(spieler)}×)`, '#ff9a9a');
    if (kannHammern(spieler)) zeichneKnopf(HAMMER_KNOPF, '🔨 Hammer! (1×)', '#ffb347');
    if (kannFotoZeigen()) zeichneKnopf(FOTO_KNOPF, '📸 Foto zeigen!', '#e9e4c8');
    else if (hammerSpaeter(spieler)) { ctx.globalAlpha = 0.5; zeichneKnopf(HAMMER_KNOPF, '🔨 Erst 1 Aufgabe!', '#aaa'); ctx.globalAlpha = 1; }
    text(mp.aktiv ? `Wähle, wer der Wolf ist! (⏳ ${Math.max(0, Math.ceil(60 - (zeit - mp.treffenStart)))} s · 💬 Chat mit T)` : 'Wähle das Schaf, das du für den Wolf hältst!', W / 2, 432, 15, '#ffd166', 'center', false);
    zeichneKnopf(SKIP_KNOPF, 'Überspringen ⏭', '#c9c3ff');
  } else {
    const l = treffen.lasso, show = l && zeit - l.t0 < LASSO_ZEIGEN;
    text(show ? '🤠 YIIIHAAA! Das Lasso fliegt ...' : (treffen.lassoGesendet && !l ? '🤠 Dein Lasso fliegt ...' : treffen.ergebnis), W / 2, 462, 20, l && !show && l.wolf ? '#ff6b6b' : '#fff');
    text(l && !show ? (l.wolf ? `${l.wer.name} ist jetzt für ALLE rot markiert! 🔴` : `${l.wer.name} darf bleiben! 🎉`) : `(${treffen.skip} haben übersprungen)`, W / 2, 490, 13, '#c9c3ff', 'center', false);
    if (kannLasso(spieler)) {
      const blink = 0.75 + Math.sin(zeit * 8) * 0.25;
      ctx.globalAlpha = blink;
      zeichneKnopf(LASSO_KNOPF, `🤠 Vote stoppen! (${lassoUebrig(spieler)}×)`, '#ffb36b');
      ctx.globalAlpha = 1;
    }
    if (mp.rolle === 'gast') text('Gleich geht\'s weiter ...', W / 2, 532, 16, '#ffd166');
    else if (lassoFertig()) zeichneKnopf(WEITER_KNOPF, 'Weiter ▶', '#ffd166');
  }
}

function zeichneEnde() {
  ctx.fillStyle = 'rgba(0,0,0,0.75)';
  ctx.fillRect(0, 0, W, H);
  let titel;
  if (ende.sieger === 'ziege') titel = spieler.rolle === 'ziege' ? '🐐 Du hast gewonnen, Ziege! 🐐' : '🐐 Die Ziege gewinnt! 🐐';
  else if (spieler.rolle === 'ziege') titel = '🐐 Schade, Ziege!';
  else if (ende.sieger === 'geier') titel = spieler.rolle === 'geier' ? '🦅 Du hast gewonnen, Geier! 🦅' : '🦅 Der Geier gewinnt! 🦅';
  else if (spieler.rolle === 'geier') titel = '🦅 Schade, Geier!';
  else if (spielerIstWolf) titel = ende.gewonnen ? '😈 Du hast gewonnen, Wolf! 😈' : '🐑 Die Schafe haben gewonnen!';
  else titel = ende.gewonnen ? '🎉 Die Schafe gewinnen! 🎉' : '🐺 Der Wolf gewinnt! 🐺';
  text(titel, W / 2, 150, 44, ende.gewonnen ? '#4ade80' : '#ff6b6b');
  text(ende.grund, W / 2, 215, 20, '#fff');
  if (ende.notiz) zeichneNotizErgebnis(ende.notiz);   // 📒
  const namen = woelfe.map(w => w.istSpieler ? 'DU' : w.name);
  let wer;
  if (woelfe.length === 1) wer = spielerIstWolf ? 'Der Wolf warst: DU! 😈' : `Der Wolf war: ${namen[0]}`;
  else wer = `Die Wölfe waren: ${namen.slice(0, -1).join(', ')} und ${namen[namen.length - 1]}`;
  text(wer, W / 2, 300, 24, '#ffd166');
  woelfe.forEach((w, i) => {
    const x = W / 2 + (i - (woelfe.length - 1) / 2) * 170;
    zeichneSchafKoerper(x - 30, 375, w.farbe, 1, 0, false, 1.3, false, w.outfit);
    text('🐺', x + 42, 365, 44, '#fff', 'center', false);
  });
  zeichneBelohnung(ende.belohnung);   // 🪙
  if (zeit - ende.seit > 1) {
    if (touchModus) {
      text('Tippen: Zurück zur Karten-Auswahl', W / 2, 480, 20, '#c9c3ff', 'center', false);
    } else {
      text('Enter: Nochmal auf dieser Karte', W / 2, 470, 20, '#c9c3ff', 'center', false);
      text('Klick: Zurück zur Karten-Auswahl', W / 2, 502, 18, '#c9c3ff', 'center', false);
    }
  }
}

// ===== Intro: Wer bist du? =====
// ===== 🎬 Die Rollen-Vorstellung am Anfang (so ähnlich wie bei Among Us) =====
// 1. „Pssst!“  2. Dein Team im Scheinwerferlicht  3. Deine Rolle (wenn du eine besondere hast)
const INTRO_PSST = 1.8, INTRO_TEAM = 6.0, INTRO_ROLLE = 10.0;
const ROLLEN_FARBE = {
  spuernase: '#c9a0ff', flitzer: '#7df9ff', beschuetzer: '#4ade80', bastler: '#ffb347', angsthase: '#ff9ecf', schaefer: '#9be89b',
  maehneur: '#f1c40f', beweiser: '#d9b38c', lasso: '#ff9f43', schleicher: '#9aa4b5', verkleider: '#ff6fb5', schlange: '#7bd389',
  snitch: '#ffe066', turbo: '#ffd23f', luegner: '#ff8a5c', schlachter: '#ff4d4d', werwolf: '#ff4d4d', hammer: '#e8a33d', geier: '#c08457', fotograf: '#e9e4c8', tierarzt: '#ff8fa3', gluecksschaf: '#4ade80', alarm: '#ff5a5a', mordschaf: '#8a7bd8', doppelwolf: '#b48cff', traeger: '#c9b8a0',
};
function introRollenBild() {   // Bekommst du ein eigenes Bild für deine Rolle?
  const r = spieler.rolle;
  return !['normal', 'wolf', 'ziege'].includes(r) && !!ROLLEN[r];
}
function introEnde() { return introRollenBild() ? INTRO_ROLLE : INTRO_TEAM + 1; }
function introWeiter() {   // Klick: zum nächsten Bild springen
  if (intro < INTRO_PSST) intro = INTRO_PSST;
  else if (intro < INTRO_TEAM && introRollenBild()) intro = INTRO_TEAM;
  else introFertig();
}
function hexRgb(h) { return [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).join(','); }
function introLicht(cx, boden, farbe, staerke = 1) {   // 🔦 Lichtkegel von oben + Leuchten am Boden
  const f = hexRgb(farbe);
  const g = ctx.createLinearGradient(0, 0, 0, boden);
  g.addColorStop(0, `rgba(${f},${0.05 * staerke})`); g.addColorStop(1, `rgba(${f},${0.32 * staerke})`);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(cx - 60, 0); ctx.lineTo(cx + 60, 0); ctx.lineTo(cx + 330, boden); ctx.lineTo(cx - 330, boden); ctx.fill();
  const r = ctx.createRadialGradient(cx, boden, 10, cx, boden, 330);
  r.addColorStop(0, `rgba(${f},${0.5 * staerke})`); r.addColorStop(1, `rgba(${f},0)`);
  ctx.fillStyle = r; ellipse(cx, boden, 330, 60); ctx.fill();
}
function introSlam(t0, x, y, satz, groesse, farbe) {   // Text knallt groß rein und wird normal
  const k = begrenzt((intro - t0) / 0.35, 0, 1);
  if (k <= 0) return;
  const gr = 1 + (1 - k) * 2.2;
  ctx.save(); ctx.globalAlpha = k; ctx.translate(x, y); ctx.scale(gr, gr);
  text(satz, 0, 0, groesse, farbe);
  ctx.restore();
}
function introHinweis(y) {   // Der Tipp ganz unten
  const blink = 0.6 + Math.sin(zeit * 6) * 0.4;
  let satz, farbe = '#ff6b6b';
  if (jagdZ) satz = spielerIstWolf ? '🌕 Zähl bis 15 – dann fang alle, bevor die Sonne aufgeht!' : '☀️ Renn weg und überlebe bis zum Sonnenaufgang!';
  else if (spieler.rolle === 'ziege') { satz = '😏 Benimm dich verdächtig, aber nicht zu sehr!'; farbe = '#ffb347'; }
  else if (spieler.rolle === 'geier') { satz = `🦅 Friss ${geierZiel()} Wolle, bevor jemand sie meldet – lass dich nicht sehen!`; farbe = '#e0b48a'; }
  else if (spielerIstWolf) satz = '🤫 Friss die Schafe, wenn sie allein sind – niemand darf es sehen!';
  else satz = '⚠️ Erledige deine Aufgaben – und finde den Wolf im Schafspelz! 🐺';
  ctx.globalAlpha = blink; text(satz, W / 2, y, 19, farbe); ctx.globalAlpha = 1;
}
function zeichneIntro() {
  const t = intro;
  ctx.fillStyle = '#05060f'; ctx.fillRect(0, 0, W, H);
  // ----- 1. Pssst! -----
  if (t < INTRO_PSST) {
    const a = Math.min(1, t / 0.3) * Math.min(1, (INTRO_PSST - t) / 0.3);
    ctx.globalAlpha = a;
    introLicht(W / 2, 470, '#ffffff', 0.5);
    const gr = 3.2, x = W / 2 - 20, y = 380;
    zeichneSchafKoerper(x, y, spieler.farbe, 1, 0, false, gr, false, spieler.outfit);
    // Der Huf vor dem Mund: Pssst!
    ctx.fillStyle = '#d9d0c0'; rundesRechteck(x + 26 * gr, y - 5 * gr, 5 * gr, 14 * gr, 2.5 * gr); ctx.fill();   // (Bein hoch zum Mund)
    ctx.fillStyle = '#1b1b1b'; rundesRechteck(x + 25.5 * gr, y - 7 * gr, 6 * gr, 4 * gr, 2 * gr); ctx.fill();
    const buchstaben = 'Pssssst!'.slice(0, Math.max(1, Math.floor(t * 9)));
    text(buchstaben, W / 2, 150, 80, '#ff4d4d');
    ctx.globalAlpha = 1;
    return;
  }
  // ----- 2. Dein Team -----
  if (t < INTRO_TEAM || !introRollenBild()) {
    const s = t - INTRO_PSST;
    const geier = spieler.rolle === 'geier', ziege = spieler.rolle === 'ziege' || geier;
    const farbe = geier ? '#c08457' : ziege ? '#ffb347' : (spielerIstWolf ? '#ff4d4d' : '#6fe3ff');
    const titel = geier ? 'GEIER' : ziege ? 'ZIEGE' : (jagdZ && spielerIstWolf ? 'WERWOLF' : (spielerIstWolf ? 'WOLF' : 'SCHAF'));
    introLicht(W / 2, 470, farbe, Math.min(1, s / 0.5));
    // Wer gehört zu deinem Team? Schafe sehen die ganze Herde, Wölfe nur die Wölfe, die Ziege ist allein.
    const team = ziege ? [] : (spielerIstWolf ? woelfe.filter(w => !w.istSpieler) : schafe.filter(x => !x.istSpieler));
    const reihen = Math.ceil(team.length / 2), abstand = Math.min(100, 400 / Math.max(1, reihen));
    const plaetze = team.map((x, i) => { const rang = Math.floor(i / 2) + 1, seite = i % 2 ? 1 : -1; return { x, rang, seite }; }).sort((p, q) => q.rang - p.rang);
    for (const p of plaetze) {   // Hinten zuerst malen
      const k = begrenzt((s - 0.4 - p.rang * 0.12) / 0.4, 0, 1);
      if (k <= 0) continue;
      const gr = Math.max(0.9, 2.0 - p.rang * 0.22), px = W / 2 + p.seite * p.rang * abstand, py = 450 - p.rang * 16 - (1 - k) * 30;
      ctx.globalAlpha = k * Math.max(0.45, 1 - p.rang * 0.09);
      zeichneSchafKoerper(px, py, p.x.farbe, -p.seite, 0, false, gr, false, p.x.outfit);
      const freund = spielerIstWolf || (jagdZ && p.x.istWolf);
      text(p.x.name + (spielerIstWolf ? ' 🐺' : ''), px, py - 40 * gr, 13, freund && spielerIstWolf ? '#ff6b6b' : '#fff', 'center', false);
    }
    ctx.globalAlpha = 1;
    const hopp = Math.abs(Math.sin(zeit * 4)) * 6;
    zeichneSchafKoerper(W / 2, 455 - hopp, spieler.farbe, 1, 0, false, 2.4, false, spieler.outfit);
    text('DU', W / 2, 455 - 40 * 2.4 - hopp, 20, '#ffd166');
    introSlam(INTRO_PSST + 0.2, W / 2, 95, titel, 84, farbe);
    // Die Zeile darunter
    if (s > 0.7) {
      ctx.globalAlpha = Math.min(1, (s - 0.7) / 0.4);
      const n = woelfe.length;
      let satz;
      if (snsMatch()) satz = spielerIstWolf ? 'Verwandle dich (Q) – fressen kannst du nur, wen du spielst! 🎭' : `${n === 1 ? 'Ein Gestaltwandler ist' : n + ' Gestaltwandler sind'} unter euch! 🎭 (Keine Treffen – nur Aufgaben!)`;
      else if (jagdZ && jagdZ.sns) satz = spielerIstWolf ? 'Du bist der Gestaltwandler! 🎭' : `${wolf ? wolf.name : '?'} zählt – dann verwandelt er sich! 🎭`;
      else if (jagdZ) satz = spielerIstWolf ? 'Fang sie alle!' : `Der Werwolf ist: ${wolf ? wolf.name : '?'} 🌕`;
      else if (geier) satz = 'Du gehörst zu niemandem – friss die Wolle! 🦅';
      else if (ziege) satz = 'Du gehörst zu niemandem – lass dich verjagen!';
      else if (spielerIstWolf) satz = team.length ? 'Das sind deine Wolf-Freunde:' : 'Du jagst ganz allein ...';
      else satz = n === 1 ? 'Es ist 1 Wolf unter euch 🐺' : `Es sind ${n} Wölfe unter euch 🐺`;
      text(satz, W / 2, 165, 24, spielerIstWolf || jagdZ ? '#ffb3b3' : '#fff', 'center', false);
      ctx.globalAlpha = 1;
    }
    if (!introRollenBild() && s > 1.6) introHinweis(520);
  } else {
    // ----- 3. Deine Rolle -----
    const s = t - INTRO_TEAM, r = ROLLEN[spieler.rolle];
    const farbe = ROLLEN_FARBE[spieler.rolle] || (spielerIstWolf ? '#ff4d4d' : '#6fe3ff');
    const bg = ctx.createRadialGradient(W / 2, 300, 50, W / 2, 300, 600);
    bg.addColorStop(0, `rgba(${hexRgb(farbe)},0.18)`); bg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    introLicht(W / 2, 470, farbe, Math.min(1, s / 0.4));
    if (s > 0.1) { ctx.globalAlpha = Math.min(1, s / 0.4); text('Deine Rolle', W / 2, 50, 20, '#bbb', 'center', false); ctx.globalAlpha = 1; }
    introSlam(INTRO_TEAM + 0.25, W / 2, 110, `${r.emoji} ${r.name}`, 62, farbe);
    if (s > 0.9) {
      ctx.globalAlpha = Math.min(1, (s - 0.9) / 0.5);
      text(spieler.rolle === 'geier' ? '(Kein Team – du spielst allein 🦅)' : spielerIstWolf ? '(Team Wolf 🐺)' : '(Team Schaf 🐑)', W / 2, 160, 16, spieler.rolle === 'geier' ? '#e0b48a' : spielerIstWolf ? '#ff9b9b' : '#9be3ff', 'center', false);
      umbrechenMitte(r.text, W / 2, 180, 760, 26, 19, '#fff');
      ctx.globalAlpha = 1;
    }
    const hopp = Math.abs(Math.sin(zeit * 4)) * 6;
    zeichneSchafKoerper(W / 2, 455 - hopp, spieler.farbe, 1, 0, false, 2.6, false, spieler.outfit);
    const schweb = Math.sin(zeit * 2.5) * 8;   // Das Rollen-Zeichen schwebt über dem Kopf
    if (s > 0.6) text(r.emoji, W / 2 + 80, 300 + schweb, 48, '#fff', 'center', false);
    if (s > 1.8) introHinweis(520);
  }
  if (t > INTRO_PSST + 1.5) text(touchModus ? 'Tippe zum Weiter' : 'Klicken oder Enter = weiter', W / 2, 570, 15, '#4ade80', 'center', false);
}

function titelKarten() {
  const abstand = KARTEN.length > 6 ? 14 : 25, b = Math.min(250, (W - 40 - (KARTEN.length - 1) * abstand) / KARTEN.length), h = 120;
  const x0 = (W - KARTEN.length * b - (KARTEN.length - 1) * abstand) / 2;
  return KARTEN.map((k, i) => ({ nr: i, x: x0 + i * (b + abstand), y: 400, w: b, h }));
}
function titelKarteBei(p) {
  const r = titelKarten().find(r => imRechteck(p, r));
  return r ? r.nr : null;
}
function starteMitKarte(nr) {
  kartenNr = nr;
  E = { ...STANDARD };   // Normales Spiel
  try { localStorage.setItem('schafspelz-karte', String(nr)); } catch (e) { /* egal */ }
  neuesSpiel();
}

// ===== Menü: Eigenes Spiel =====
const EIGENES_KNOPF = { x: W - 224, y: H - 58, w: 210, h: 44 };
const JAGD_KNOPF = { x: 14, y: H - 58, w: 230, h: 44 };   // 🌕 Werwolf-Jagd starten
const SNS_KNOPF = { x: 14, y: 104, w: 132, h: 36 };   // 🎭 SNS – Shift and Seek
function starteJagd() {
  E = { ...STANDARD, jagd: true };
  try { localStorage.setItem('schafspelz-karte', String(kartenNr)); } catch (e) { /* egal */ }
  neuesSpiel();
}
const STANDARD_KNOPF = { x: 60, y: 515, w: 200, h: 48 };
const ZURUECK_KNOPF = { x: 380, y: 515, w: 200, h: 48 };
const STARTEN_KNOPF = { x: 700, y: 515, w: 200, h: 48 };

function einstellungsZeilen() {
  const zaehler = [0, 0];
  return EINSTELLUNGEN_LISTE.map(e => {
    const x = e.spalte === 0 ? 40 : 500, y = 125 + zaehler[e.spalte]++ * 48;
    return { e, x, y, w: 420, h: 40, minus: { x: x + 226, y: y + 2, w: 40, h: 36 }, plus: { x: x + 370, y: y + 2, w: 40, h: 36 } };
  });
}

function einstellungsWert(e) {
  if (e.typ === 'karte') return `${KARTEN[kartenNr].emoji} ${KARTEN[kartenNr].name}`;
  if (e.typ === 'anaus') return eigene[e.key] ? 'An ✅' : 'Aus ❌';
  if (e.typ === 'stufe') return STUFEN[eigene[e.key]].n;
  return eigene[e.key] + (e.einheit || '');
}

function einstellungAendern(e, richtung) {
  if (e.typ === 'karte') {
    kartenNr = (kartenNr + richtung + KARTEN.length) % KARTEN.length;
    try { localStorage.setItem('schafspelz-karte', String(kartenNr)); } catch (err) { /* egal */ }
    return;
  }
  if (e.typ === 'anaus') eigene[e.key] = !eigene[e.key];
  else if (e.typ === 'stufe') eigene[e.key] = begrenzt(eigene[e.key] + richtung, 0, STUFEN.length - 1);
  else eigene[e.key] = begrenzt(eigene[e.key] + richtung * e.schritt, e.min, e.max);
  // Es muss immer mehr Schafe als Wölfe geben!
  eigene.schafe = Math.max(eigene.schafe, eigene.woelfe * 2 + 1);
  speichereEigene();
  sound.klack();
}

function speichereEigene() {
  try { localStorage.setItem('schafspelz-eigenes-spiel', JSON.stringify(eigene)); } catch (err) { /* egal */ }
}

function klickEinstellungen(p) {
  for (const z of einstellungsZeilen()) {
    if (imRechteck(p, z.minus)) { einstellungAendern(z.e, -1); return; }
    if (imRechteck(p, z.plus)) { einstellungAendern(z.e, 1); return; }
  }
  if (imRechteck(p, STANDARD_KNOPF)) { eigene = eigeneStandard(); speichereEigene(); zeigeNachricht('↺ Alles wieder normal', 1.5); }
  if (imRechteck(p, ROLLEN_KNOPF)) { zustand = 'rollen'; sound.klack(); return; }
  if (imRechteck(p, ZURUECK_KNOPF)) zustand = 'titel';
  if (imRechteck(p, STARTEN_KNOPF)) { E = { ...eigene }; neuesSpiel(); }
}

function zeichneEinstellungen() {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#1b1f3a'); g.addColorStop(1, '#3a1f5c');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  text('⚙️ Eigenes Spiel', W / 2, 42, 34, '#ffd166');
  text('Stell alles so ein, wie du willst!', W / 2, 76, 16, '#c9c3ff', 'center', false);
  text('🐑 Tiere & Rollen', 250, 106, 16, '#ffd166', 'center', false);
  text('⏱️ Zeiten', 710, 106, 16, '#ffd166', 'center', false);

  for (const z of einstellungsZeilen()) {
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    rundesRechteck(z.x, z.y, z.w, z.h, 10); ctx.fill();
    text(z.e.name, z.x + 12, z.y + z.h / 2, 15, '#fff', 'left', false);
    for (const [r, zeichen] of [[z.minus, '−'], [z.plus, '+']]) {
      ctx.fillStyle = imRechteck(maus, r) ? '#fff' : '#ffd166';
      rundesRechteck(r.x, r.y, r.w, r.h, 8); ctx.fill();
      text(zeichen, r.x + r.w / 2, r.y + r.h / 2 + 1, 22, '#1b1f3a', 'center', false);
    }
    text(einstellungsWert(z.e), z.x + 318, z.y + z.h / 2, 14, '#fff', 'center', false);
  }

  ctx.fillStyle = imRechteck(maus, ROLLEN_KNOPF) ? 'rgba(255,209,102,0.35)' : 'rgba(255,209,102,0.18)';
  rundesRechteck(ROLLEN_KNOPF.x, ROLLEN_KNOPF.y, ROLLEN_KNOPF.w, ROLLEN_KNOPF.h, 10); ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2; ctx.stroke();
  text('🎭 Rollen bearbeiten  ▶', ROLLEN_KNOPF.x + ROLLEN_KNOPF.w / 2, ROLLEN_KNOPF.y + ROLLEN_KNOPF.h / 2, 16, '#ffd166', 'center', false);
  const gesamt = eigene.schafe + eigene.woelfe;
  text(`Zusammen ${gesamt} Tiere: ${eigene.schafe} Schafe und ${eigene.woelfe} ${eigene.woelfe === 1 ? 'Wolf' : 'Wölfe'}`, W / 2, 478, 17, '#9be89b', 'center', false);
  zeichneKnopf(STANDARD_KNOPF, '↺ Standard', '#c9c3ff');
  zeichneKnopf(ZURUECK_KNOPF, '◀ Zurück', '#c9c3ff');
  zeichneKnopf(STARTEN_KNOPF, '▶ Starten!', '#4ade80');
  if (nachricht) text(nachricht.text, W / 2, 575, 15, '#fff', 'center', false);
  zeichneTonKnopf();
}

// ===== 🎭 Menü: Rollen bearbeiten (wie viele von jeder Rolle + ihre Extra-Einstellung) =====
const ROLLEN_KNOPF = { x: 40, y: 125 + 3 * 48, w: 420, h: 40 };
let rollenInfo = null;   // Welche Rolle wird unten erklärt?
// 🧩 Jede Rolle ist eine eigene Kachel mit großem Icon – in 3 Spalten: Schafe, Wölfe, Neutrale (Idee von Tobias)
const KACHEL_B = 87, KACHEL_H = 126, KACHEL_ABSTAND = 5, KACHEL_Y = 92;
const ROLLEN_SPALTEN = [
  { titel: '🐑 Schaf-Rollen',    x: 14,  breit: 5, farbe: '#9be89b', grund: 'rgba(80,180,120,0.12)' },
  { titel: '🐺 Wolf-Rollen',     x: 480, breit: 4, farbe: '#ff9a9a', grund: 'rgba(220,70,70,0.13)' },
  { titel: '⚖️ Neutral',          x: 856, breit: 1, farbe: '#ffc98a', grund: 'rgba(230,160,70,0.14)' },
];
function rollenSpalte(m) { return m.wolf ? 1 : m.neutral ? 2 : 0; }
function rollenZeilen() {   // (heißen noch „Zeilen“, sind aber jetzt Kacheln)
  const zaehler = [0, 0, 0];
  return ROLLEN_MENUE.map(m => {
    const sp = rollenSpalte(m), i = zaehler[sp]++, S = ROLLEN_SPALTEN[sp];
    const x = S.x + (i % S.breit) * (KACHEL_B + KACHEL_ABSTAND), y = KACHEL_Y + Math.floor(i / S.breit) * (KACHEL_H + KACHEL_ABSTAND);
    return {
      m, x, y, w: KACHEL_B, h: KACHEL_H, sp,
      icon: { x, y, w: KACHEL_B, h: 74 },   // Klick aufs Icon = an/aus
      aMinus: { x: x + 6, y: y + 76, w: 26, h: 24 }, aPlus: { x: x + KACHEL_B - 32, y: y + 76, w: 26, h: 24 },
      eMinus: { x: x + 6, y: y + 103, w: 22, h: 18 }, ePlus: { x: x + KACHEL_B - 28, y: y + 103, w: 22, h: 18 },
    };
  });
}
function rollenSpaltenRahmen() {   // Wie groß ist jede Spalte?
  const anzahl = [0, 0, 0];
  for (const m of ROLLEN_MENUE) anzahl[rollenSpalte(m)]++;
  return ROLLEN_SPALTEN.map((S, sp) => {
    const reihen = Math.ceil(anzahl[sp] / S.breit);
    return { ...S, w: S.breit * KACHEL_B + (S.breit - 1) * KACHEL_ABSTAND, h: reihen * KACHEL_H + (reihen - 1) * KACHEL_ABSTAND };
  });
}
function rollenMax(m) { return m.max ?? (m.wolf ? 3 : 11); }   // Schaf-Rollen bis 11 (so viele Schafe gibt es höchstens)
function rollenTrailerKnopf() {   // 🎬 Trailer der gerade erklärten Rolle
  const y0 = KACHEL_Y + 2 * (KACHEL_H + KACHEL_ABSTAND) + 10;
  return { x: 828, y: y0 + 66, w: 112, h: 26 };
}
function klickRollenMenue(p) {
  if (rollenInfo && typeof rollenTrailerName === 'function' && rollenTrailerName(rollenInfo) && imRechteck(p, rollenTrailerKnopf())) { trailerStarten(rollenTrailerName(rollenInfo), 'rollen'); return; }
  for (const z of rollenZeilen()) {
    const r = z.m.r, e = z.m.extra;
    if (imRechteck(p, z)) rollenInfo = r;
    let geaendert = true;
    if (imRechteck(p, z.icon)) eigene.anzahl[r] = (eigene.anzahl[r] || 0) > 0 ? 0 : 1;   // An / aus
    else if (imRechteck(p, z.aMinus)) eigene.anzahl[r] = Math.max(0, (eigene.anzahl[r] || 0) - 1);
    else if (imRechteck(p, z.aPlus)) eigene.anzahl[r] = Math.min(rollenMax(z.m), (eigene.anzahl[r] || 0) + 1);
    else if (e && imRechteck(p, z.eMinus)) eigene[e.key] = begrenzt(eigene[e.key] - e.schritt, e.min, e.max);
    else if (e && imRechteck(p, z.ePlus)) eigene[e.key] = begrenzt(eigene[e.key] + e.schritt, e.min, e.max);
    else geaendert = false;
    if (geaendert) { speichereEigene(); sound.klack(); return; }
  }
  if (imRechteck(p, STANDARD_KNOPF)) {
    eigene.anzahl = { ...ROLLEN_ANZAHL };
    for (const m of ROLLEN_MENUE) if (m.extra) eigene[m.extra.key] = STANDARD[m.extra.key];
    speichereEigene(); zeigeNachricht('↺ Alle Rollen wieder normal', 1.5);
  }
  if (imRechteck(p, ZURUECK_KNOPF)) zustand = 'einstellungen';
  if (imRechteck(p, STARTEN_KNOPF)) { E = { ...eigene }; neuesSpiel(); }
}
function zeichneRollenMenue() {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#1b1f3a'); g.addColorStop(1, '#3a1f5c');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  text('🎭 Rollen bearbeiten', W / 2, 38, 32, '#ffd166');
  for (const S of rollenSpaltenRahmen()) {   // Die 3 Spalten
    ctx.fillStyle = S.grund; rundesRechteck(S.x - 6, KACHEL_Y - 8, S.w + 12, S.h + 14, 14); ctx.fill();
    text(S.titel, S.x + S.w / 2, 72, S.breit > 1 ? 17 : 14, S.farbe, 'center', false);
  }
  const hover = rollenZeilen().find(z => imRechteck(maus, z));
  if (hover) rollenInfo = hover.m.r;
  for (const z of rollenZeilen()) {
    const r = z.m.r, rolle = ROLLEN[r], n = eigene.anzahl[r] || 0;
    const farbe = ROLLEN_FARBE[r] || (r === 'ziege' ? '#ffb347' : '#cfd3ff');
    const an = r === rollenInfo, iconHover = imRechteck(maus, z.icon);
    // Die Kachel
    ctx.fillStyle = an ? 'rgba(255,255,255,0.2)' : 'rgba(20,16,40,0.65)';
    rundesRechteck(z.x, z.y, z.w, z.h, 12); ctx.fill();
    ctx.strokeStyle = n ? farbe : 'rgba(255,255,255,0.15)'; ctx.lineWidth = an ? 3 : 2;
    rundesRechteck(z.x, z.y, z.w, z.h, 12); ctx.stroke();
    // Das Icon in einem bunten Kreis
    ctx.globalAlpha = n ? 1 : 0.35;
    const puls = iconHover ? 1.08 : 1;
    ctx.fillStyle = farbe; ellipse(z.x + z.w / 2, z.y + 31, 24 * puls, 24 * puls); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ellipse(z.x + z.w / 2, z.y + 34, 20 * puls, 18 * puls); ctx.fill();
    text(rolle.emoji, z.x + z.w / 2, z.y + 32, 26 * puls, '#fff', 'center', false);
    text(rolle.name, z.x + z.w / 2, z.y + 64, rolle.name.length > 12 ? 9.5 : rolle.name.length > 9 ? 11 : 13, '#fff', 'center', false);
    ctx.globalAlpha = 1;
    if (!n) text('AUS', z.x + z.w - 18, z.y + 12, 10, '#ff8a8a', 'center', false);
    const knopf = (k, zeichen, gross) => {
      ctx.fillStyle = imRechteck(maus, k) ? '#fff' : '#ffd166';
      rundesRechteck(k.x, k.y, k.w, k.h, 6); ctx.fill();
      text(zeichen, k.x + k.w / 2, k.y + k.h / 2 + 1, gross, '#1b1f3a', 'center', false);
    };
    knopf(z.aMinus, '−', 18); knopf(z.aPlus, '+', 18);
    text(String(n), z.x + z.w / 2, z.y + 88, 18, n ? '#4ade80' : '#888', 'center', false);
    const e = z.m.extra;
    if (e) {
      knopf(z.eMinus, '−', 13); knopf(z.ePlus, '+', 13);
      text(`${eigene[e.key]}${e.einheit}`, z.x + z.w / 2, z.y + 112, 11, '#ffe9a0', 'center', false);
    }
  }
  // Rechts unten: Wie geht das auf? + Erklärung der Rolle
  const summe = liste => liste.reduce((a, r) => a + (eigene.anzahl[r] || 0), 0);
  const sr = summe([...SCHAF_ROLLEN, 'ziege', 'geier']), wr = summe(WOLF_ROLLEN);
  const y0 = KACHEL_Y + 2 * (KACHEL_H + KACHEL_ABSTAND) + 10;   // (unter den Wolf- und Neutral-Kacheln)
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  rundesRechteck(474, y0, 474, 506 - y0, 12); ctx.fill();
  const zeile = (t, y, f) => text(t, 486, y, 13, f, 'left', false);
  zeile(`🐑 ${eigene.schafe} Schafe – ${sr} Schaf- & Neutral-Rollen`, y0 + 14, '#9be89b');
  zeile(sr > eigene.schafe ? '   Mehr Rollen als Schafe: Es wird ausgelost!' : `   ${eigene.schafe - sr} ${eigene.schafe - sr === 1 ? 'ist ein normales Schaf' : 'sind normale Schafe'}`, y0 + 28, '#ddd');
  zeile(`🐺 ${eigene.woelfe} ${eigene.woelfe === 1 ? 'Wolf' : 'Wölfe'} – ${wr} Wolf-Rollen`, y0 + 44, '#ff9a9a');
  zeile(wr > eigene.woelfe ? '   Mehr Rollen als Wölfe: Es wird ausgelost!' : `   ${eigene.woelfe - wr} ${eigene.woelfe - wr === 1 ? 'ist ein normaler Wolf' : 'sind normale Wölfe'}`, y0 + 58, '#ddd');
  if (rollenInfo) {
    const rolle = ROLLEN[rollenInfo];
    const m = ROLLEN_MENUE.find(m => m.r === rollenInfo), e = m && m.extra;
    if (typeof rollenTrailerName === 'function' && rollenTrailerName(rollenInfo)) {   // 🎬
      const tk = rollenTrailerKnopf();
      ctx.fillStyle = imRechteck(maus, tk) ? '#fff' : '#ff9f43'; rundesRechteck(tk.x, tk.y, tk.w, tk.h, 8); ctx.fill();
      text('🎬 Trailer', tk.x + tk.w / 2, tk.y + tk.h / 2, 13, '#1b1f3a', 'center', false);
    }
    text(`${rolle.emoji} ${rolle.name}${m && m.neutral ? ' (neutral)' : ''}${e ? ` · ${e.name}: ${eigene[e.key]}${e.einheit}` : ''}`, 486, y0 + 78, 14, '#ffd166', 'left', false);
    umbrechen(rolle.text, 486, y0 + 93, 450, 13, 11.5, '#fff');
  } else text(touchModus ? 'Tippe auf eine Rolle, dann siehst du hier, was sie kann.' : 'Zeig mit der Maus auf eine Rolle!', 486, y0 + 78, 12, '#c9c3ff', 'left', false);
  text('Tipp: Klick aufs Icon = Rolle an/aus', 241, 500, 12, '#c9c3ff', 'center', false);
  zeichneKnopf(STANDARD_KNOPF, '↺ Standard', '#c9c3ff');
  zeichneKnopf(ZURUECK_KNOPF, '◀ Fertig', '#c9c3ff');
  zeichneKnopf(STARTEN_KNOPF, '▶ Starten!', '#4ade80');
  if (nachricht) text(nachricht.text, W / 2, 575, 15, '#fff', 'center', false);
  zeichneTonKnopf();
}

function zeichneTitel() {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#1b1f3a'); g.addColorStop(1, '#3d8b37');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

  text('🐺 Wolf im Schafspelz 🐑', W / 2, 50, 44, '#ffd166');
  for (let i = 0; i < 7; i++) {
    const x = 180 + i * 100, y = 118 + Math.sin(zeit * 3 + i) * 6;
    zeichneSchafKoerper(x, y, i === 3 ? '#ffffff' : FARBEN[i], i % 2 ? -1 : 1, zeit * 6 + i, true, 1, false, i === 3 ? meinOutfit() : null);   // (Das in der Mitte bist DU – mit deinen Sachen!)
  }
  const zeilen = [
    'Eines der Schafe ist ein Wolf! Und manchmal ... bist DU der Wolf! 😈',
    '🟡  Erledige deine Aufgaben: kleine Mini-Spiele bei den gelben !',
    '🧶  Findest du Wolle von einem gefressenen Schaf? Melde sie!',
    '🔔  Beim Herden-Treffen stimmt ihr ab, wer der Wolf ist.',
    '🎭  Jeder bekommt eine Rolle (Taste Q). Und manchmal gibt es eine 🐐 Ziege!',
    '🌫️  Der Wolf kann sabotieren und durch 🕳️ Gruben schleichen!',
    touchModus ? '📱  Joystick: laufen  •  Gelber Knopf: Aktion  •  Runder Knopf: Fähigkeit'
               : '⌨️  Laufen: Pfeiltasten / WASD  •  Aktion: E  •  Sabotage: 1 / 2  •  Ton: M',
  ];
  zeilen.forEach((z, i) => text(z, W / 2, 168 + i * 27, 16, i === 0 ? '#ffd166' : '#fff', 'center', false));

  text('Wähle eine Karte:', W / 2, 377, 20, '#ffd166', 'center', false);
  for (const r of titelKarten()) {
    const k = KARTEN[r.nr];
    const gewaehlt = r.nr === kartenNr;
    const hover = imRechteck(maus, r);
    ctx.fillStyle = k.boden;
    rundesRechteck(r.x, r.y, r.w, r.h, 16); ctx.fill();
    ctx.strokeStyle = gewaehlt ? '#ffd166' : (hover ? '#fff' : 'rgba(0,0,0,0.3)');
    ctx.lineWidth = gewaehlt ? 6 : 3; ctx.stroke();
    const hopp = gewaehlt ? Math.sin(zeit * 5) * 4 : 0;
    text(k.emoji, r.x + r.w / 2, r.y + 45 + hopp, 44, '#fff', 'center', false);
    text(k.name, r.x + r.w / 2, r.y + 95, Math.min(22, r.w / 8, r.w * 1.6 / k.name.length), '#fff');
  }
  const puls = 1 + Math.sin(zeit * 4) * 0.04;
  ctx.save(); ctx.translate(W / 2, 562); ctx.scale(puls, puls);
  text(touchModus ? 'Tippe auf eine Karte!' : 'Klicke auf eine Karte!  (oder ← → und Enter)', 0, 0, 20, '#4ade80');
  ctx.restore();
  zeichneKnopf(EIGENES_KNOPF, '⚙️ Eigenes Spiel', '#c9a0ff');
  zeichneKnopf(SHOP_KNOPF, `🛍️ Shop · 🪙 ${kosmo.taler}`, '#ffe066');   // 🛍️
  zeichneNeuesKnopf();   // 📰 (neues.js)
  zeichneKnopf(JAGD_KNOPF, '🌕 Werwolf-Jagd', '#ff9f43');
  zeichneKnopf(SNS_KNOPF, '🎭 SNS', '#c98bff');
  zeichneTonKnopf();
  if (ENTWICKLER) {
    const test = entwicklerRolle();
    text(`🛠️ Entwickler-Modus${test ? ' • Rolle: ' + test : ''}`, 14, 531, 13, '#ffb347', 'left', false);
  }
}

function zeichne() {
  ctx.clearRect(0, 0, W, H);
  const in3d = d3Aktiv();   // 🎮 3D-Ansicht?
  d3Sichtbar(in3d);
  if (zustand === 'titel') { zeichneTitel(); return; }
  if (zustand === 'einstellungen') { zeichneEinstellungen(); return; }
  if (zustand === 'rollen') { zeichneRollenMenue(); return; }
  if (zustand === 'shop') { zeichneShop(); return; }   // 🛍️
  if (zustand === 'neues') { zeichneNeues(); return; }   // 📰
  if (zustand === 'intro') { zeichneIntro(); return; }
  if (zustand === 'cutscene') { zeichneCutscene(); return; }
  if (in3d) {   // 🎮 In 3D: Welt in 3D – darüber die normalen Anzeigen
    d3Zeichnen(); d3Overlay(); zeichneHUD();
    if (zustand === 'spiel' && miniSpiel) zeichneMiniSpiel();
  if (zustand === 'spiel') { zeichnePfoten(); zeichneBeweisWahl(); zeichneVerkleidWahl(); zeichneNotizbuch(); }
    if (zustand === 'treffen') { zeichneTreffen(); zeichneNotizbuch(); zeichneTreffenPopup(); }
    if (zustand === 'ende') zeichneEnde();
    zeichneTonKnopf();
    return;
  }

  kamera.x = begrenzt(spieler.x - W / 2, 0, WELT_B - W);
  kamera.y = begrenzt(spieler.y - H / 2, 0, WELT_H - H);
  const sichtbar0 = lampenModus() && spieler.lebt && zustand === 'spiel' ? p => imLicht(p) : p => dist(p, spieler) < sicht + 20;   // 🔦 Bei der Jagd: nur was im Licht ist
  const wandSicht = KARTE.waende && spieler.lebt && zustand === 'spiel';   // 🧱 Hinter Wände kann man nicht gucken!
  const sichtbar = wandSicht ? p => sichtbar0(p) && sichtOk(spieler, p) : sichtbar0;

  ctx.save();
  ctx.translate(-kamera.x, -kamera.y);
  zeichneWelt();
  for (const w of wolle) if (sichtbar(w)) zeichneWolle(w);
  zeichneDashSpuren();   // 💨 v72
  const zuSehen = [...schafe.filter(s => s.lebt && (s.istSpieler || sichtbar(s))), ...kopien.filter(k => sichtbar(k))].sort((a, b) => a.y - b.y);   // (👥 Die Kopien sehen aus wie echte Tiere!)
  for (const s of schafe) if (tierZeigen(s) && (s === spieler || sichtbar(s.tier))) zeichneHaustier(s);   // 🐾 Haustiere
  for (const s of zuSehen) { zeichneSchaf(s); if (s.kopieVon && spielerIstWolf) text('👥', s.x, s.y - 52, 16, '#fff', 'center', false); }   // (Nur Wölfe erkennen die Kopie)
  // Partikel
  for (const p of partikel) {
    if (!sichtbar(p)) continue;
    const a = p.t / p.max;
    ctx.globalAlpha = a;
    ctx.fillStyle = p.farbe;
    ellipse(p.x, p.y, p.groesse * (0.4 + a * 0.6), p.groesse * (0.4 + a * 0.6)); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Effekte
  for (const e of effekte) {
    const pos = e.ziel || e;
    if (!sichtbar(pos)) continue;
    zeichneEffekt(e, pos);
    ctx.globalAlpha = 1;
  }
  // Schäfer: Reichweite vom Hirtenstab
  if (zielModus && zustand === 'spiel') {
    ctx.setLineDash([10, 8]);
    ctx.strokeStyle = 'rgba(255,209,102,0.9)'; ctx.lineWidth = 3;
    ellipse(spieler.x, spieler.y, SCHAEFER_REICHWEITE, SCHAEFER_REICHWEITE); ctx.stroke();
    ctx.setLineDash([]);
    for (const z of stabZiele(spieler)) {
      if (!sichtbar(z)) continue;
      ctx.strokeStyle = `rgba(255,209,102,${0.6 + Math.sin(zeit * 8) * 0.4})`; ctx.lineWidth = 4;
      ellipse(z.x, z.y, 34, 30); ctx.stroke();
    }
  }
  ctx.restore();

  if (wandSicht) zeichneWandSchatten();
  zeichneDunkel();
  zeichneExtras();
  zeichneHUD();
  if (zustand === 'spiel' && miniSpiel) zeichneMiniSpiel();
  if (zustand === 'spiel') { zeichnePfoten(); zeichneBeweisWahl(); zeichneVerkleidWahl(); zeichneNotizbuch(); }
  if (zustand === 'treffen') { zeichneTreffen(); zeichneNotizbuch(); zeichneTreffenPopup(); }
  if (zustand === 'ende') zeichneEnde();
  zeichneTonKnopf();
}

// =====================================================================
// ===== 🎮 3D-Ansicht: Du siehst die Welt aus den Augen deines Schafs! =====
// =====================================================================
// Knopf "3D" oben rechts (oder Taste V). Die Spielregeln bleiben genau gleich – nur das Bild ist anders.
// Im 2D-Spiel ist alles in Pixeln. In 3D sind 40 Pixel = 1 Meter. Aus (x, y) im 2D-Spiel wird (x, Höhe, y) in 3D.
// Three.js (die 3D-Library) wird erst geladen, wenn du zum ersten Mal auf "3D" drückst.
const D3_URL = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
const METER = 1 / 40;                 // 40 Pixel = 1 Meter
const D3_AUGEN = 0.95;             // So hoch sind deine Augen (in Metern)
const D3_AUGEN_GEIST = 2.4;        // ... als Geist schwebst du höher
const D3_AUGEN_SCHACHT = 1.15;     // 🧗 ... im Lüftungsschacht an der Wand (Raumschiff) bist du oben hinterm Gitter (unter dem Leuchtstreifen!)
const D3_AUGEN_TUER = 1.3;         // 🏰 ... hinter der Geheimtür in der Burgmauer
const D3_AUGEN_GRUBE = 0.3;        // ... in der Grube guckst du nur knapp raus
const D3_MAUS = 0.0026;            // Wie schnell du dich mit der Maus umschaust
const D3_DREHEN = 2.4;             // Wie schnell du dich mit den Pfeiltasten ← → drehst
const KNOPF_3D = { x: W - 296, y: 12, w: 46, h: 36 };
const MINIKARTE = { x: W - 194, y: 150, w: 180, h: 130 };
const D3 = { an: false, laedt: false, T: null, renderer: null, szene: null, kam: null, yaw: 0, pitch: -0.05, welt: null, dekoRef: null,
  schafe: new Map(), wolle: [], drehen: [], orte: [], blickFinger: null, blickX: 0, blickY: 0, w: 0, h: 0 };
let d3Wunsch = false;
try { d3Wunsch = localStorage.getItem('schafspelz-3d') === '1'; } catch (e) { /* egal */ }

const d3Gefangen = () => document.pointerLockElement === canvas;
function d3Aktiv() {   // Wird gerade in 3D gezeichnet?
  return D3.an && !!D3.T && !!spieler && schafe.length > 0 && (zustand === 'spiel' || zustand === 'treffen' || zustand === 'ende');
}
async function d3Laden() {
  if (D3.T) return true;
  if (D3.laedt) return false;
  D3.laedt = true;
  zeigeNachricht('⏳ 3D wird geladen ...', 2);
  try {
    const T = await import(D3_URL);
    D3.renderer = new T.WebGLRenderer({ antialias: true });
    D3.T = T;
  } catch (e) {
    D3.laedt = false;
    zeigeNachricht('❌ 3D geht leider nicht (kein Internet oder kein 3D im Browser).', 3);
    return false;
  }
  const T = D3.T;
  D3.renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  const c = D3.renderer.domElement;
  Object.assign(c.style, { position: 'absolute', left: '0', top: '0', width: '100%', height: '100%', borderRadius: '1rem', pointerEvents: 'none', display: 'none', boxShadow: 'none' });
  canvas.parentNode.insertBefore(c, canvas);
  canvas.style.position = 'relative'; canvas.style.zIndex = '1';
  D3.szene = new T.Scene();
  D3.kam = new T.PerspectiveCamera(72, W / H, 0.05, 250);
  D3.kam.rotation.order = 'YXZ';
  D3.laedt = false;
  return true;
}
async function d3Umschalten() {
  if (!D3.an && !(await d3Laden())) return;
  D3.an = !D3.an;
  try { localStorage.setItem('schafspelz-3d', D3.an ? '1' : '0'); } catch (e) { /* egal */ }
  klickZiel = null;
  if (D3.an) {
    sound.klack();
    zeigeNachricht(touchModus ? '🎮 3D! Wisch über den Bildschirm, um dich umzuschauen.' : '🎮 3D! Klick ins Bild, dann schaust du dich mit der Maus um. (W A S D laufen · ← → drehen · Esc = Maus frei)', 5);
  } else {
    if (d3Gefangen()) document.exitPointerLock();
    zeigeNachricht('🗺️ Zurück in 2D', 1.5);
  }
}
function d3Sichtbar(an) {   // 3D-Bild zeigen oder verstecken (und das 2D-Bild durchsichtig machen)
  if (!D3.renderer) return;
  const c = D3.renderer.domElement, d = an ? 'block' : 'none';
  if (c.style.display !== d) c.style.display = d;
  const bg = an ? 'transparent' : '';
  if (canvas.style.background !== bg) canvas.style.background = bg;
  if (!an && d3Gefangen()) document.exitPointerLock();
}

// ----- Kleine Helfer zum Bauen -----
const d3Pos = (x, y, h = 0) => [x * METER, h, y * METER];
function d3Mat(farbe, extra = {}) { return new D3.T.MeshLambertMaterial({ color: farbe, ...extra }); }
function d3Teil(eltern, geo, mat, x = 0, y = 0, z = 0) { const m = new D3.T.Mesh(geo, mat); m.position.set(x, y, z); eltern.add(m); return m; }
function d3Schild(text, farbe = '#ffffff', breite = 2.4, groesse = 44, imDunkeln = true) {   // Ein Schild mit Schrift, das immer zu dir schaut
  const T = D3.T, c = document.createElement('canvas'); c.width = 512; c.height = 96;   // imDunkeln: true = auch im Dunkeln zu sehen
  const sp = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false, fog: !imDunkeln }));
  sp.scale.set(breite, breite * 96 / 512, 1);
  sp.userData.malen = (t, f, g2 = groesse) => {
    t = kw(t);
    const g = c.getContext('2d'); g.clearRect(0, 0, 512, 96);
    g.font = `bold ${g2}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = 8; g.strokeStyle = 'rgba(0,0,0,0.75)'; g.strokeText(t, 256, 50, 500); g.fillStyle = f; g.fillText(t, 256, 50, 500);
    sp.material.map.needsUpdate = true;
  };
  sp.userData.malen(text, farbe);
  return sp;
}
function dach(eltern, breite, tiefe, hoehe, y, mat) {   // Ein Satteldach: ein liegendes Dreieck-Prisma, Spitze oben
  const m = d3Teil(eltern, new D3.T.CylinderGeometry(1, 1, tiefe, 3, 1), mat, 0, y + hoehe / 3, 0);
  m.rotation.x = -Math.PI / 2;                       // (Ein Zylinder mit nur 3 Ecken ist ein Dreieck – jetzt liegt er)
  m.scale.set(breite / 1.732, 1, hoehe / 1.5);       // So breit und so hoch wie gewünscht
  return m;
}

// ----- Die Welt bauen (einmal pro Spiel) -----
function d3WeltBauen() {
  const T = D3.T, S = D3.szene;
  if (D3.welt) S.remove(D3.welt);
  for (const m of D3.schafe.values()) S.remove(m.g);
  D3.schafe.clear(); D3.wolle.forEach(w => S.remove(w)); D3.wolle = []; D3.drehen = []; D3.orte = [];
  d3TiereWeg();   // 🐾
  const G = D3.welt = new T.Group(); S.add(G);
  D3.dekoRef = deko;
  const B = WELT_B * METER, Hh = WELT_H * METER;
  // Licht und Himmel
  D3.hemi = new T.HemisphereLight(KARTE.weltall ? '#c8d4ff' : KARTE.tiefsee ? '#9fdcff' : KARTE.himmel[1], '#2a2a3a', 1.1); G.add(D3.hemi);
  const mond = new T.DirectionalLight('#c8d4ff', 0.9); mond.position.set(B * 0.3, 30, Hh * 0.2); mond.target.position.set(B / 2, 0, Hh / 2); G.add(mond, mond.target);
  D3.mond = mond;
  D3.amb = new T.AmbientLight('#ffffff', 0.25); G.add(D3.amb);
  const himmelFarbe = KARTE.weltall ? '#05060f' : KARTE.tiefsee ? '#06314f' : (KARTE.rand === 'lava' ? '#2a0f14' : '#141a3a');
  S.fog = new T.Fog(himmelFarbe, 3, 12); S.background = new T.Color(himmelFarbe);
  const sterne = [];
  for (let k = 0; k < 400; k++) { const w = Math.random() * Math.PI * 2, h = 0.15 + Math.random() * 0.8, r = 90; sterne.push(B / 2 + Math.cos(w) * r * Math.cos(h), Math.sin(h) * r, Hh / 2 + Math.sin(w) * r * Math.cos(h)); }
  const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(sterne, 3));
  G.add(new T.Points(sg, new T.PointsMaterial({ color: '#ffffff', size: 0.35, fog: false })));
  // Boden: genau wie im 2D-Bild (Wege, Platz, Blümchen, Gruben) – als Bild auf eine große Fläche gemalt
  const bc = document.createElement('canvas'); bc.width = Math.round(1350 * Math.min(1.6, WELT_B / 1800)); bc.height = Math.round(975 * Math.min(1.6, WELT_H / 1300));   // (🏰 Große Karten: mehr Pixel)
  const g = bc.getContext('2d'); g.scale(bc.width / WELT_B, bc.height / WELT_H);
  g.fillStyle = KARTE.boden; g.fillRect(0, 0, WELT_B, WELT_H);
  for (const b of KARTE.boeden || []) { g.fillStyle = b.f; g.fillRect(b.x, b.y, b.b, b.h); }   // 🏰
  for (const d of deko) if (d.art === 'punkt') { g.fillStyle = d.f; g.fillRect(d.x, d.y, 5, 5); }
  if (KARTE.wege) zeichneSandwege(g);   // 🌾 v71
  else if (KARTE.waende) {   // Bodenplatten statt Wege
    g.strokeStyle = 'rgba(0,0,0,0.15)'; g.lineWidth = 3; g.beginPath();
    for (let x = 0; x <= WELT_B; x += 120) { g.moveTo(x, 0); g.lineTo(x, WELT_H); }
    for (let y = 0; y <= WELT_H; y += 120) { g.moveTo(0, y); g.lineTo(WELT_B, y); }
    g.stroke();
  } else {
    g.strokeStyle = KARTE.weg; g.lineWidth = 34; g.lineCap = 'round';
    for (const o of ORTE) { g.beginPath(); g.moveTo(GLOCKE.x, GLOCKE.y); g.lineTo(o.x, o.y); g.stroke(); }
  }
  zeichneWasserWaende(g, false);   // 🌊 v75
  g.fillStyle = KARTE.platz; g.beginPath(); g.ellipse(GLOCKE.x, GLOCKE.y, 150, KARTE.waende ? 90 : 110, 0, 0, 7); g.fill();
  if (station()) {   // 🚀 Lüftungsschächte mit Gitter und Warnstreifen am Rand
    for (const gr of KARTE.gruben) {
      g.fillStyle = '#9aa4b5'; g.fillRect(gr.x - 42, gr.y - 30, 84, 60);
      g.fillStyle = '#0b0e16'; g.fillRect(gr.x - 34, gr.y - 22, 68, 44);
      g.strokeStyle = '#6b7484'; g.lineWidth = 5;
      for (let i = -26; i <= 26; i += 13) { g.beginPath(); g.moveTo(gr.x + i, gr.y - 22); g.lineTo(gr.x + i, gr.y + 22); g.stroke(); }
    }
    g.strokeStyle = KARTE.tiefsee ? '#3fa7d6' : '#f1c40f'; g.lineWidth = 10; g.setLineDash([24, 18]); g.strokeRect(85, 85, WELT_B - 170, WELT_H - 170); g.setLineDash([]);
  } else if (KARTE.wandStil === 'burg') for (const gr of KARTE.gruben) {   // 🏰 Falltüren
    g.fillStyle = '#7a5230'; g.fillRect(gr.x - 40, gr.y - 28, 80, 56);
    g.fillStyle = '#3a3a40'; g.fillRect(gr.x - 40, gr.y - 16, 80, 6); g.fillRect(gr.x + 0, gr.y - 28, 4, 56); g.fillRect(gr.x - 40, gr.y + 10, 80, 6);
  } else for (const gr of KARTE.gruben) {
    g.fillStyle = '#6b4f3a'; g.beginPath(); g.ellipse(gr.x, gr.y, 42, 26, 0, 0, 7); g.fill();
    g.fillStyle = '#140c06'; g.beginPath(); g.ellipse(gr.x, gr.y, 33, 19, 0, 0, 7); g.fill();
  }
  const bt = new T.CanvasTexture(bc); bt.colorSpace = T.SRGBColorSpace; bt.anisotropy = 8;
  const boden = d3Teil(G, new T.PlaneGeometry(B, Hh), new T.MeshLambertMaterial({ map: bt }), B / 2, 0, Hh / 2); boden.rotation.x = -Math.PI / 2;
  if (KARTE.rand !== 'all' && KARTE.rand !== 'tiefsee') { const aussen = d3Teil(G, new T.PlaneGeometry(400, 400), KARTE.rand === 'lava' ? new T.MeshBasicMaterial({ color: '#e0461a' }) : d3Mat(KARTE.rand === 'meer' ? '#2a7fb8' : new T.Color(KARTE.boden).multiplyScalar(0.7)), B / 2, -0.03, Hh / 2); aussen.rotation.x = -Math.PI / 2; }
  // Der Rand: Zaun ... oder das Meer ... oder die Wand vom Raumschiff
  if (KARTE.rand === 'all' || KARTE.rand === 'tiefsee') {   // 🌊 Tiefsee: gleiche dicke Wand, aber die Fenster zeigen das Meer
    const see = KARTE.rand === 'tiefsee', wand = d3Mat(see ? '#2d3e4f' : '#4a5262'), d = 1.6, h = 3.2;
    for (const [x, z, b, t] of [[B / 2, d / 2, B, d], [B / 2, Hh - d / 2, B, d], [d / 2, Hh / 2, d, Hh], [B - d / 2, Hh / 2, d, Hh]]) {
      d3Teil(G, new T.BoxGeometry(b, h, t), wand, x, h / 2, z);
      d3Teil(G, new T.BoxGeometry(b === B ? B - 2 * d : 0.05, 0.08, t === Hh ? Hh - 2 * d : 0.05), new T.MeshBasicMaterial({ color: see ? '#3fa7d6' : '#7df9ff' }), x + (x < 2 ? d / 2 + 0.03 : x > B - 2 ? -d / 2 - 0.03 : 0), 1.6, z + (z < 2 ? d / 2 + 0.03 : z > Hh - 2 ? -d / 2 - 0.03 : 0));   // Leuchtstreifen
    }
    for (let x = 4; x < B - 2; x += 7.5) for (const z of [d + 0.01, Hh - d - 0.01]) {   // Runde Fenster ins All
      const f = d3Teil(G, new T.CircleGeometry(0.55, 20), new T.MeshBasicMaterial({ color: see ? '#0a5a8f' : '#0b1030' }), x, 2.0, z);
      if (z > Hh / 2) f.rotation.y = Math.PI;
      const ring = d3Teil(G, new T.TorusGeometry(0.58, 0.07, 6, 20), d3Mat('#ccd3dd'), x, 2.0, z);
    }
  } else if (KARTE.rand === 'lava') {   // 🌋 Glühende Lava-Kante und schwarzer Fels
    for (const [x, z, b, t] of [[B / 2, 0.5, B, 1], [B / 2, Hh - 0.5, B, 1], [0.5, Hh / 2, 1, Hh], [B - 0.5, Hh / 2, 1, Hh]]) d3Teil(G, new T.BoxGeometry(b, 0.05, t), new T.MeshBasicMaterial({ color: '#ffb02e' }), x, 0.01, z);
    for (const [x, z, b, t] of [[B / 2, 1.15, B - 2, 0.3], [B / 2, Hh - 1.15, B - 2, 0.3], [1.15, Hh / 2, 0.3, Hh - 2], [B - 1.15, Hh / 2, 0.3, Hh - 2]]) d3Teil(G, new T.BoxGeometry(b, 0.25, t), d3Mat('#3a2a26'), x, 0.12, z);
  } else if (KARTE.rand === 'meer') {
    for (const [x, z, b, t] of [[B / 2, 0.5, B, 1], [B / 2, Hh - 0.5, B, 1], [0.5, Hh / 2, 1, Hh], [B - 0.5, Hh / 2, 1, Hh]]) d3Teil(G, new T.BoxGeometry(b, 0.06, t), d3Mat('#bfe8ff', { transparent: true, opacity: 0.7 }), x, 0.02, z);   // Schaumkrone
  } else {
    const holz = d3Mat('#8d6e4c'), pf = [], r = 10 * METER;
    for (let x = r; x <= B - r; x += 1.5) pf.push([x, r], [x, Hh - r]);
    for (let z = r; z <= Hh - r; z += 1.5) pf.push([r, z], [B - r, z]);
    const im = new T.InstancedMesh(new T.BoxGeometry(0.12, 1.1, 0.12), holz, pf.length), hilf = new T.Object3D();
    pf.forEach(([x, z], k) => { hilf.position.set(x, 0.55, z); hilf.updateMatrix(); im.setMatrixAt(k, hilf.matrix); });
    G.add(im);
    for (const y of [0.45, 0.85]) for (const [x, z, b, t] of [[B / 2, r, B - 2 * r, 0.06], [B / 2, Hh - r, B - 2 * r, 0.06], [r, Hh / 2, 0.06, Hh - 2 * r], [B - r, Hh / 2, 0.06, Hh - 2 * r]]) d3Teil(G, new T.BoxGeometry(b, 0.1, t), holz, x, y, z);
  }
  // 🧱 Wände (so hoch wie die Außenwand, mit Leuchtstreifen)
  D3.fische = [];
  if (KARTE.waende && KARTE.wandStil === 'burg') {   // 🏰 Steinmauern mit Zinnen
    const stein = d3Mat('#8a8274'), oben = d3Mat('#6e675b'), zinnen = [];
    for (const w of KARTE.waende) {
      const b = w.b * METER, t = w.h * METER, x = (w.x + w.b / 2) * METER, z = (w.y + w.h / 2) * METER;
      if (w.wasser) {   // 🪷 v78: Teich mit Seerosen
        d3Teil(G, new T.PlaneGeometry(b, t), new T.MeshLambertMaterial({ color: '#3a9ad9', transparent: true, opacity: 0.85 }), x, 0.06, z).rotation.x = -Math.PI / 2;
        if (w.seerosen) for (let k = 0; k < 5; k++) d3Teil(G, new T.CylinderGeometry(0.3, 0.3, 0.03, 10), d3Mat('#3f8a2f'), w.x * METER + 0.4 + fester(k, 1) * (b - 0.8), 0.08, w.y * METER + 0.4 + fester(1, k) * (t - 0.8));
        continue;
      }
      d3Teil(G, new T.BoxGeometry(b, 3.4, t), stein, x, 1.7, z);
      d3Teil(G, new T.BoxGeometry(b + 0.02, 0.08, t + 0.02), oben, x, 3.4, z);
      const lang = Math.max(b, t);
      for (let k = 0.3; k < lang - 0.2; k += 0.9) for (const seite of [-1, 1]) zinnen.push(b >= t ? [w.x * METER + k, 3.7, z + seite * (t / 2 - 0.15)] : [x + seite * (b / 2 - 0.15), 3.7, w.y * METER + k]);
    }
    const im = new T.InstancedMesh(new T.BoxGeometry(0.45, 0.6, 0.3), stein, zinnen.length), hilf = new T.Object3D();
    zinnen.forEach(([x, y, z], k) => { hilf.position.set(x, y, z); hilf.updateMatrix(); im.setMatrixAt(k, hilf.matrix); });
    G.add(im);
  } else if (KARTE.waende && KARTE.wandStil === 'hecke') {   // 🌿 v71: Hecken mit Blätter-Buckeln oben drauf
    const gruen = d3Mat('#2f6b25'), hell = d3Mat('#3f8a2f'), buckel = [];
    for (const w of KARTE.waende) {
      const b = w.b * METER, t = w.h * METER, x = (w.x + w.b / 2) * METER, z = (w.y + w.h / 2) * METER;
      d3Teil(G, new T.BoxGeometry(b, 2.5, t), gruen, x, 1.25, z);
      const lang = Math.max(b, t);
      for (let k = 0.25; k < lang - 0.1; k += 0.55) buckel.push(b >= t ? [w.x * METER + k, 2.5, z, fester(w.x, k)] : [x, 2.5, w.y * METER + k, fester(k, w.y)]);
    }
    const im = new T.InstancedMesh(new T.IcosahedronGeometry(0.42, 0), hell, buckel.length), hilf = new T.Object3D();
    buckel.forEach(([x, y, z, r], k) => { hilf.position.set(x, y + r * 0.15, z); hilf.scale.setScalar(0.8 + r * 0.5); hilf.rotation.set(r * 3, r * 5, 0); hilf.updateMatrix(); im.setMatrixAt(k, hilf.matrix); });
    G.add(im);
  } else if (KARTE.waende && KARTE.wandStil === 'schnee') {   // ❄️ v74: Schneewälle mit Eiszapfen + Häuser mit Schneedach und leuchtenden Fenstern
    const schnee = d3Mat('#e8f0f8'), eis = new T.MeshLambertMaterial({ color: '#bfe6ff', transparent: true, opacity: 0.85 }), zapfen = [], buckel = [];
    const licht = new T.MeshBasicMaterial({ color: '#ffd678' }), dachMat = d3Mat('#f7fbff'), holz = d3Mat('#4a2c1a');
    for (const w of KARTE.waende) {
      const b = w.b * METER, t = w.h * METER, x = (w.x + w.b / 2) * METER, z = (w.y + w.h / 2) * METER;
      if (w.haus) {
        const hg = new T.Group(); hg.position.set(x, 0, z); G.add(hg);
        d3Teil(hg, new T.BoxGeometry(b, 2.8, t), d3Mat(w.haus), 0, 1.4, 0);
        const quer = b >= t, dg = new T.Group(); hg.add(dg); if (quer) dg.rotation.y = Math.PI / 2;   // (Der First läuft immer an der langen Seite entlang)
        dach(dg, (quer ? t : b) + 0.4, (quer ? b : t) + 0.4, 1.6, 2.8, dachMat);
        d3Teil(hg, new T.BoxGeometry(0.45, 1.2, 0.45), d3Mat('#7a4a3a'), b * 0.25, 4.0, -t * 0.1);   // Schornstein
        for (const sz of [-1, 1]) for (const sx of [-0.3, 0.3]) d3Teil(hg, new T.BoxGeometry(0.55, 0.5, 0.04), licht, sx * b, 1.7, sz * (t / 2 + 0.02));   // Fenster (leuchten)
        d3Teil(hg, new T.BoxGeometry(0.7, 1.3, 0.05), holz, 0, 0.65, t / 2 + 0.03);   // Tür
      } else {
        d3Teil(G, new T.BoxGeometry(b, 2.1, t), schnee, x, 1.05, z);
        const lang = Math.max(b, t);
        for (let k = 0.2; k < lang - 0.1; k += 0.45) {
          buckel.push(b >= t ? [w.x * METER + k, 2.1, z] : [x, 2.1, w.y * METER + k]);
          if (fester(w.x + k, w.y) < 0.6) for (const sd of [-1, 1]) zapfen.push(b >= t ? [w.x * METER + k, 1.85, z + sd * (t / 2 + 0.03), fester(k, sd)] : [x + sd * (b / 2 + 0.03), 1.85, w.y * METER + k, fester(sd, k)]);
        }
      }
    }
    const hilf = new T.Object3D();
    const bm = new T.InstancedMesh(new T.SphereGeometry(0.35, 8, 6), schnee, buckel.length);
    buckel.forEach(([x, y, z], k) => { hilf.position.set(x, y, z); hilf.scale.set(1, 0.55, 1); hilf.rotation.set(0, 0, 0); hilf.updateMatrix(); bm.setMatrixAt(k, hilf.matrix); }); G.add(bm);
    const zm = new T.InstancedMesh(new T.ConeGeometry(0.05, 0.4, 5), eis, zapfen.length);
    zapfen.forEach(([x, y, z, r], k) => { hilf.position.set(x, y - r * 0.1, z); hilf.scale.set(1, 0.6 + r, 1); hilf.rotation.set(Math.PI, 0, 0); hilf.updateMatrix(); zm.setMatrixAt(k, hilf.matrix); }); G.add(zm);
  } else if (KARTE.waende && (KARTE.wandStil === 'insel' || KARTE.wandStil === 'vulkan')) {   // 🏝️ v75: Felswände mit Brocken, flaches Wasser, Holzbrücken (🌋 v77: Basalt, Lava, Steinbrücken)
    const vulkan = KARTE.wandStil === 'vulkan';
    const fels = d3Mat(vulkan ? '#2e2928' : '#7d7266'), hell = d3Mat(vulkan ? '#433d3b' : '#968b7f'), brocken = [];
    const wasser = vulkan ? new T.MeshBasicMaterial({ color: '#ff6b1f' }) : new T.MeshLambertMaterial({ color: '#3a9ad9', transparent: true, opacity: 0.8 }), holz = d3Mat(vulkan ? '#746c67' : '#9a6c3e'), pfosten = d3Mat(vulkan ? '#4a4440' : '#6b4626');
    if (vulkan) for (const w of KARTE.waende) if (!w.wasser) {   // glühende Risse vorne/hinten
      const b = w.b * METER, t = w.h * METER, x = (w.x + w.b / 2) * METER, z = (w.y + w.h / 2) * METER, glut = new T.MeshBasicMaterial({ color: '#ff7a1f' });
      if (b >= t) for (const sd of [-1, 1]) for (let k = 0.6; k < b - 0.3; k += 1.4) d3Teil(G, new T.BoxGeometry(0.06, 1.2 + fester(k, w.y), 0.02), glut, w.x * METER + k, 0.9, z + sd * (t / 2 + 0.01));
      else for (const sd of [-1, 1]) for (let k = 0.6; k < t - 0.3; k += 1.4) d3Teil(G, new T.BoxGeometry(0.02, 1.2 + fester(w.x, k), 0.06), glut, x + sd * (b / 2 + 0.01), 0.9, w.y * METER + k);
    }
    for (const w of KARTE.waende) {
      const b = w.b * METER, t = w.h * METER, x = (w.x + w.b / 2) * METER, z = (w.y + w.h / 2) * METER;
      if (w.wasser) { d3Teil(G, new T.PlaneGeometry(b, t), wasser, x, 0.06, z).rotation.x = -Math.PI / 2; continue; }
      d3Teil(G, new T.BoxGeometry(b, 2.2, t), fels, x, 1.1, z);
      const lang = Math.max(b, t);
      for (let k = 0.2; k < lang - 0.1; k += 0.5) brocken.push(b >= t ? [w.x * METER + k, 2.2, z, fester(w.x, k)] : [x, 2.2, w.y * METER + k, fester(k, w.y)]);
    }
    for (const br of wasserBruecken()) {
      const bx = (br.x + br.b / 2) * METER, bz = (br.y + br.h / 2) * METER, bb = br.b * METER, bh = br.h * METER, rand = 0.6;
      d3Teil(G, new T.BoxGeometry(br.quer ? bb : bb + rand, 0.12, br.quer ? bh + rand : bh), holz, bx, 0.12, bz);
      for (const sd of [-1, 1]) {
        d3Teil(G, new T.BoxGeometry(br.quer ? bb : 0.08, 0.08, br.quer ? 0.08 : bh), pfosten, bx + (br.quer ? 0 : sd * (bb + rand) / 2), 0.75, bz + (br.quer ? sd * (bh + rand) / 2 : 0));
        for (const k of [-0.5, 0, 0.5]) d3Teil(G, new T.BoxGeometry(0.1, 0.7, 0.1), pfosten, bx + (br.quer ? k * bb : sd * (bb + rand) / 2), 0.4, bz + (br.quer ? sd * (bh + rand) / 2 : k * bh));
      }
    }
    const im = new T.InstancedMesh(new T.DodecahedronGeometry(0.42, 0), hell, brocken.length), hilf = new T.Object3D();
    brocken.forEach(([x, y, z, r], k) => { hilf.position.set(x, y - 0.1 + r * 0.15, z); hilf.scale.set(0.8 + r * 0.6, 0.6 + r * 0.4, 0.8 + r * 0.5); hilf.rotation.set(r * 3, r * 7, r); hilf.updateMatrix(); im.setMatrixAt(k, hilf.matrix); });
    G.add(im);
  } else if (KARTE.waende && KARTE.wandStil === 'glas') {   // 🌊 Glasröhren mit Wasser und Fischen drin
    const glas = new T.MeshLambertMaterial({ color: '#3ba3ff', emissive: '#0a3050', transparent: true, opacity: 0.45, depthWrite: false });
    const metall = d3Mat('#3f5468'), leucht = new T.MeshBasicMaterial({ color: '#7dd8ff' });
    for (const w of KARTE.waende) {
      const b = w.b * METER, t = w.h * METER, x = (w.x + w.b / 2) * METER, z = (w.y + w.h / 2) * METER;
      d3Teil(G, new T.BoxGeometry(b, 2.9, t), glas, x, 1.75, z);
      d3Teil(G, new T.BoxGeometry(b + 0.04, 0.3, t + 0.04), metall, x, 0.15, z);   // Sockel
      d3Teil(G, new T.BoxGeometry(b + 0.04, 0.12, t + 0.04), metall, x, 3.2, z);   // Deckel
      d3Teil(G, new T.BoxGeometry(b + 0.06, 0.05, t + 0.06), leucht, x, 0.32, z);
      for (let k = 0; k < Math.max(1, Math.floor(Math.max(b, t) / 3.5)); k++) {   // 🐟 Fische im Glas
        const f = new T.Group(); G.add(f);
        const farbe = d3Mat(FISCH_FARBEN[D3.fische.length % 5]);
        d3Teil(f, new T.SphereGeometry(0.15, 8, 6), farbe, 0, 0, 0).scale.set(1.7, 1, 0.6);
        d3Teil(f, new T.ConeGeometry(0.12, 0.22, 4), farbe, -0.3, 0, 0).rotation.z = -Math.PI / 2;
        D3.fische.push({ f, x0: w.x * METER, z0: w.y * METER, b, t, u: Math.random(), tempo: (0.03 + Math.random() * 0.04) * (Math.random() < 0.5 ? -1 : 1), hoehe: 0.8 + Math.random() * 1.8 });
      }
    }
  } else if (KARTE.waende) {
    const wandMat = d3Mat('#4a5262'), deckel = d3Mat('#2b3242'), leucht = new T.MeshBasicMaterial({ color: '#7df9ff' });
    for (const w of KARTE.waende) {
      const b = w.b * METER, t = w.h * METER, x = (w.x + w.b / 2) * METER, z = (w.y + w.h / 2) * METER;
      d3Teil(G, new T.BoxGeometry(b, 3.2, t), wandMat, x, 1.6, z);
      d3Teil(G, new T.BoxGeometry(b + 0.02, 0.1, t + 0.02), deckel, x, 3.2, z);
      d3Teil(G, new T.BoxGeometry(b + 0.04, 0.07, t + 0.04), leucht, x, 1.6, z);
    }
  }
  // 🕳️ Schächte an der Wand: Gitter (Raumschiff) bzw. Geheimtür mit Eisengitter (Burg) an der Wand
  D3.gitter = [];   // (Pro Schacht eine Gruppe mit dem Gitter – die wird unsichtbar, wenn DU drin sitzt)
  KARTE.gruben.forEach((gr, gi) => {
    if (!gr.wand) return;
    const gg = new T.Group(); G.add(gg); D3.gitter[gi] = gg;
    const s = gr.wand === 'oben' ? -1 : 1, burg = KARTE.wandStil === 'burg';
    const [x, , z] = d3Pos(gr.x, gr.y + s * 28);
    const b = burg ? 1.1 : 1.6, h = burg ? 2.1 : 0.8, y = burg ? h / 2 : D3_AUGEN_SCHACHT;   // (Raumschiff: Gitter auf Brusthöhe – unter dem Leuchtstreifen bei 1,6 m; Burg: große Geheimtür)
    const gitter = d3Mat('#6b7484');
    if (!burg) for (const [bx, by, bb, bh] of [[0, h / 2 + 0.05, b + 0.2, 0.1], [0, -h / 2 - 0.05, b + 0.2, 0.1], [-b / 2 - 0.05, 0, 0.1, h], [b / 2 + 0.05, 0, 0.1, h]]) d3Teil(gg, new T.BoxGeometry(bb, bh, 0.04), d3Mat('#9aa4b5'), x + bx, y + by, z - s * 0.02);   // Rahmen (nur der Rand – sonst sieht man von innen nichts!)
    d3Teil(gg, new T.BoxGeometry(b, h, 0.02), new T.MeshLambertMaterial({ color: burg ? '#1a1410' : '#0b0e16', transparent: true, opacity: 0.55, depthWrite: false }), x, y, z - s * 0.04);   // (Halb durchsichtig: Von innen guckst du durchs Gitter raus!)
    for (let k = -2; k <= 2; k++) d3Teil(gg, burg ? new T.BoxGeometry(0.06, h, 0.06) : new T.BoxGeometry(b, 0.05, 0.06), gitter, burg ? x + k * 0.2 : x, burg ? y : y + k * 0.15, z - s * 0.06);
    if (burg) d3Teil(gg, new T.BoxGeometry(b, 0.07, 0.07), gitter, x, h * 0.6, z - s * 0.07);   // Querstange
    // 🧗 Der Schacht-Tunnel in der Wand (da sitzt du drin – seine Decke verdeckt Wand-Deckel & Leuchtstreifen)
    const tief = 0.7, tz = z + s * tief / 2, innen = new T.MeshLambertMaterial({ color: burg ? '#3a332c' : '#2b3242', side: T.DoubleSide });
    const oben = d3Teil(G, new T.PlaneGeometry(b, tief), innen, x, y + h / 2, tz); oben.rotation.x = Math.PI / 2;
    const unten = d3Teil(G, new T.PlaneGeometry(b, tief), innen, x, y - h / 2 + 0.005, tz); unten.rotation.x = Math.PI / 2;
    for (const sx of [-1, 1]) { const w = d3Teil(G, new T.PlaneGeometry(tief, h), innen, x + sx * b / 2, y, tz); w.rotation.y = Math.PI / 2; }
    d3Teil(G, new T.PlaneGeometry(b, h), innen, x, y, z + s * tief);   // Rückwand
  });
  // Bäume
  for (const d of deko) {
    const [x, , z] = d3Pos(d.x, d.y);
    if (d.req) { d3Requisit(G, d, x, z); continue; }   // 🌾 v71
    if (d.art === 'tannen') {
      const t = new T.Group(); t.position.set(x, 0, z); t.scale.setScalar(d.g); G.add(t);
      d3Teil(t, new T.CylinderGeometry(0.12, 0.16, 0.8), d3Mat('#5a3d22'), 0, 0.4, 0);
      [[1.1, 1.6, 1.4], [0.85, 1.3, 2.2], [0.55, 1.0, 2.9]].forEach(([r, h, y]) => d3Teil(t, new T.ConeGeometry(r, h, 9), d3Mat('#1f5d3a'), 0, y, 0));
      if (KARTE.schnee) d3Teil(t, new T.ConeGeometry(0.3, 0.4, 9), d3Mat('#ffffff'), 0, 3.35, 0);
    } else if (d.art === 'palmen') {
      const t = new T.Group(); t.position.set(x, 0, z); t.scale.setScalar(d.g); G.add(t);
      const st = d3Teil(t, new T.CylinderGeometry(0.1, 0.16, 3.2, 7), d3Mat('#8a6a43'), 0.15, 1.6, 0); st.rotation.z = -0.1;
      for (let k = 0; k < 6; k++) { const bl = d3Teil(t, new T.ConeGeometry(0.35, 1.8, 4), d3Mat('#2f9e44'), 0.32, 3.15, 0); bl.rotation.set(0, k * Math.PI / 3, 1.9); bl.scale.set(1, 1, 0.25); bl.position.x = 0.32 + Math.cos(k * Math.PI / 3) * 0.6; bl.position.z = Math.sin(k * Math.PI / 3) * 0.6; }
    } else if (d.art === 'seetang') {   // 🌊
      for (let k = -1; k <= 1; k++) { const h = (1.3 + Math.random() * 0.6) * d.g; const bl = d3Teil(G, new T.BoxGeometry(0.08, h, 0.18), d3Mat('#2e8b57'), x + k * 0.22, h / 2, z); bl.rotation.z = k * 0.15; }
    } else if (d.art === 'koralle') {   // 🌊
      for (let k = 0; k < 5; k++) { const h = (0.5 + Math.random() * 0.5) * d.g, w = k * 1.3; const ast = d3Teil(G, new T.CylinderGeometry(0.05, 0.08, h, 6), d3Mat(d.f), x + Math.cos(w) * 0.15, h / 2, z + Math.sin(w) * 0.15); ast.rotation.set(Math.sin(w) * 0.4, 0, Math.cos(w) * 0.4); d3Teil(G, new T.SphereGeometry(0.09, 6, 5), d3Mat(d.f), x + Math.cos(w) * (0.15 + h * 0.38), h * 0.95, z + Math.sin(w) * (0.15 + h * 0.38)); }
    } else if (d.art === 'fass') {   // 🏰
      d3Teil(G, new T.CylinderGeometry(0.4 * d.g, 0.4 * d.g, 1.0 * d.g, 12), d3Mat('#8a5a2b'), x, 0.5 * d.g, z);
      for (const yy of [0.2, 0.8]) d3Teil(G, new T.CylinderGeometry(0.42 * d.g, 0.42 * d.g, 0.08, 12), d3Mat('#3a3a40'), x, yy * d.g, z);
    } else if (d.art === 'lavastein') {   // 🌋 Schwarzer Stein mit glühenden Rissen
      const st = d3Teil(G, new T.DodecahedronGeometry(0.5 * d.g, 0), d3Mat('#3b2f2c'), x, 0.3 * d.g, z); st.scale.y = 0.75;
      const gl = d3Teil(G, new T.DodecahedronGeometry(0.51 * d.g, 0), new T.MeshBasicMaterial({ color: '#ff6a1f', wireframe: true }), x, 0.3 * d.g, z); gl.scale.y = 0.75;
    } else if (d.art === 'spalte') {   // 🌋 Lava-Spalte im Boden
      const r = d3Teil(G, new T.PlaneGeometry(d.l * METER + 0.3, 0.55), d3Mat('#2b1a18'), x, 0.012, z); r.rotation.set(-Math.PI / 2, 0, -d.w);
      const l = d3Teil(G, new T.PlaneGeometry(d.l * METER, 0.28), new T.MeshBasicMaterial({ color: '#ff6a1f' }), x, 0.018, z); l.rotation.set(-Math.PI / 2, 0, -d.w);
    } else if (d.art === 'kiste') {   // 🚀 Frachtkisten
      const b = 1.1 * d.g, k = d3Teil(G, new T.BoxGeometry(b, b, b), d3Mat(d.f), x, b / 2, z - b / 2);
      k.rotation.y = (d.x * 7) % 1;
      d3Teil(k, new T.BoxGeometry(b * 1.02, 0.1, b * 1.02), d3Mat('#2b3242'), 0, b / 2 - 0.1, 0);
    }
  }
  // Die Orte (mit Namensschild und „!“, wenn du dort eine Aufgabe hast)
  ORTE.forEach((o, i) => {
    const og = d3Ort(o); G.add(og);
    const [x, , z] = d3Pos(o.x, o.y);
    const ausrufe = d3Schild('❗', '#ffd166', 1.4, 80); ausrufe.position.set(x, 2.3, z); G.add(ausrufe);
    D3.orte[i] = { ausrufe };
  });
  // Glocke
  const [gx, , gz] = d3Pos(GLOCKE.x, GLOCKE.y), holz = d3Mat('#6e4b2a');
  d3Teil(G, new T.BoxGeometry(0.2, 2.4, 0.2), holz, gx, 1.2, gz);
  d3Teil(G, new T.BoxGeometry(1.6, 0.18, 0.2), holz, gx, 2.4, gz);
  D3.glockeMat = d3Mat('#f1c40f', { emissive: '#3a2a00' });
  const glocke = d3Teil(G, new T.CylinderGeometry(0.12, 0.38, 0.6, 16, 1, true), D3.glockeMat, gx, 1.95, gz); glocke.material.side = T.DoubleSide;
  d3Teil(G, new T.SphereGeometry(0.13, 10, 8), D3.glockeMat, gx, 2.25, gz);
  const gs = d3Schild('🔔 Glocke', '#ffffff', 2.2); gs.position.set(gx, 3.0, gz); G.add(gs);
  // Laterne
  const L = KARTE.laterne, [lx, , lz] = d3Pos(L.x, L.y);
  d3Teil(G, new T.CylinderGeometry(0.07, 0.09, 2.2, 8), d3Mat('#333'), lx, 1.1, lz);
  D3.laterneMat = new T.MeshBasicMaterial({ color: '#ffe680' });
  d3Teil(G, new T.BoxGeometry(0.4, 0.5, 0.4), D3.laterneMat, lx, 2.45, lz);
  D3.laterneLicht = new T.PointLight('#ffe08a', 6, 10, 1); D3.laterneLicht.position.set(lx, 2.4, lz); G.add(D3.laterneLicht);
  const ls = d3Schild('🏮 Laterne', '#ffffff', 2.2); ls.position.set(lx, 3.2, lz); G.add(ls);
  // Gatter (geht auf bei Sabotage!) – im Raumschiff: die Luftschleuse mit zwei Schiebetüren
  const Tt = KARTE.gatter, [tx, , tz] = d3Pos(Tt.x, Tt.y), gh = d3Mat('#6e4b2a'), gl = d3Mat('#a0703c');
  D3.schleuse = null;
  if (station()) {
    const rahmen = d3Mat('#2b3242');
    for (const s of [-1, 1]) d3Teil(G, new T.BoxGeometry(0.4, 3.0, 0.5), rahmen, tx + s * 2.1, 1.5, tz);
    d3Teil(G, new T.BoxGeometry(4.6, 0.4, 0.5), rahmen, tx, 3.0, tz);
    const all = d3Teil(G, new T.PlaneGeometry(3.8, 2.8), new T.MeshBasicMaterial({ color: KARTE.tiefsee ? '#0a4a7a' : '#05060f' }), tx, 1.4, tz - 0.05);   // Dahinter: das All! (🌊 bzw. das Meer)
    all.rotation.y = 0;
    const tuer = d3Mat('#9aa4b5'), streifen = d3Mat('#f1c40f');
    const links = new T.Group(), rechts = new T.Group(); links.position.set(tx - 0.95, 0, tz); rechts.position.set(tx + 0.95, 0, tz); G.add(links, rechts);
    for (const [g2, s] of [[links, 1], [rechts, -1]]) { d3Teil(g2, new T.BoxGeometry(1.9, 2.8, 0.15), tuer, 0, 1.4, 0); d3Teil(g2, new T.BoxGeometry(1.9, 0.18, 0.17), streifen, 0, 1.0, 0).rotation.z = s * 0.4; }
    D3.lampeSchleuse = new T.MeshBasicMaterial({ color: '#4ade80' });
    d3Teil(G, new T.SphereGeometry(0.2, 10, 8), D3.lampeSchleuse, tx, 3.35, tz);
    D3.schleuse = { links, rechts, x: tx };
    D3.tor = new T.Group();   // (nur damit der Rest vom Code nicht meckert)
  } else {
  for (const dx of [-2.75, -1.1, 1.1, 2.75]) d3Teil(G, new T.BoxGeometry(0.2, 1.7, 0.2), gh, tx + dx, 0.85, tz);
  for (const s of [-1, 1]) for (const y of [0.55, 1.2]) d3Teil(G, new T.BoxGeometry(1.6, 0.12, 0.1), gh, tx + s * 1.92, y, tz);
  const tor = new T.Group(); tor.position.set(tx - 1.0, 0, tz); G.add(tor); D3.tor = tor;
  for (const y of [0.55, 1.25]) d3Teil(tor, new T.BoxGeometry(2.0, 0.14, 0.1), gl, 1.0, y, 0);
  const schraeg = d3Teil(tor, new T.BoxGeometry(2.2, 0.12, 0.08), gl, 1.0, 0.9, 0); schraeg.rotation.z = 0.33;
  }
  D3.torSchild = d3Schild('🚪 Gatter', '#ffffff', 2.4); D3.torSchild.position.set(tx, station() ? 3.9 : 2.4, tz); G.add(D3.torSchild);
  // Gruben: ein paar Steine drumherum (im Raumschiff nicht – da sind es Schächte)
  if (!station()) for (const gr of KARTE.gruben) { const [x, , z] = d3Pos(gr.x, gr.y); for (const [dx, dz, r] of [[-1.0, 0.2, 0.18], [0.95, -0.15, 0.15], [0.3, 0.6, 0.12]]) d3Teil(G, new T.DodecahedronGeometry(r, 0), d3Mat('#8a8a8a'), x + dx, r * 0.5, z + dz); }
  if (KARTE.rand === 'lava') for (const gr of KARTE.gruben) {   // 🕳️ Höhlen: ein Felsbrocken hinter dem Loch
    const [x, , z] = d3Pos(gr.x, gr.y);
    const fels = d3Teil(G, new T.DodecahedronGeometry(1.0, 0), d3Mat('#4e403b'), x, 0.35, z - 1.1); fels.scale.set(1.3, 0.8, 0.6);
    d3Teil(G, new T.SphereGeometry(0.25, 6, 4), d3Mat('#6fa84a'), x - 0.5, 0.95, z - 1.1).scale.y = 0.4;   // Moos
  }
  // Schneeflocken (im Winterdorf)
  D3.schnee = null;
  if (KARTE.rand === 'lava') {   // 🌋 Glühende Funken steigen auf
    const p = []; for (let k = 0; k < 500; k++) p.push((Math.random() - 0.5) * 30, Math.random() * 10, (Math.random() - 0.5) * 30);
    const sg2 = new T.BufferGeometry(); sg2.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    D3.schnee = new T.Points(sg2, new T.PointsMaterial({ color: '#ff9a3a', size: 0.05 })); D3.schnee.funken = true; G.add(D3.schnee);
  }
  if (KARTE.tiefsee) {   // 🫧 Kleine Luftblasen steigen auf
    const p = []; for (let k = 0; k < 400; k++) p.push((Math.random() - 0.5) * 30, Math.random() * 10, (Math.random() - 0.5) * 30);
    const sg2 = new T.BufferGeometry(); sg2.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    D3.schnee = new T.Points(sg2, new T.PointsMaterial({ color: '#cfefff', size: 0.06, transparent: true, opacity: 0.7 })); D3.schnee.funken = true; G.add(D3.schnee);
  }
  if (KARTE.schnee) {
    const p = []; for (let k = 0; k < 900; k++) p.push((Math.random() - 0.5) * 30, Math.random() * 10, (Math.random() - 0.5) * 30);
    const sg2 = new T.BufferGeometry(); sg2.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    D3.schnee = new T.Points(sg2, new T.PointsMaterial({ color: '#ffffff', size: 0.06 })); G.add(D3.schnee);
  }
}

// ----- Die Orte in 3D (das Gebäude steht ein Stück HINTER dem Aufgaben-Platz) -----
function d3Requisit(G, d, x, z) {   // 🌾 v71: Heuballen, Kürbisse, Hühner … in 3D
  const T = D3.T, t = new T.Group(); t.position.set(x, 0, z); t.scale.setScalar(d.g || 1); t.rotation.y = fester(d.x, d.y) * 6; G.add(t);
  switch (d.art) {
    case 'heuballen': { const b = d3Teil(t, new T.CylinderGeometry(0.55, 0.55, 1.1, 14), d3Mat('#e0b84a'), 0, 0.55, 0); b.rotation.z = Math.PI / 2; break; }
    case 'heuhaufen': d3Teil(t, new T.SphereGeometry(0.8, 10, 7, 0, Math.PI * 2, 0, Math.PI / 2), d3Mat('#d9b24a'), 0, 0, 0).scale.y = 0.9; break;
    case 'kuerbis': d3Teil(t, new T.SphereGeometry(0.32, 10, 8), d3Mat('#f08a24'), 0, 0.26, 0).scale.y = 0.8; d3Teil(t, new T.CylinderGeometry(0.04, 0.05, 0.15, 5), d3Mat('#4a7a22'), 0, 0.58, 0); break;
    case 'milchkanne': d3Teil(t, new T.CylinderGeometry(0.2, 0.22, 0.65, 10), d3Mat('#a8b2bd'), 0, 0.33, 0); d3Teil(t, new T.CylinderGeometry(0.13, 0.13, 0.15, 10), d3Mat('#6f7a86'), 0, 0.72, 0); break;
    case 'schubkarre': d3Teil(t, new T.BoxGeometry(0.9, 0.35, 0.6), d3Mat('#2e7dd1'), 0, 0.45, 0); { const r = d3Teil(t, new T.CylinderGeometry(0.18, 0.18, 0.1, 10), d3Mat('#222222'), 0.55, 0.18, 0); r.rotation.x = Math.PI / 2; } d3Teil(t, new T.BoxGeometry(0.85, 0.06, 0.55), d3Mat('#7a5230'), 0, 0.6, 0); break;
    case 'obstbaum':
      d3Teil(t, new T.CylinderGeometry(0.14, 0.2, 1.6, 7), d3Mat('#6b4626'), 0, 0.8, 0);
      d3Teil(t, new T.SphereGeometry(1.0, 12, 9), d3Mat('#2f7d2a'), 0, 2.1, 0);
      for (let k = 0; k < 6; k++) { const w = k * 1.05; d3Teil(t, new T.SphereGeometry(0.09, 6, 5), d3Mat('#e8322a'), Math.cos(w) * 0.85, 1.9 + Math.sin(k * 2.3) * 0.35, Math.sin(w) * 0.85); }
      break;
    case 'ruestung':
      d3Teil(t, new T.BoxGeometry(0.6, 0.15, 0.6), d3Mat('#5e574d'), 0, 0.07, 0);
      for (const sx of [-0.12, 0.12]) d3Teil(t, new T.BoxGeometry(0.16, 0.8, 0.18), d3Mat('#b8c0cc'), sx, 0.55, 0);
      d3Teil(t, new T.BoxGeometry(0.55, 0.7, 0.32), d3Mat('#d0d6de'), 0, 1.3, 0);
      d3Teil(t, new T.SphereGeometry(0.2, 10, 8), d3Mat('#d0d6de'), 0, 1.85, 0);
      d3Teil(t, new T.BoxGeometry(0.06, 0.5, 0.4), d3Mat('#2e5fa8'), 0.36, 1.25, 0.05);
      break;
    case 'kerzenleuchter':
      d3Teil(t, new T.CylinderGeometry(0.03, 0.12, 1.3, 8), d3Mat('#c9a227'), 0, 0.65, 0);
      for (const sx of [-0.25, 0, 0.25]) { d3Teil(t, new T.CylinderGeometry(0.04, 0.04, 0.25, 6), d3Mat('#f5f0e0'), sx, 1.42, 0); d3Teil(t, new T.SphereGeometry(0.05, 5, 4), new T.MeshBasicMaterial({ color: '#ffb030' }), sx, 1.6, 0); }
      break;
    case 'banner':
      d3Teil(t, new T.CylinderGeometry(0.04, 0.04, 2.4), d3Mat('#5d3a1e'), 0, 1.2, 0);
      d3Teil(t, new T.PlaneGeometry(0.8, 0.9), new T.MeshLambertMaterial({ color: '#9c2a35', side: T.DoubleSide }), 0.42, 1.9, 0);
      break;
    case 'taucherhelm':
      d3Teil(t, new T.SphereGeometry(0.4, 12, 9), d3Mat('#b5833a'), 0, 0.45, 0);
      d3Teil(t, new T.CircleGeometry(0.2, 12), new T.MeshBasicMaterial({ color: '#1a3a5a' }), 0, 0.48, 0.4);
      d3Teil(t, new T.CylinderGeometry(0.45, 0.45, 0.12, 12), d3Mat('#8a6228'), 0, 0.06, 0);
      break;
    case 'qualle':
      d3Teil(t, new T.SphereGeometry(0.35, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshBasicMaterial({ color: '#ff9edc', transparent: true, opacity: 0.6 }), 0, 1.6, 0);
      for (let k = 0; k < 5; k++) d3Teil(t, new T.CylinderGeometry(0.015, 0.015, 0.7), new T.MeshBasicMaterial({ color: '#ffc0ea', transparent: true, opacity: 0.6 }), Math.cos(k * 1.26) * 0.2, 1.25, Math.sin(k * 1.26) * 0.2);
      break;
    case 'anker':
      d3Teil(t, new T.BoxGeometry(0.1, 1.4, 0.1), d3Mat('#4a5262'), 0, 0.7, 0).rotation.z = -0.3;
      d3Teil(t, new T.TorusGeometry(0.4, 0.05, 6, 16, Math.PI), d3Mat('#4a5262'), -0.1, 0.4, 0).rotation.z = Math.PI;
      break;
    case 'tiki':
      d3Teil(t, new T.BoxGeometry(0.6, 1.7, 0.5), d3Mat('#6b4626'), 0, 0.85, 0);
      for (const sx of [-0.14, 0.14]) d3Teil(t, new T.BoxGeometry(0.16, 0.12, 0.05), d3Mat('#2a1a0e'), sx, 1.35, 0.26);
      d3Teil(t, new T.BoxGeometry(0.36, 0.14, 0.05), d3Mat('#2a1a0e'), 0, 1.05, 0.26);
      break;
    case 'fackel':
      d3Teil(t, new T.CylinderGeometry(0.05, 0.06, 1.5), d3Mat('#5d3a1e'), 0, 0.75, 0);
      d3Teil(t, new T.ConeGeometry(0.15, 0.4, 7), new T.MeshBasicMaterial({ color: '#ff8a1f' }), 0, 1.7, 0);
      break;
    case 'papagei':
      d3Teil(t, new T.CylinderGeometry(0.03, 0.03, 1.4), d3Mat('#6b4626'), 0, 0.7, 0);
      d3Teil(t, new T.SphereGeometry(0.16, 8, 6), d3Mat('#e8322a'), 0, 1.6, 0).scale.set(0.8, 1.3, 0.8);
      d3Teil(t, new T.SphereGeometry(0.12, 8, 6), d3Mat('#e8322a'), 0, 1.9, 0.04);
      d3Teil(t, new T.BoxGeometry(0.05, 0.3, 0.2), d3Mat('#ffd23f'), 0.13, 1.6, 0);
      d3Teil(t, new T.BoxGeometry(0.08, 0.4, 0.05), d3Mat('#2e86c1'), 0, 1.3, -0.1);
      break;
    case 'konsole':
      d3Teil(t, new T.BoxGeometry(1.2, 0.8, 0.6), d3Mat('#2b3242'), 0, 0.4, 0);
      d3Teil(t, new T.BoxGeometry(1.0, 0.5, 0.05), new T.MeshBasicMaterial({ color: '#1f6f4a' }), 0, 1.05, -0.15).rotation.x = -0.4;
      for (let k = 0; k < 5; k++) d3Teil(t, new T.BoxGeometry(0.1, 0.04, 0.1), new T.MeshBasicMaterial({ color: ['#ff4d4d', '#ffd166', '#4dabf7'][k % 3] }), -0.4 + k * 0.2, 0.82, 0.15);
      break;
    case 'putzroboter':
      d3Teil(t, new T.CylinderGeometry(0.35, 0.35, 0.15, 16), d3Mat('#c9d2de'), 0, 0.1, 0);
      d3Teil(t, new T.SphereGeometry(0.07, 6, 5), new T.MeshBasicMaterial({ color: '#4ade80' }), 0, 0.2, 0.2);
      break;
    case 'raumanzug':
      d3Teil(t, new T.BoxGeometry(0.6, 0.7, 0.35), d3Mat('#e8e8e8'), 0, 1.15, 0);
      for (const sx of [-0.15, 0.15]) d3Teil(t, new T.BoxGeometry(0.22, 0.75, 0.25), d3Mat('#e8e8e8'), sx, 0.4, 0);
      for (const sx of [-0.4, 0.4]) d3Teil(t, new T.BoxGeometry(0.18, 0.6, 0.2), d3Mat('#e8e8e8'), sx, 1.15, 0);
      d3Teil(t, new T.SphereGeometry(0.28, 12, 9), d3Mat('#e8e8e8'), 0, 1.75, 0);
      d3Teil(t, new T.SphereGeometry(0.2, 10, 8), new T.MeshBasicMaterial({ color: '#2a4a7a' }), 0, 1.75, 0.12);
      d3Teil(t, new T.BoxGeometry(0.62, 0.08, 0.37), d3Mat('#f08a24'), 0, 1.3, 0);
      break;
    case 'gasflaschen':
      for (const [gx, gf] of [[-0.3, '#2e86c1'], [0, '#27ae60'], [0.3, '#c0392b']]) d3Teil(t, new T.CylinderGeometry(0.13, 0.13, 1.2, 10), d3Mat(gf), gx, 0.6, 0);
      break;
    case 'sonnenschirm':
      d3Teil(t, new T.CylinderGeometry(0.03, 0.03, 2.2), d3Mat('#dddddd'), 0, 1.1, 0);
      d3Teil(t, new T.ConeGeometry(1.1, 0.5, 8), d3Mat('#ff6b6b'), 0, 2.2, 0);
      d3Teil(t, new T.BoxGeometry(0.7, 0.02, 1.4), d3Mat('#4dabf7'), 0.9, 0.02, 0);
      break;
    case 'sandburg':
      d3Teil(t, new T.BoxGeometry(1.0, 0.35, 0.6), d3Mat('#d9b874'), 0, 0.17, 0);
      for (const [sx, h] of [[-0.4, 0.7], [0, 0.9], [0.4, 0.7]]) d3Teil(t, new T.CylinderGeometry(0.14, 0.16, h, 8), d3Mat('#e3c58a'), sx, h / 2, 0);
      break;
    case 'krabbe':
      d3Teil(t, new T.SphereGeometry(0.2, 8, 6), d3Mat('#e74c3c'), 0, 0.12, 0).scale.set(1.3, 0.6, 1);
      for (const sx of [-0.3, 0.3]) d3Teil(t, new T.SphereGeometry(0.09, 6, 5), d3Mat('#e74c3c'), sx, 0.15, 0.18);
      break;
    case 'schatzkiste':
      d3Teil(t, new T.BoxGeometry(0.9, 0.5, 0.6), d3Mat('#7a4a26'), 0, 0.25, 0);
      d3Teil(t, new T.BoxGeometry(0.85, 0.12, 0.55), new T.MeshBasicMaterial({ color: '#ffd23f' }), 0, 0.53, 0);
      d3Teil(t, new T.BoxGeometry(0.9, 0.06, 0.6), d3Mat('#8a5a2e'), 0, 0.75, -0.25).rotation.x = -1.1;
      break;
    case 'kokosnuesse':
      for (const [kx, kz, ky] of [[-0.15, 0, 0.13], [0.15, 0.05, 0.13], [0, 0.02, 0.33]]) d3Teil(t, new T.SphereGeometry(0.15, 8, 6), d3Mat('#6b4626'), kx, ky, kz);
      break;
    case 'schneemann':
      for (const [y, r] of [[0.4, 0.42], [1.0, 0.3], [1.45, 0.22]]) d3Teil(t, new T.SphereGeometry(r, 12, 9), d3Mat('#ffffff'), 0, y, 0);
      d3Teil(t, new T.ConeGeometry(0.05, 0.3, 6), d3Mat('#f08a24'), 0, 1.45, 0.3).rotation.x = Math.PI / 2;
      d3Teil(t, new T.CylinderGeometry(0.17, 0.17, 0.25, 10), d3Mat('#222222'), 0, 1.72, 0); d3Teil(t, new T.CylinderGeometry(0.26, 0.26, 0.04, 10), d3Mat('#222222'), 0, 1.6, 0);
      d3Teil(t, new T.TorusGeometry(0.24, 0.06, 6, 12), d3Mat('#d63a3a'), 0, 1.22, 0).rotation.x = Math.PI / 2;
      break;
    case 'schlitten':
      d3Teil(t, new T.BoxGeometry(0.5, 0.08, 1.1), d3Mat('#b5442e'), 0, 0.3, 0);
      for (const sx of [-0.22, 0.22]) { d3Teil(t, new T.BoxGeometry(0.04, 0.04, 1.3), d3Mat('#8a8f99'), sx, 0.04, 0); d3Teil(t, new T.BoxGeometry(0.06, 0.25, 0.06), d3Mat('#8a2f1f'), sx, 0.16, 0.3); d3Teil(t, new T.BoxGeometry(0.06, 0.25, 0.06), d3Mat('#8a2f1f'), sx, 0.16, -0.3); }
      break;
    case 'holzstapel':
      for (let r = 0; r < 3; r++) for (let k = 0; k < 4 - (r % 2); k++) d3Teil(t, new T.CylinderGeometry(0.13, 0.13, 1.0, 8), d3Mat('#a8743e'), -0.4 + k * 0.27 + (r % 2) * 0.13, 0.13 + r * 0.24, 0).rotation.x = Math.PI / 2;
      d3Teil(t, new T.BoxGeometry(1.15, 0.08, 1.05), d3Mat('#ffffff'), 0, 0.82, 0);
      break;
    case 'lampe':
      d3Teil(t, new T.CylinderGeometry(0.05, 0.07, 2.4, 6), d3Mat('#2b2f3a'), 0, 1.2, 0);
      d3Teil(t, new T.BoxGeometry(0.3, 0.4, 0.3), new T.MeshBasicMaterial({ color: '#ffe08c' }), 0, 2.55, 0);
      d3Teil(t, new T.ConeGeometry(0.25, 0.2, 4), d3Mat('#ffffff'), 0, 2.85, 0);
      break;
    case 'weihnachtsbaum':
      d3Teil(t, new T.CylinderGeometry(0.12, 0.16, 0.6), d3Mat('#5d3a1e'), 0, 0.3, 0);
      [[1.1, 1.5, 1.1], [0.85, 1.3, 1.9], [0.55, 1.0, 2.6]].forEach(([r, h, y]) => d3Teil(t, new T.ConeGeometry(r, h, 9), d3Mat('#1f5d3a'), 0, y, 0));
      for (let k = 0; k < 14; k++) { const w = k * 2.4, hh = 0.9 + (k % 5) * 0.4, rr = 1.0 - (hh - 0.9) * 0.4; d3Teil(t, new T.SphereGeometry(0.07, 6, 5), new T.MeshBasicMaterial({ color: ['#ff4d4d', '#ffd166', '#4dabf7', '#ff9ecf'][k % 4] }), Math.cos(w) * rr, hh, Math.sin(w) * rr); }
      d3Teil(t, new T.OctahedronGeometry(0.2), new T.MeshBasicMaterial({ color: '#ffd23f' }), 0, 3.25, 0);
      break;
    case 'huhn':
      d3Teil(t, new T.SphereGeometry(0.18, 8, 6), d3Mat('#f4f1ea'), 0, 0.22, 0).scale.set(1, 0.85, 1.25);
      d3Teil(t, new T.SphereGeometry(0.1, 8, 6), d3Mat('#f4f1ea'), 0, 0.42, 0.18);
      d3Teil(t, new T.BoxGeometry(0.03, 0.07, 0.1), d3Mat('#e32b2b'), 0, 0.54, 0.18);
      d3Teil(t, new T.ConeGeometry(0.03, 0.08, 4), d3Mat('#f2a516'), 0, 0.42, 0.3).rotation.x = Math.PI / 2;
      break;
  }
}
function d3Ort(o) {
  const T = D3.T, g = new T.Group(), f = o.farben || [];
  const [x, , z] = d3Pos(o.x, o.y);
  g.position.set(x, 0, z - 2.3);   // (Gebäude nach Norden versetzt – vorne ist der Platz für die Aufgabe)
  let hoehe = 3.5;
  switch (o.bild) {
    case 'stall': {
      d3Teil(g, new T.BoxGeometry(4, 2.5, 3), d3Mat(f[0] || '#c0392b'), 0, 1.25, 0);
      dach(g, 4.6, 3.2, 1.5, 2.5, d3Mat(f[1] || '#7b241c'));
      d3Teil(g, new T.BoxGeometry(1.1, 1.4, 0.06), d3Mat('#ffffff'), 0, 0.7, 1.51); d3Teil(g, new T.BoxGeometry(0.9, 1.25, 0.08), d3Mat('#5d2e0c'), 0, 0.63, 1.53);
      d3Teil(g, new T.BoxGeometry(1.1, 0.7, 0.7), d3Mat('#f4d03f'), 1.7, 0.35, 2.4);   // Heuballen
      hoehe = 4.3; break;
    }
    case 'scheune': {
      d3Teil(g, new T.BoxGeometry(5, 3, 3.6), d3Mat(f[0] || '#9c5a2c'), 0, 1.5, 0);
      dach(g, 5.6, 3.8, 1.8, 3, d3Mat(f[1] || '#5d3a1a'));
      d3Teil(g, new T.BoxGeometry(1.8, 2, 0.08), d3Mat('#5d3a1a'), 0, 1, 1.82);
      for (const s of [-1, 1]) { const x2 = d3Teil(g, new T.BoxGeometry(2.4, 0.12, 0.05), d3Mat('#ffffff'), 0, 1, 1.87); x2.rotation.z = s * 0.84; }
      hoehe = 5.2; break;
    }
    case 'muehle': {
      d3Teil(g, new T.CylinderGeometry(1.0, 1.4, 4.6, 12), d3Mat(f[0] || '#d9c7a3'), 0, 2.3, 0);
      d3Teil(g, new T.ConeGeometry(1.3, 1.4, 12), d3Mat(f[1] || '#7b3f22'), 0, 5.3, 0);
      d3Teil(g, new T.BoxGeometry(0.8, 1.2, 0.08), d3Mat('#5d2e0c'), 0, 0.6, 1.36);
      const fluegel = new T.Group(); fluegel.position.set(0, 4.2, 1.15); g.add(fluegel);
      for (let k = 0; k < 4; k++) { const fl = d3Teil(fluegel, new T.BoxGeometry(0.35, 2.4, 0.05), d3Mat('#f4ecd8'), 0, 1.2, 0); const arm = new T.Group(); arm.rotation.z = k * Math.PI / 2; arm.add(fl); fluegel.add(arm); }
      D3.drehen.push({ obj: fluegel, achse: 'z', tempo: 0.8 });
      hoehe = 6.4; break;
    }
    case 'teich': {
      const wasser = d3Teil(g, new T.CircleGeometry(2.2, 32), new T.MeshLambertMaterial({ color: f[0] || '#3a9ad9', emissive: '#0a2a44' }), 0, 0.02, 0.9); wasser.rotation.x = -Math.PI / 2;
      for (let k = 0; k < 4; k++) { const b = d3Teil(g, new T.CircleGeometry(0.25, 10), d3Mat(f[1] ? f[1] : '#3f9a4a'), Math.cos(k * 1.7) * 1.2, 0.035, 0.9 + Math.sin(k * 1.7) * 1.0); b.rotation.x = -Math.PI / 2; }
      for (let k = 0; k < 8; k++) d3Teil(g, new T.CylinderGeometry(0.03, 0.03, 0.9, 5), d3Mat('#5a7d2a'), -2.0 + k * 0.12, 0.45, -0.3);   // Schilf
      hoehe = 2; break;
    }
    case 'huehnerhaus': {   // 🐔 v71
      for (const sx of [-1.6, 1.6]) for (const sz of [-1, 1]) d3Teil(g, new T.CylinderGeometry(0.1, 0.1, 1.2, 6), d3Mat('#6b4626'), sx, 0.6, sz);
      d3Teil(g, new T.BoxGeometry(3.8, 1.9, 2.6), d3Mat(f[0] || '#e8c07a'), 0, 2.15, 0);
      dach(g, 4.3, 3, 1.1, 3.1, d3Mat(f[1] || '#b5442e'));
      d3Teil(g, new T.BoxGeometry(0.8, 1.0, 0.06), d3Mat('#3a2412'), -0.7, 1.75, 1.32);
      d3Teil(g, new T.BoxGeometry(0.8, 0.55, 0.06), d3Mat('#ffe28a'), 0.8, 2.4, 1.32);
      const leiter = d3Teil(g, new T.BoxGeometry(0.5, 0.06, 2.0), d3Mat('#8a5a2b'), -0.7, 0.6, 2.1); leiter.rotation.x = -0.6;
      for (let k = 0; k < 5; k++) d3Teil(g, new T.SphereGeometry(0.11, 8, 6), d3Mat('#f2e9d8'), 1.0 + k * 0.25, 0.12, 2.6).scale.y = 1.3;   // Eier
      hoehe = 4.2; break;
    }
    case 'labor': {   // 🔬 v78
      d3Teil(g, new T.BoxGeometry(4, 0.15, 1.4), d3Mat('#d8dee8'), 0, 1.0, 0);
      for (const sx of [-1.8, 1.8]) d3Teil(g, new T.BoxGeometry(0.15, 1.0, 1.2), d3Mat('#9aa4b5'), sx, 0.5, 0);
      d3Teil(g, new T.BoxGeometry(2.4, 1.3, 0.1), d3Mat('#3f5468'), 0, 2.2, -0.6);
      d3Teil(g, new T.PlaneGeometry(2.2, 1.1), new T.MeshBasicMaterial({ color: '#1f6f4a' }), 0, 2.2, -0.54);
      for (let k = 0; k < 4; k++) d3Teil(g, new T.CylinderGeometry(0.07, 0.07, 0.4, 8), new T.MeshBasicMaterial({ color: ['#ff6b9d', '#4ade80', '#ffd166', '#4dabf7'][k] }), -1.5 + k * 0.25, 1.28, 0.2);
      d3Teil(g, new T.SphereGeometry(0.25, 10, 8), new T.MeshLambertMaterial({ color: '#a0ffc8', transparent: true, opacity: 0.6 }), 0.6, 1.33, 0.1);
      hoehe = 3.2; break;
    }
    case 'seegras': {   // 🌿 v78
      const gras = d3Mat('#3a9a50');
      for (let r = 0; r < 3; r++) {
        d3Teil(g, new T.BoxGeometry(5, 0.25, 0.8), d3Mat('#c2b28a'), 0, 0.12, -1 + r * 1);
        for (let k = 0; k < 9; k++) d3Teil(g, new T.ConeGeometry(0.08, 1.0 + fester(k, r) * 0.6, 4), gras, -2.2 + k * 0.55, 0.7, -1 + r * 1).rotation.z = (fester(r, k) - 0.5) * 0.4;
      }
      hoehe = 2; break;
    }
    case 'wasserfall': {   // 💦 v77
      d3Teil(g, new T.BoxGeometry(4, 5, 1.8), d3Mat('#3b3634'), 0, 2.5, -1);
      d3Teil(g, new T.BoxGeometry(1.4, 4.6, 0.1), new T.MeshLambertMaterial({ color: '#7fc8f0', transparent: true, opacity: 0.85 }), 0, 2.5, -0.05);
      d3Teil(g, new T.CylinderGeometry(2, 2, 0.15, 20), new T.MeshLambertMaterial({ color: '#3a9ad9' }), 0, 0.08, 1);
      for (const sx of [-1.6, 1.6]) d3Teil(g, new T.SphereGeometry(0.5, 7, 5), d3Mat('#3f8a2f'), sx, 4.2, -0.2);
      hoehe = 5.5; break;
    }
    case 'ausgrabung': {   // 🦴 v77
      d3Teil(g, new T.CylinderGeometry(2.6, 2.6, 0.06, 20), d3Mat('#6b5035'), 0, 0.03, 0);
      const knochen = d3Mat('#efe6d2');
      d3Teil(g, new T.SphereGeometry(0.45, 10, 8), knochen, -1.3, 0.25, 0).scale.set(1.4, 0.6, 0.9);
      for (let k = 0; k < 8; k++) d3Teil(g, new T.SphereGeometry(0.14, 6, 5), knochen, -0.7 + k * 0.28, 0.12, 0);
      for (let k = 0; k < 4; k++) { const r = d3Teil(g, new T.TorusGeometry(0.35, 0.05, 5, 12, Math.PI), knochen, -0.3 + k * 0.3, 0.05, 0); r.rotation.y = Math.PI / 2; r.rotation.x = -Math.PI / 2; }
      d3Teil(g, new T.CylinderGeometry(0.04, 0.04, 1.6), d3Mat('#8a5a2e'), 2, 0.8, 0.6).rotation.z = 0.3;
      hoehe = 2; break;
    }
    case 'teleskop': {   // 🔭 v76
      d3Teil(g, new T.CylinderGeometry(0.3, 0.5, 1.6, 10), d3Mat('#3a4252'), 0, 0.8, 0);
      const rohr = new T.Group(); rohr.position.set(0, 1.8, 0); rohr.rotation.z = 0.7; g.add(rohr);
      d3Teil(rohr, new T.CylinderGeometry(0.35, 0.3, 2.8, 14), d3Mat('#d8dee8'), 0, 0.6, 0);
      d3Teil(rohr, new T.CylinderGeometry(0.42, 0.42, 0.3, 14), d3Mat('#9aa4b5'), 0, 2.0, 0);
      d3Teil(rohr, new T.CircleGeometry(0.34, 14), new T.MeshBasicMaterial({ color: '#4dabf7' }), 0, 2.16, 0).rotation.x = -Math.PI / 2;
      d3Teil(g, new T.SphereGeometry(0.4, 10, 8), d3Mat('#c87adf'), 1.6, 3.6, -1.2);
      d3Teil(g, new T.TorusGeometry(0.7, 0.05, 6, 24), new T.MeshBasicMaterial({ color: '#e8c0ff' }), 1.6, 3.6, -1.2).rotation.x = 1.2;
      hoehe = 4; break;
    }
    case 'wrack': {   // 🏴‍☠️ v75
      const rumpf = new T.Group(); rumpf.rotation.z = 0.18; rumpf.rotation.y = 0.3; g.add(rumpf);
      d3Teil(rumpf, new T.BoxGeometry(5, 1.6, 2), d3Mat('#5d3a1e'), 0, 0.9, 0);
      d3Teil(rumpf, new T.ConeGeometry(1.0, 1.6, 4), d3Mat('#5d3a1e'), 3.0, 0.9, 0).rotation.z = -Math.PI / 2;
      d3Teil(rumpf, new T.BoxGeometry(0.8, 0.8, 0.05), d3Mat('#1a0f08'), 0.6, 0.9, 1.01);   // Loch
      d3Teil(rumpf, new T.CylinderGeometry(0.1, 0.12, 3.2), d3Mat('#6b4626'), -0.3, 3.2, 0);
      d3Teil(rumpf, new T.PlaneGeometry(1.4, 1.6), new T.MeshLambertMaterial({ color: '#e8e0c8', side: T.DoubleSide }), 0.4, 3.4, 0);
      d3Teil(rumpf, new T.PlaneGeometry(0.8, 0.5), new T.MeshBasicMaterial({ color: '#222222', side: T.DoubleSide }), 0.1, 4.6, 0);
      for (const [kx, kf] of [[-2.4, '#c0392b'], [-1.6, '#2980b9'], [2.2, '#27ae60']]) d3Teil(g, new T.BoxGeometry(0.6, 0.6, 0.6), d3Mat(kf), kx, 0.3, 1.8);
      hoehe = 4.5; break;
    }
    case 'bananen': {   // 🍌 v75
      d3Teil(g, new T.BoxGeometry(2.6, 1.0, 1.0), d3Mat('#c9925a'), 0, 0.5, 0.5);
      for (const sx of [-1.2, 1.2]) d3Teil(g, new T.BoxGeometry(0.1, 2.2, 0.1), d3Mat('#6b4626'), sx, 1.1, 0.9);
      d3Teil(g, new T.BoxGeometry(2.8, 0.1, 1.4), d3Mat('#ff6b6b'), 0, 2.2, 0.5);
      for (let k = 0; k < 5; k++) d3Teil(g, new T.CapsuleGeometry(0.06, 0.3, 3, 6), d3Mat('#ffd23f'), -0.9 + k * 0.45, 1.08, 0.5).rotation.z = 1.2;
      for (const sx of [-2.1, 2.1]) {
        d3Teil(g, new T.CylinderGeometry(0.12, 0.16, 3), d3Mat('#7a5a2e'), sx, 1.5, -0.4);
        for (let k = 0; k < 5; k++) { const bl = d3Teil(g, new T.BoxGeometry(1.4, 0.04, 0.45), d3Mat('#3f8a2f'), sx + Math.cos(k * 1.26) * 0.6, 2.9, -0.4 + Math.sin(k * 1.26) * 0.6); bl.rotation.y = -k * 1.26; bl.rotation.z = -0.4; }
        d3Teil(g, new T.SphereGeometry(0.22, 8, 6), d3Mat('#ffd23f'), sx, 2.5, -0.2);
      }
      hoehe = 3.6; break;
    }
    case 'holzhuette': {   // 🪵 v74
      d3Teil(g, new T.BoxGeometry(4, 2.4, 3), d3Mat('#7a4a26'), 0, 1.2, 0);
      for (let k = 0; k < 6; k++) for (const sx of [-1, 1]) d3Teil(g, new T.CylinderGeometry(0.17, 0.17, 0.12, 8), d3Mat('#c9925a'), sx * 2.03, 0.2 + k * 0.4, 1.0).rotation.z = Math.PI / 2;   // Stamm-Enden
      dach(g, 4.6, 3.4, 1.5, 2.4, d3Mat('#ffffff'));
      d3Teil(g, new T.BoxGeometry(0.45, 1.2, 0.45), d3Mat('#7a4a3a'), 1.1, 3.6, -0.3);
      d3Teil(g, new T.BoxGeometry(0.9, 1.5, 0.06), d3Mat('#3a2412'), 0, 0.75, 1.52);
      d3Teil(g, new T.BoxGeometry(0.8, 0.6, 0.06), new T.MeshBasicMaterial({ color: '#ffd66e' }), 1.3, 1.5, 1.52);
      d3Teil(g, new T.CylinderGeometry(0.35, 0.4, 0.5, 10), d3Mat('#8a5a2e'), -1.5, 0.25, 2.4);   // Hackklotz
      hoehe = 4.3; break;
    }
    case 'marktstand': {   // 🎄 v74
      d3Teil(g, new T.BoxGeometry(4, 0.12, 2.4), d3Mat('#5d2a1e'), 0, 2.4, 0);
      for (const sx of [-1.9, 1.9]) for (const sz of [-1.1, 1.1]) d3Teil(g, new T.BoxGeometry(0.15, 2.4, 0.15), d3Mat('#8a3a2a'), sx, 1.2, sz);
      d3Teil(g, new T.BoxGeometry(4, 2.4, 0.1), d3Mat('#8a3a2a'), 0, 1.2, -1.15);
      d3Teil(g, new T.BoxGeometry(4.2, 1.0, 0.5), d3Mat('#c9925a'), 0, 0.5, 1.1);   // Theke
      dach(g, 4.6, 2.8, 1.2, 2.45, d3Mat('#ffffff'));
      for (let k = 0; k < 9; k++) d3Teil(g, new T.SphereGeometry(0.07, 6, 5), new T.MeshBasicMaterial({ color: ['#ff4d4d', '#ffd166', '#4dabf7', '#7be08a'][k % 4] }), -2 + k * 0.5, 2.3, 1.25);
      for (let k = 0; k < 4; k++) d3Teil(g, new T.CylinderGeometry(0.08, 0.07, 0.15, 8), d3Mat('#e8e2d4'), -1.2 + k * 0.8, 1.08, 1.1);
      hoehe = 4; break;
    }
    case 'obstgarten': {   // 🍎 v71
      for (const [bx, bz, r] of [[-1.8, 0.4, 1.1], [1.6, 0, 1.2], [0, -1.3, 1.0]]) {
        d3Teil(g, new T.CylinderGeometry(0.15, 0.2, 1.8, 7), d3Mat('#6b4626'), bx, 0.9, bz);
        d3Teil(g, new T.SphereGeometry(r, 12, 9), d3Mat('#2f7d2a'), bx, 2.3, bz);
        for (let k = 0; k < 6; k++) { const w = k * 1.05; d3Teil(g, new T.SphereGeometry(0.1, 6, 5), d3Mat('#e8322a'), bx + Math.cos(w) * r * 0.9, 2.1 + Math.sin(k * 2.1) * 0.4, bz + Math.sin(w) * r * 0.9); }
      }
      d3Teil(g, new T.BoxGeometry(0.8, 0.45, 0.55), d3Mat('#b5864a'), -0.6, 0.22, 2.3);
      for (let k = 0; k < 4; k++) d3Teil(g, new T.SphereGeometry(0.11, 6, 5), d3Mat('#e8322a'), -0.9 + k * 0.2, 0.5, 2.3);
      hoehe = 3.8; break;
    }
    case 'wiese': {
      const farben = ['#ff9ecf', '#ffe066', '#c9a0ff', '#ffffff', '#ff7b7b'];
      for (let k = 0; k < 40; k++) { const r = Math.random() * 2.2, w = Math.random() * 7; d3Teil(g, new T.CylinderGeometry(0.015, 0.015, 0.35, 4), d3Mat('#3d8b2f'), Math.cos(w) * r, 0.17, 1.4 + Math.sin(w) * r * 0.7); d3Teil(g, new T.SphereGeometry(0.08, 6, 5), d3Mat(farben[k % 5]), Math.cos(w) * r, 0.36, 1.4 + Math.sin(w) * r * 0.7); }
      d3Teil(g, new T.CylinderGeometry(0.15, 0.18, 0.3, 10), d3Mat('#3d6fb0'), 1.8, 0.15, 2.4);   // Gießkanne
      hoehe = 1.6; break;
    }
    case 'garten': {
      const zaun = d3Mat('#a0703c');
      for (const [x2, z2, b, t] of [[0, -0.5, 4, 0.08], [-2, 1.0, 0.08, 3], [2, 1.0, 0.08, 3]]) d3Teil(g, new T.BoxGeometry(b, 0.6, t), zaun, x2, 0.3, z2);
      for (let r = 0; r < 3; r++) for (let k = 0; k < 6; k++) { const gruen = r === 1; d3Teil(g, gruen ? new T.SphereGeometry(0.17, 8, 6) : new T.ConeGeometry(0.07, 0.3, 6), d3Mat(gruen ? '#4caf50' : '#ff922b'), -1.5 + k * 0.6, gruen ? 0.15 : 0.1, 0.1 + r * 0.7).rotation.x = gruen ? 0 : Math.PI; }
      hoehe = 1.8; break;
    }
    case 'krippe': {
      const h = d3Mat('#8a5a2b');
      d3Teil(g, new T.BoxGeometry(2.2, 0.6, 0.8), h, 0, 0.5, 0.8); d3Teil(g, new T.BoxGeometry(2.0, 0.25, 0.6), d3Mat('#f4d03f'), 0, 0.85, 0.8);
      for (const s of [-1, 1]) d3Teil(g, new T.BoxGeometry(0.15, 2.4, 0.15), h, s * 1.3, 1.2, 0.8);
      dach(g, 3.0, 1.6, 0.9, 2.4, d3Mat(KARTE.schnee ? '#ffffff' : '#7b241c')).position.z = 0.8;
      hoehe = 3.8; break;
    }
    case 'iglu': {
      d3Teil(g, new T.SphereGeometry(1.8, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), d3Mat('#f4f8ff'), 0, 0, 0);
      const gang = d3Teil(g, new T.CylinderGeometry(0.7, 0.7, 1.2, 16, 1, false, 0, Math.PI), d3Mat('#e6eef8'), 0, 0, 1.8); gang.rotation.set(Math.PI / 2, Math.PI / 2, 0);
      d3Teil(g, new T.CircleGeometry(0.55, 16, 0, Math.PI), new T.MeshBasicMaterial({ color: '#10141c' }), 0, 0.01, 2.41);
      hoehe = 2.6; break;
    }
    case 'glashaus': {
      d3Teil(g, new T.BoxGeometry(3.6, 2.3, 2.8), new T.MeshLambertMaterial({ color: '#cdeeff', transparent: true, opacity: 0.35, depthWrite: false }), 0, 1.15, 0);
      dach(g, 4.0, 3.0, 1.0, 2.3, new T.MeshLambertMaterial({ color: '#cdeeff', transparent: true, opacity: 0.35, depthWrite: false }));
      for (let k = 0; k < 6; k++) d3Teil(g, new T.SphereGeometry(0.3, 8, 6), d3Mat(['#4caf50', '#ff9ecf', '#ffe066'][k % 3]), -1.2 + (k % 3) * 1.2, 0.35, k < 3 ? -0.6 : 0.6);
      hoehe = 4; break;
    }
    case 'brunnen': {
      const stein = d3Mat('#9a9a9a');
      d3Teil(g, new T.CylinderGeometry(0.9, 0.95, 0.8, 16, 1, true), stein, 0, 0.4, 0.8).material.side = D3.T.DoubleSide;
      const wasser = d3Teil(g, new T.CircleGeometry(0.85, 16), new T.MeshLambertMaterial({ color: '#2a6f9a', emissive: '#0a2a44' }), 0, 0.5, 0.8); wasser.rotation.x = -Math.PI / 2;
      for (const s of [-1, 1]) d3Teil(g, new T.BoxGeometry(0.12, 1.8, 0.12), d3Mat('#6e4b2a'), s * 0.85, 1.1, 0.8);
      d3Teil(g, new T.ConeGeometry(1.4, 0.8, 4), d3Mat('#7b241c'), 0, 2.3, 0.8).rotation.y = Math.PI / 4;
      hoehe = 3.2; break;
    }
    case 'leuchtturm': {
      for (let k = 0; k < 6; k++) d3Teil(g, new T.CylinderGeometry(0.9 - k * 0.08, 1.0 - k * 0.08, 1.2, 14), d3Mat(k % 2 ? '#ffffff' : '#e03131'), 0, 0.6 + k * 1.2, 0);
      d3Teil(g, new T.CylinderGeometry(0.55, 0.55, 0.8, 12), new T.MeshBasicMaterial({ color: '#fff3a0' }), 0, 7.6, 0);
      d3Teil(g, new T.ConeGeometry(0.7, 0.7, 12), d3Mat('#e03131'), 0, 8.35, 0);
      const strahl = new T.Group(); strahl.position.set(0, 7.6, 0); g.add(strahl);
      const kegel = d3Teil(strahl, new T.ConeGeometry(1.4, 9, 16, 1, true), new T.MeshBasicMaterial({ color: '#fff6c0', transparent: true, opacity: 0.12, depthWrite: false, side: T.DoubleSide, fog: false }), 4.5, 0, 0); kegel.rotation.z = Math.PI / 2;
      D3.drehen.push({ obj: strahl, achse: 'y', tempo: 0.9 });
      hoehe = 9.2; break;
    }
    case 'boot': {
      const wasser = d3Teil(g, new T.PlaneGeometry(5, 3), new T.MeshLambertMaterial({ color: '#2a7fb8', emissive: '#0a2a44' }), 0, 0.02, -0.5); wasser.rotation.x = -Math.PI / 2;
      const h = d3Mat('#8a5a2b');
      d3Teil(g, new T.BoxGeometry(1.0, 0.15, 3.2), h, 0, 0.3, 0.6);   // Steg
      const boot = new T.Group(); boot.position.set(1.4, 0.15, -0.6); g.add(boot);
      d3Teil(boot, new T.BoxGeometry(1.0, 0.4, 2.2), d3Mat(f[0] || '#c0392b'), 0, 0.15, 0);
      d3Teil(boot, new T.ConeGeometry(0.5, 0.7, 4), d3Mat(f[0] || '#c0392b'), 0, 0.15, 1.4).rotation.set(Math.PI / 2, Math.PI / 4, 0);
      d3Teil(boot, new T.CylinderGeometry(0.04, 0.04, 1.8), h, 0, 1.0, 0);
      hoehe = 2.6; break;
    }
    // ===== 🚀 Raumschiff-Orte =====
    case 'kantine': {
      const metall = d3Mat('#9aa4b5');
      d3Teil(g, new T.BoxGeometry(4, 2.4, 1.2), metall, 0, 1.2, -0.4);   // Heu-o-mat an der Wand
      d3Teil(g, new T.BoxGeometry(3.4, 0.7, 0.05), new T.MeshBasicMaterial({ color: '#2b5f8a' }), 0, 1.8, 0.21);   // Bildschirm
      d3Teil(g, new T.BoxGeometry(3.6, 0.15, 1.0), d3Mat('#c9d2df'), 0, 0.9, 0.9);   // Theke
      for (const s2 of [-1, 0, 1]) d3Teil(g, new T.CylinderGeometry(0.35, 0.3, 0.12, 12), d3Mat('#f4d03f'), s2 * 1.1, 1.03, 0.9);   // Heu-Teller
      for (const s2 of [-1, 1]) d3Teil(g, new T.CylinderGeometry(0.3, 0.3, 0.6, 12), d3Mat('#5b6474'), s2 * 1.3, 0.3, 1.9);   // Hocker
      hoehe = 3.0; break;
    }
    case 'reaktor': {
      d3Teil(g, new T.CylinderGeometry(1.5, 1.7, 0.5, 20), d3Mat('#3a4150'), 0, 0.25, 0);
      const kern = d3Teil(g, new T.CylinderGeometry(0.7, 0.7, 3.2, 16), new T.MeshBasicMaterial({ color: '#4dffb5', transparent: true, opacity: 0.85 }), 0, 2.1, 0);
      for (let k = 0; k < 4; k++) d3Teil(g, new T.TorusGeometry(0.85, 0.1, 8, 20), d3Mat('#9aa4b5'), 0, 0.9 + k * 0.8, 0).rotation.x = Math.PI / 2;
      d3Teil(g, new T.ConeGeometry(1.0, 0.8, 16), d3Mat('#c0392b'), 0, 4.1, 0);
      const licht = new T.PointLight('#4dffb5', 4, 7, 1); licht.position.set(0, 2.2, 1.2); g.add(licht);
      const ring = new T.Group(); ring.position.set(0, 2.1, 0); g.add(ring);
      d3Teil(ring, new T.TorusGeometry(1.25, 0.05, 6, 24), new T.MeshBasicMaterial({ color: '#7df9ff' }), 0, 0, 0);
      D3.drehen.push({ obj: ring, achse: 'y', tempo: 1.5 }); ring.rotation.x = 0.4;
      hoehe = 4.6; break;
    }
    case 'tank': {
      d3Teil(g, new T.CylinderGeometry(1.3, 1.3, 3.4, 20), new T.MeshLambertMaterial({ color: '#bfe6ff', transparent: true, opacity: 0.35, depthWrite: false }), 0, 1.9, 0);
      d3Teil(g, new T.CylinderGeometry(1.22, 1.22, 2.2, 20), new T.MeshLambertMaterial({ color: '#3ba3ff', emissive: '#0a2a44' }), 0, 1.3, 0);
      for (const y of [0.15, 3.65]) d3Teil(g, new T.CylinderGeometry(1.4, 1.4, 0.3, 20), d3Mat('#9aa4b5'), 0, y, 0);
      d3Teil(g, new T.BoxGeometry(0.2, 0.2, 1.6), d3Mat('#5b6474'), 1.0, 0.6, 1.2);   // Rohr zum Zapfhahn
      hoehe = 4.2; break;
    }
    case 'fracht': {
      const farben = ['#e0a030', '#4a90d9', '#9b59b6', '#3fb37f', '#e0a030'];
      [[-1.5, 0.5, 0], [-0.4, 0.5, 0], [0.7, 0.5, 0], [-1.0, 1.5, 0], [1.6, 0.5, 0.9]].forEach(([x2, y2, z2], k) => d3Teil(g, new T.BoxGeometry(1, 1, 1), d3Mat(farben[k]), x2, y2, z2));
      for (const [x2, z2] of [[1.4, 1.9], [1.9, 2.2]]) d3Teil(g, new T.SphereGeometry(0.3, 10, 8), d3Mat('#ffffff'), x2, 0.3, z2);   // Wollknäuel
      const gelb = d3Teil(g, new T.PlaneGeometry(4.4, 3.2), d3Mat('#f1c40f'), 0, 0.01, 0.6); gelb.rotation.x = -Math.PI / 2;
      const innen = d3Teil(g, new T.PlaneGeometry(4.0, 2.8), d3Mat('#2b3242'), 0, 0.015, 0.6); innen.rotation.x = -Math.PI / 2;
      hoehe = 2.6; break;
    }
    case 'kuppel': {
      const erde = d3Teil(g, new T.CircleGeometry(2.2, 24), d3Mat('#3d8b37'), 0, 0.02, 0.5); erde.rotation.x = -Math.PI / 2;
      const farben = ['#ff9ecf', '#ffe066', '#c9a0ff', '#7df9ff'];
      for (let k = 0; k < 24; k++) { const r = Math.random() * 1.9, w = Math.random() * 7, h = 0.3 + Math.random() * 0.5; d3Teil(g, new T.CylinderGeometry(0.02, 0.02, h, 4), d3Mat('#2e7d32'), Math.cos(w) * r, h / 2, 0.5 + Math.sin(w) * r); d3Teil(g, new T.SphereGeometry(0.1, 6, 5), d3Mat(farben[k % 4]), Math.cos(w) * r, h, 0.5 + Math.sin(w) * r); }
      d3Teil(g, new T.SphereGeometry(2.3, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshLambertMaterial({ color: '#cdeeff', transparent: true, opacity: 0.25, depthWrite: false, side: T.DoubleSide }), 0, 0, 0.5);
      d3Teil(g, new T.TorusGeometry(2.3, 0.06, 6, 32), d3Mat('#b8e8ff'), 0, 0.05, 0.5).rotation.x = Math.PI / 2;
      hoehe = 2.7; break;
    }
    case 'cockpit': {
      d3Teil(g, new T.BoxGeometry(4, 1.0, 1.2), d3Mat('#3a4150'), 0, 0.5, 0.6);   // Steuerpult
      const knoepfe = ['#ff6b6b', '#4ade80', '#ffd166', '#7df9ff'];
      for (let k = 0; k < 8; k++) d3Teil(g, new T.SphereGeometry(0.08, 8, 6), new T.MeshBasicMaterial({ color: knoepfe[k % 4] }), -1.6 + k * 0.45, 1.02, 0.6);
      d3Teil(g, new T.TorusGeometry(0.3, 0.05, 6, 16), d3Mat('#dddddd'), 0, 1.3, 0.9);   // Steuerrad
      d3Teil(g, new T.BoxGeometry(4.4, 2.6, 0.2), d3Mat('#9aa4b5'), 0, 1.9, -0.3);
      d3Teil(g, new T.PlaneGeometry(3.8, 1.6), new T.MeshBasicMaterial({ color: KARTE.tiefsee ? '#0a4a7a' : '#05060f' }), 0, 2.2, -0.19);   // Großes Fenster ins All (🌊 ins Meer)
      for (let k = 0; k < 12; k++) d3Teil(g, new T.PlaneGeometry(0.04, 0.04), new T.MeshBasicMaterial({ color: '#ffffff' }), -1.8 + Math.random() * 3.6, 1.5 + Math.random() * 1.4, -0.18);
      hoehe = 3.4; break;
    }
    // ===== 🌋 Vulkaninsel-Orte =====
    case 'vulkan': {
      d3Teil(g, new T.CylinderGeometry(0.9, 2.6, 3.2, 18, 1, true), d3Mat('#4a3530', { side: T.DoubleSide }), 0, 1.6, -0.3);
      const see = d3Teil(g, new T.CircleGeometry(0.9, 18), new T.MeshBasicMaterial({ color: '#ff7a1f' }), 0, 2.95, -0.3); see.rotation.x = -Math.PI / 2;
      const licht = new T.PointLight('#ff6a2a', 5, 9, 1); licht.position.set(0, 3.8, -0.3); g.add(licht);
      for (const w of [0.35, -0.6, 2.4]) {   // Lava läuft an der Seite runter
        const st = d3Teil(g, new T.BoxGeometry(0.28, 3.4, 0.06), new T.MeshBasicMaterial({ color: '#ff5a1f' }), Math.sin(w) * 1.8, 1.55, -0.3 + Math.cos(w) * 1.8);
        st.rotation.order = 'YXZ'; st.rotation.y = w; st.rotation.x = -0.49;
      }
      d3Teil(g, new T.CylinderGeometry(0.07, 0.07, 1.0, 8), d3Mat('#7a7a7a'), 0, 0.5, 1.9);   // Das Lava-Ventil
      const rad = d3Teil(g, new T.TorusGeometry(0.35, 0.06, 6, 18), d3Mat('#c0392b'), 0, 1.05, 1.95);
      for (let k = 0; k < 2; k++) d3Teil(rad, new T.BoxGeometry(0.7, 0.05, 0.05), d3Mat('#c0392b'), 0, 0, 0).rotation.z = k * Math.PI / 2;
      D3.drehen.push({ obj: rad, achse: 'z', tempo: 0.6 });
      hoehe = 4.0; break;
    }
    case 'quelle': {
      const ring = d3Teil(g, new T.TorusGeometry(1.95, 0.3, 6, 22), d3Mat('#6e625c'), 0, 0.08, 0.9); ring.rotation.x = Math.PI / 2;
      const w = d3Teil(g, new T.CircleGeometry(1.95, 24), new T.MeshLambertMaterial({ color: '#3cc6c0', emissive: '#0a3a3a' }), 0, 0.05, 0.9); w.rotation.x = -Math.PI / 2;
      const dampf = new T.Group(); dampf.position.set(0, 0, 0.9); g.add(dampf);
      for (let k = 0; k < 7; k++) d3Teil(dampf, new T.SphereGeometry(0.35 + k * 0.05, 8, 6), new T.MeshLambertMaterial({ color: '#ffffff', transparent: true, opacity: 0.25, depthWrite: false }), Math.cos(k * 2.1) * 0.9, 0.5 + k * 0.28, Math.sin(k * 2.1) * 0.7);
      D3.drehen.push({ obj: dampf, achse: 'y', tempo: 0.3 });
      hoehe = 2.6; break;
    }
    case 'tempel': {
      for (let k = 0; k < 4; k++) d3Teil(g, new T.BoxGeometry(4.4 - k * 1.0, 0.7, 3.4 - k * 0.7), d3Mat(k % 2 ? '#8a8f6a' : '#7a7f5c'), 0, 0.35 + k * 0.7, -0.2);
      d3Teil(g, new T.BoxGeometry(0.9, 2.8, 1.0), d3Mat('#a3a882'), 0, 1.0, 1.2).rotation.x = -0.75;   // Treppe
      d3Teil(g, new T.BoxGeometry(1.2, 1.0, 1.0), d3Mat('#6b6f4e'), 0, 3.3, -0.2);
      d3Teil(g, new T.BoxGeometry(0.5, 0.7, 0.05), new T.MeshBasicMaterial({ color: '#140c08' }), 0, 3.15, 0.31);
      for (const s2 of [-1, 1]) {   // Fackeln
        d3Teil(g, new T.CylinderGeometry(0.05, 0.06, 1.2, 6), d3Mat('#6e4b2a'), s2 * 2.5, 0.6, 1.6);
        d3Teil(g, new T.ConeGeometry(0.13, 0.4, 8), new T.MeshBasicMaterial({ color: '#ff8a2a' }), s2 * 2.5, 1.38, 1.6);
      }
      for (const [x2, z2] of [[1.5, 2.0], [1.9, 2.3]]) d3Teil(g, new T.SphereGeometry(0.25, 10, 8), d3Mat('#ffffff'), x2, 0.25, z2);   // Wollknäuel
      hoehe = 4.2; break;
    }
    case 'bruecke': {
      const spalt = d3Teil(g, new T.PlaneGeometry(6.2, 1.6), d3Mat('#2b1a18'), 0, 0.012, 0.6); spalt.rotation.x = -Math.PI / 2;
      const lava = d3Teil(g, new T.PlaneGeometry(5.8, 1.0), new T.MeshBasicMaterial({ color: '#ff5a1f' }), 0, 0.02, 0.6); lava.rotation.x = -Math.PI / 2;
      const holz = d3Mat('#8a5a2b');
      for (let k = 0; k < 8; k++) if (k !== 4) d3Teil(g, new T.BoxGeometry(1.3, 0.08, 0.24), holz, 0, 0.14, -0.45 + k * 0.3);   // Bretter (eins fehlt!)
      for (const s2 of [-1, 1]) {
        for (const z2 of [-0.6, 1.8]) d3Teil(g, new T.CylinderGeometry(0.06, 0.06, 1.0, 6), d3Mat('#6e4b2a'), s2 * 0.72, 0.5, z2);
        d3Teil(g, new T.BoxGeometry(0.04, 0.04, 2.4), d3Mat('#d9b77a'), s2 * 0.72, 0.85, 0.6);   // Seil
      }
      const licht = new T.PointLight('#ff6a2a', 2.5, 5, 1); licht.position.set(0, 0.6, 0.6); g.add(licht);
      hoehe = 1.8; break;
    }
    // ===== 🌊 Tiefsee-Orte =====
    case 'aquarium': {
      d3Teil(g, new T.BoxGeometry(4.4, 0.9, 1.6), d3Mat('#3f5468'), 0, 0.45, 0);
      d3Teil(g, new T.BoxGeometry(4.2, 0.25, 1.4), d3Mat('#d9c9a3'), 0, 1.02, 0);   // Sand
      d3Teil(g, new T.BoxGeometry(4.2, 2.6, 1.4), new T.MeshLambertMaterial({ color: '#3ba3ff', emissive: '#0a2a44', transparent: true, opacity: 0.5, depthWrite: false }), 0, 2.2, 0);
      for (let k = 0; k < 5; k++) {   // Fische schwimmen im Kreis
        const kreis = new T.Group(); kreis.position.set(0, 1.5 + k * 0.38, 0); kreis.scale.set(1, 1, 0.35); g.add(kreis);
        const fm = d3Mat(FISCH_FARBEN[k]);
        d3Teil(kreis, new T.SphereGeometry(0.17, 8, 6), fm, 1.1 + k * 0.15, 0, 0).scale.set(0.6, 1, 1.7);
        D3.drehen.push({ obj: kreis, achse: 'y', tempo: (0.5 + k * 0.15) * (k % 2 ? 1 : -1) });
      }
      hoehe = 3.8; break;
    }
    case 'muscheln': {
      const fels = d3Teil(g, new T.DodecahedronGeometry(1.6, 0), d3Mat('#5c6670'), 0, 0.3, 0); fels.scale.set(1.5, 0.45, 1);
      for (let k = 0; k < 4; k++) {
        const mx = -1.4 + k * 0.95, mz = 0.9 + (k % 2) * 0.2;
        d3Teil(g, new T.SphereGeometry(0.32, 10, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), d3Mat('#e8c9d8', { side: T.DoubleSide }), mx, 0.8, mz);
        d3Teil(g, new T.SphereGeometry(0.32, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), d3Mat('#ffc6d9', { side: T.DoubleSide }), mx, 0.8, mz).rotation.x = -0.6;
        d3Teil(g, new T.SphereGeometry(0.08, 8, 6), d3Mat('#ffffff'), mx, 0.8, mz + 0.05);   // Perle
      }
      hoehe = 2.2; break;
    }
    case 'sauerstoff': {
      for (let k = 0; k < 3; k++) {
        const fx = -1.3 + k * 1.3, fm = d3Mat(k === 1 ? '#3fb37f' : '#4a90d9');
        d3Teil(g, new T.CylinderGeometry(0.5, 0.5, 2.6, 16), fm, fx, 1.3, 0);
        d3Teil(g, new T.SphereGeometry(0.5, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), fm, fx, 2.6, 0);
        d3Teil(g, new T.CylinderGeometry(0.15, 0.15, 0.4, 10), d3Mat('#9aa4b5'), fx, 3.2, 0);
      }
      d3Teil(g, new T.CylinderGeometry(0.35, 0.35, 0.08, 20), d3Mat('#ffffff'), 2.1, 2.0, 0.3).rotation.x = Math.PI / 2;   // Anzeige
      hoehe = 3.7; break;
    }
    case 'thron': {   // 🏰
      const gold = d3Mat('#f1c40f');
      d3Teil(g, new T.BoxGeometry(3, 0.3, 2), d3Mat('#5a1a22'), 0, 0.15, 0.3);
      d3Teil(g, new T.BoxGeometry(1.6, 3.2, 0.3), gold, 0, 1.9, -0.5);
      d3Teil(g, new T.BoxGeometry(1.6, 0.5, 1.3), gold, 0, 0.55, 0.1);
      d3Teil(g, new T.BoxGeometry(1.4, 0.25, 1.1), d3Mat('#8e44ad'), 0, 0.92, 0.15);
      for (const sx of [-0.85, 0.85]) d3Teil(g, new T.BoxGeometry(0.2, 0.9, 1.2), gold, sx, 1.1, 0.1);
      d3Teil(g, new T.CylinderGeometry(0.35, 0.35, 0.35, 8, 1, true), new T.MeshLambertMaterial({ color: '#ffd84d', side: T.DoubleSide }), 0, 3.7, -0.5);   // Krone
      for (const sx of [-2.2, 2.2]) { d3Teil(g, new T.CylinderGeometry(0.05, 0.05, 3.5, 6), d3Mat('#6e4b2a'), sx, 1.75, -0.5); d3Teil(g, new T.BoxGeometry(0.8, 1.6, 0.04), d3Mat('#8e44ad'), sx + 0.42 * Math.sign(-sx), 2.6, -0.5); }
      hoehe = 4.2; break;
    }
    case 'burgturm': {   // 🏰
      const stein = d3Mat('#857d70');
      d3Teil(g, new T.CylinderGeometry(1.5, 1.6, 7, 16), stein, 0, 3.5, 0);
      for (let k = 0; k < 10; k++) { const w = k / 10 * Math.PI * 2; d3Teil(g, new T.BoxGeometry(0.45, 0.6, 0.35), stein, Math.cos(w) * 1.4, 7.3, Math.sin(w) * 1.4).rotation.y = -w; }
      d3Teil(g, new T.BoxGeometry(0.9, 1.4, 0.1), d3Mat('#4a3526'), 0, 0.7, 1.58);
      d3Teil(g, new T.CylinderGeometry(0.05, 0.05, 2.4, 6), d3Mat('#5a4030'), 0, 8.2, 0);
      const fahne = d3Teil(g, new T.BoxGeometry(1.2, 0.7, 0.04), d3Mat('#c77dff'), 0.62, 8.9, 0);
      D3.drehen.push({ obj: fahne, achse: 'y', tempo: 0.4 });
      hoehe = 9.6; break;
    }
    case 'schmiede': {   // 🏰
      d3Teil(g, new T.BoxGeometry(2.6, 2.2, 2), d3Mat('#6a6156'), -1, 1.1, 0);
      d3Teil(g, new T.BoxGeometry(1, 2.2, 1), d3Mat('#4a433b'), -1, 3.3, -0.3);
      d3Teil(g, new T.BoxGeometry(1.2, 0.5, 0.2), new T.MeshBasicMaterial({ color: '#ff8a2a' }), -1, 0.9, 1.02);
      d3Teil(g, new T.BoxGeometry(1.0, 0.35, 0.45), d3Mat('#2b2b33'), 1.4, 0.95, 0.6);
      d3Teil(g, new T.BoxGeometry(0.45, 0.75, 0.35), d3Mat('#2b2b33'), 1.4, 0.4, 0.6);
      const licht = new T.PointLight('#ff7a2a', 2.2, 6, 1); licht.position.set(-1, 1.2, 1.4); g.add(licht);
      hoehe = 4.6; break;
    }
    case 'kueche': {   // 🏰
      const holz = d3Mat('#5a4030');
      for (const sx of [-1.4, 1.4]) d3Teil(g, new T.BoxGeometry(0.2, 2.6, 0.2), holz, sx, 1.3, 0.6);
      d3Teil(g, new T.BoxGeometry(3, 0.2, 0.2), holz, 0, 2.6, 0.6);
      const kessel = d3Teil(g, new T.SphereGeometry(1.0, 16, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), d3Mat('#222222', { side: T.DoubleSide }), 0, 1.4, 0.6);
      const suppe = d3Teil(g, new T.CircleGeometry(0.95, 16), new T.MeshBasicMaterial({ color: '#7bd389' }), 0, 1.3, 0.6); suppe.rotation.x = -Math.PI / 2;
      d3Teil(g, new T.ConeGeometry(0.6, 0.6, 8), new T.MeshBasicMaterial({ color: '#ff8a2a' }), 0, 0.3, 0.6);
      const licht = new T.PointLight('#ff8a2a', 1.8, 5, 1); licht.position.set(0, 0.5, 1.2); g.add(licht);
      hoehe = 3.2; break;
    }
  }
  const schild = d3Schild(`${o.name}`, '#ffffff', 3.2); schild.position.set(0, hoehe + 0.5, 0); g.add(schild);
  return g;
}

// ----- Schafe -----
function d3SchafBauen() {
  const T = D3.T, g = new T.Group();
  const woll = new T.MeshLambertMaterial({ color: '#ffffff' }), dunkel = d3Mat('#2b2b2b'), auge = d3Mat('#ffffff');
  for (const [x, y, z, r] of [[0, 0.62, 0, 0.4], [0.24, 0.66, 0.18, 0.3], [-0.24, 0.66, 0.18, 0.3], [0.22, 0.64, -0.22, 0.3], [-0.22, 0.64, -0.22, 0.3], [0, 0.86, 0.02, 0.3]]) d3Teil(g, new T.SphereGeometry(r, 12, 9), woll, x, y, z);
  const kopf = new T.Group(); kopf.position.set(0, 0.8, 0.46); g.add(kopf);
  d3Teil(kopf, new T.SphereGeometry(0.19, 12, 9), dunkel, 0, 0, 0.05).scale.set(0.9, 1, 1.2);
  for (const s of [-1, 1]) {
    d3Teil(kopf, new T.SphereGeometry(0.07, 8, 6), dunkel, s * 0.18, 0.08, -0.02).scale.set(1.8, 0.6, 1);   // Ohren
    d3Teil(kopf, new T.SphereGeometry(0.04, 8, 6), auge, s * 0.08, 0.06, 0.24);                             // Augen
    d3Teil(kopf, new T.SphereGeometry(0.02, 6, 5), d3Mat('#000000'), s * 0.08, 0.06, 0.275);
  }
  d3Teil(kopf, new T.SphereGeometry(0.12, 10, 8), woll, 0, 0.17, -0.02);   // Wuschel auf dem Kopf
  // 🐑 v71: mehr Details – Schnauze, Nase, rosa Ohren, Glanz in den Augen, Locken, Schwänzchen
  d3Teil(kopf, new T.SphereGeometry(0.11, 10, 8), d3Mat('#3d3d3d'), 0, -0.07, 0.2).scale.set(1, 0.8, 1);
  for (const s2 of [-1, 1]) {
    d3Teil(kopf, new T.SphereGeometry(0.018, 6, 4), d3Mat('#111111'), s2 * 0.035, -0.04, 0.3);   // Nasenlöcher
    d3Teil(kopf, new T.SphereGeometry(0.045, 8, 6), d3Mat('#e8a0b0'), s2 * 0.2, 0.08, 0.0).scale.set(1.5, 0.4, 0.6);   // rosa innen im Ohr
    d3Teil(kopf, new T.SphereGeometry(0.009, 5, 4), auge, s2 * 0.075, 0.075, 0.292);   // Glanz im Auge
  }
  for (let i = 0; i < 10; i++) {   // Kleine Locken rundherum
    const w = i / 10 * Math.PI * 2;
    d3Teil(g, new T.SphereGeometry(0.15, 9, 7), woll, Math.sin(w) * 0.36, 0.72 + (i % 2) * 0.12, Math.cos(w) * 0.36);
  }
  d3Teil(g, new T.SphereGeometry(0.11, 9, 7), woll, 0, 0.72, -0.5);   // Schwänzchen
  // 🌕 Nur für den Werwolf: spitze Ohren, lange Schnauze und ein buschiger Schwanz (erst mal versteckt)
  const wolfTeile = new T.Group(); wolfTeile.visible = false; g.add(wolfTeile);
  const wolfFell = d3Mat('#3a3440');
  for (const s of [-1, 1]) { const o = d3Teil(wolfTeile, new T.ConeGeometry(0.07, 0.22, 6), wolfFell, s * 0.11, 1.05, 0.44); o.rotation.z = -s * 0.25; }
  d3Teil(wolfTeile, new T.BoxGeometry(0.16, 0.13, 0.24), wolfFell, 0, 0.74, 0.7);   // Schnauze
  d3Teil(wolfTeile, new T.SphereGeometry(0.04, 6, 5), d3Mat('#000000'), 0, 0.77, 0.83);   // Nase
  const schwanz = d3Teil(wolfTeile, new T.SphereGeometry(0.14, 8, 6), wolfFell, 0, 0.75, -0.55); schwanz.scale.set(0.8, 0.8, 2.2); schwanz.rotation.x = 0.5;
  const beine = [];
  for (const [x, z] of [[0.18, 0.22], [-0.18, 0.22], [0.18, -0.22], [-0.18, -0.22]]) {
    const b = new T.Group(); b.position.set(x, 0.42, z); g.add(b);
    d3Teil(b, new T.CylinderGeometry(0.055, 0.05, 0.42, 6), dunkel, 0, -0.21, 0);
    d3Teil(b, new T.CylinderGeometry(0.062, 0.066, 0.07, 6), d3Mat('#111111'), 0, -0.4, 0.005);   // Huf
    beine.push(b);
  }
  const label = d3Schild('', '#ffffff', 2.2, 44, false); label.position.y = 1.45; g.add(label);   // (Verschwindet im Dunkeln – sonst wäre es geschummelt!)
  const blase = d3Teil(g, new T.SphereGeometry(0.8, 16, 12), new T.MeshBasicMaterial({ color: '#8fd3ff', transparent: true, opacity: 0.18, depthWrite: false }), 0, 0.6, 0);
  const ring = d3Teil(g, new T.TorusGeometry(0.6, 0.05, 6, 24), new T.MeshBasicMaterial({ color: '#ffd166' }), 0, 0.05, 0); ring.rotation.x = Math.PI / 2;
  D3.szene.add(g);
  const strahl = d3Teil(g, new T.CylinderGeometry(0.75, 0.75, 9, 20, 1, true), new T.MeshBasicMaterial({ color: '#fff3a0', transparent: true, opacity: 0.35, depthWrite: false, side: T.DoubleSide, fog: false }), 0, 4.5, 0);   // ✨ Beweis-Licht
  strahl.visible = false;
  const gestalt = [];   // 🫧 Beulen, die beim Verwandeln aus dem Schaf blubbern
  for (let i = 0; i < 8; i++) {
    const b = d3Teil(g, new T.SphereGeometry(0.2, 10, 8), new T.MeshLambertMaterial({ color: '#ffffff' }), Math.sin(i * 2.4) * 0.4, 0.55 + (i % 3) * 0.17, Math.cos(i * 2.4) * 0.45);
    b.visible = false; gestalt.push(b);
  }
  return { g, woll, kopf, beine, label, blase, ring, auge, wolfTeile, strahl, gestalt, key: '', winkel: 0, lx: null, ly: null };
}
function d3SchafZeigen(s) {
  let m = D3.schafe.get(s);
  if (!m) { m = d3SchafBauen(); D3.schafe.set(s, m); }
  const sinkt = s.inGrube != null && zeit - (s.grubeStart ?? -9) < 0.6;   // 🕳️ Gerade reingesprungen: man sieht es noch versinken
  const zeigen = s !== spieler && s.lebt && (s.inGrube == null || sinkt) && !(s.unsichtbar > 0)
    && !(s.laden > 0 && Math.sin(zeit * 30) < 0.8 - 1.6 * Math.min(1, s.laden / SCHLEICH_LADEN));   // 👻 flackert immer mehr weg
  m.g.visible = zeigen;
  m.strahl.visible = beweisAktiv(s);   // ✨
  if (m.strahl.visible) m.strahl.material.opacity = 0.25 + Math.sin(zeit * 8) * 0.1;
  if (m.lx === null) { m.lx = s.x; m.ly = s.y; }
  const dx = s.x - m.lx, dy = s.y - m.ly;
  if (Math.hypot(dx, dy) > 0.6) m.winkel = Math.atan2(dx, dy);   // Wohin läuft es? Dahin schaut es auch
  m.lx = s.x; m.ly = s.y;
  if (!zeigen) return;
  const [x, , z] = d3Pos(s.x, s.y);
  const huepf = s.laeuft ? Math.abs(Math.sin(s.phase * 0.5)) * 0.06 : 0;
  const wg = sinkt ? KARTE.gruben[s.inGrube] : null, k = sinkt ? (zeit - s.grubeStart) / 0.6 : 0;
  if (wg && wg.wand) {   // 🧗 Wand-Schacht: hoch und rein in die Wand!
    const r = wg.wand === 'oben' ? -1 : 1;
    m.g.position.set(x, huepf + k * (KARTE.wandStil === 'burg' ? 0.6 : 1.3), z + r * k * 0.9);
    m.g.scale.setScalar(1 - k * 0.6);
  } else {
    const tief = sinkt ? -(zeit - s.grubeStart) * 2.2 : 0;
    m.g.position.set(x, huepf + tief, z);
    if (sinkt) m.g.rotation.y += 0.35;   // Dreht sich beim Reinplumpsen
  }
  let diff = m.winkel - m.g.rotation.y; while (diff > Math.PI) diff -= Math.PI * 2; while (diff < -Math.PI) diff += Math.PI * 2;
  m.g.rotation.y += diff * 0.2;
  m.beine.forEach((b, k) => { b.rotation.x = s.laeuft ? Math.sin(s.phase * 0.5 + (k % 2 ? Math.PI : 0) + (k > 1 ? Math.PI : 0)) * 0.5 : 0; });
  // Wie sieht es aus? (Verkleidet? Dann wie das andere Schaf!)
  const als = s.verkleidet ? s.verkleidet.als : s;
  const werwolf = alsWerwolf(s);   // 🌕 Verwandelt?
  m.woll.color.set(werwolf ? '#4b4453' : als.farbe);
  m.auge.color.set(werwolf ? '#ff2a2a' : '#ffffff'); m.auge.emissive.set(werwolf ? '#ff0000' : '#000000');
  m.wolfTeile.visible = werwolf;
  d3OutfitZeigen(m, als, werwolf);   // 🛍️
  m.g.scale.setScalar(werwolf ? 1.4 : 1);
  const freund = ((spielerIstWolf || (jagdZ && !jagdZ.sns)) && s.istWolf) || !!s.entlarvt;   // Wölfe erkennen sich! (Den Werwolf kennen alle, 🤠 den Geangelten auch)
  let symbol = '';
  if (jagdZ && s.istWolf && (werwolf || jagdZ.phase === 'zaehlen')) symbol += werwolf ? ' 🌕' : ' 🙈';
  if (freund && !jagdZ) symbol += s.entlarvt ? (s.gesnitcht ? ' 🐺🔍' : ' 🐺🤠') : ' 🐺';
  if (spielerIstWolf && s.snitchVerraten && s.lebt && !s.istWolf) symbol += ' 🔍';   // 🔍 v79
  if (spieler.rolle === 'spuernase' && s.geruch) symbol += s.geruch === 'wolf' ? ' 🐺' : ' ✅';
  if (s.beschuetztVonDir && s.geschuetzt) symbol += ' 🛡️';
  const key = als.name + symbol + freund;
  if (key !== m.key) { m.key = key; m.label.userData.malen(als.name + symbol, freund ? '#ff6b6b' : '#ffffff'); }
  m.blase.visible = !!(s.beschuetztVonDir && s.geschuetzt);
  const be = effekte.find(e => e.art === 'blase' && e.ziel === s);   // 🫧 Blubbert gerade (wie in Among Us)
  for (const b of m.gestalt) b.visible = !!be && 1 - be.t / be.max < 0.85;
  if (be) {
    const k = 1 - be.t / be.max;
    if (k < 0.85) {
      const stark = Math.sin(Math.min(1, k / 0.85) * Math.PI) * 0.7 + 0.3, misch = Math.max(0, Math.min(1, (k - 0.3) / 0.45));
      m.woll.color.set(mischFarbe(be.von, be.nach, misch));
      const q = Math.sin(zeit * 22) * 0.16 * stark;
      m.g.scale.set(1 + q, 1 - q, 1 + q);
      m.gestalt.forEach((b, i) => {
        b.scale.setScalar(Math.max(0.01, Math.sin(zeit * (5 + i * 0.7) + i * 2.3)) * (0.8 + (i % 3) * 0.4) * stark);
        b.material.color.set(mischFarbe(i % 2 ? be.von : be.nach, m.woll.color.getHexString ? '#' + m.woll.color.getHexString() : be.nach, 0.4));
      });
    } else m.g.scale.setScalar(1 + Math.sin((k - 0.85) / 0.15 * Math.PI) * 0.18);   // PLOPP!
  }
}
function d3WolleZeigen() {   // Wollhaufen (da wurde jemand gefressen ...)
  const T = D3.T;
  // 🧶 Auch die Wolle, die ein Totenträger gerade auf dem Rücken trägt
  const liste = wolle.concat(schafe.filter(s => s.traegt && s.lebt && s.inGrube == null && !(s.unsichtbar > 0 && !s.istSpieler) && !(s.istSpieler && D3.an))
    .map(s => ({ ...s.traegt, x: s.x, y: s.y, traeger: s })));
  while (D3.wolle.length < liste.length) {
    const g = new T.Group();
    // 🐑 v72: Die hintere Hälfte vom Schaf (mit Bissrand und Knochen) + ausgerissene Wollfetzen rundherum
    const wm = () => new T.MeshLambertMaterial({ color: '#ffffff' }), fest = m => { m.userData.fest = true; return m; };
    const kg = new T.Group(); kg.userData.koerper = true; g.add(kg);   // 🦴 v73: Der Körper kippt um (Drehpunkt unten am Boden)
    const kipp = new T.Group(); kipp.position.z = 0.15; kg.add(kipp);
    const K = new T.Group(); K.position.z = -0.15; kipp.add(K); kg.userData.kipp = kipp;
    for (const [x, y, z, r] of [[0, 0.62, -0.12, 0.36], [0.2, 0.64, -0.22, 0.28], [-0.2, 0.64, -0.22, 0.28], [0, 0.82, -0.1, 0.26], [0.22, 0.7, 0.02, 0.2], [-0.22, 0.7, 0.02, 0.2]]) d3Teil(K, new T.SphereGeometry(r, 10, 8), wm(), x, y, z);
    d3Teil(K, new T.SphereGeometry(0.11, 8, 6), wm(), 0, 0.7, -0.52);   // Schwänzchen
    for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2 + 0.4, d = 0.7 + (k % 3) * 0.25; d3Teil(g, new T.SphereGeometry(0.08 + (k % 2) * 0.05, 6, 5), wm(), Math.cos(a) * d, 0.06, Math.sin(a) * d * 0.8); }   // Fetzen
    fest(d3Teil(K, new T.CircleGeometry(0.33, 14), d3Mat('#3a3030'), 0, 0.66, 0.2));   // Bissrand (innen dunkel)
    for (const x of [-0.18, 0.18]) { fest(d3Teil(K, new T.CylinderGeometry(0.055, 0.05, 0.42, 6), d3Mat('#2b2b2b'), x, 0.21, -0.22)); fest(d3Teil(K, new T.CylinderGeometry(0.062, 0.066, 0.07, 6), d3Mat('#111111'), x, 0.02, -0.22)); }
    const halbKn = new T.Group(); halbKn.position.set(0.05, 0.68, 0.36); halbKn.rotation.x = 0.3; K.add(halbKn); halbKn.userData.fest = true;   // 🦴 schaut vorne raus
    const knm = d3Mat('#f3ecd8');
    fest(d3Teil(halbKn, new T.CylinderGeometry(0.04, 0.04, 0.35, 8), knm, 0, 0, 0)).rotation.x = Math.PI / 2;
    for (const sx of [-1, 1]) fest(d3Teil(halbKn, new T.SphereGeometry(0.06, 8, 6), knm, sx * 0.04, 0, 0.18));
    // 🐍 Für den Schlangenwolf: grüne Pfütze und ein Knochen (erst unsichtbar)
    const pf = d3Teil(g, new T.CircleGeometry(0.7, 16), new T.MeshBasicMaterial({ color: '#4ade80', transparent: true, opacity: 0.7 }), 0, 0.02, 0); pf.rotation.x = -Math.PI / 2; pf.userData.pfuetze = true; pf.visible = false;
    const kn = new T.Group(); kn.userData.knochen = true; kn.visible = false; kn.position.y = 0.08; kn.rotation.y = 0.5; g.add(kn);
    const bein = new T.MeshLambertMaterial({ color: '#f3ecd8' });
    d3Teil(kn, new T.CylinderGeometry(0.05, 0.05, 0.6, 8), bein, 0, 0, 0).rotation.z = Math.PI / 2;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) d3Teil(kn, new T.SphereGeometry(0.08, 8, 6), bein, sx * 0.3, 0, sz * 0.06);
    D3.szene.add(g); D3.wolle.push(g);
  }
  D3.wolle.forEach((g, k) => {
    const w = liste[k];
    g.visible = !!w;
    if (!w) return;
    const stufe = saeureStufe(w);
    const [x, , z] = d3Pos(w.x, w.y); g.position.set(x, 0, z);
    if (w.traeger) {   // 🧶 oben auf dem Rücken, wackelt beim Laufen
      g.position.y = 0.85 + (w.traeger.laeuft ? Math.abs(Math.sin(w.traeger.phase * 0.5)) * 0.06 : 0);
      g.scale.setScalar(0.55);
    } else g.scale.set(stufe === 2 ? 0.8 : stufe === 1 ? 0.85 : 1, stufe === 2 ? 0.45 : stufe === 1 ? 0.85 : 1, stufe === 2 ? 0.8 : stufe === 1 ? 0.85 : 1);
    if (stufe === 3) g.scale.setScalar(1);
    g.children.forEach(c => {
      if (c.userData.knochen) { c.visible = stufe === 3; return; }
      if (c.userData.pfuetze) { c.visible = stufe > 0; return; }
      c.visible = stufe !== 3;
      if (c.userData.kipp) c.userData.kipp.rotation.x = umkippWinkel(w).winkel;   // 🦴 v73: umkippen!
      const farbe = stufe ? (stufe === 1 ? '#bff0b0' : '#8fe08a') : w.opfer ? w.opfer.farbe : '#ffffff';
      c.traverse(m => { if (m.isMesh && !m.userData.fest) m.material.color.set(farbe); });   // (Beine, Knochen und Bissrand behalten ihre Farbe)
    });
  });
}

// ----- Jedes Bild: 3D zeichnen -----
function d3Zeichnen() {
  const T = D3.T, R = D3.renderer, c = R.domElement;
  if (D3.dekoRef !== deko) d3WeltBauen();
  const w = c.clientWidth || W, h = c.clientHeight || H;
  if (w !== D3.w || h !== D3.h) { D3.w = w; D3.h = h; R.setSize(w, h, false); D3.kam.aspect = w / h; D3.kam.updateProjectionMatrix(); }
  if (d3Gefangen() && (zustand !== 'spiel' || miniSpiel)) document.exitPointerLock();   // Für Mini-Spiele und Treffen brauchst du die Maus
  // Kamera = deine Augen
  // 🧗 Wand-Schacht (Raumschiff/Burg): Du kletterst HOCH in die Wand und guckst durchs Gitter raus
  const wandG = spieler.lebt && spieler.inGrube != null ? KARTE.gruben[spieler.inGrube] : null;
  const wandR = wandG && wandG.wand ? (wandG.wand === 'oben' ? -1 : 1) : 0;
  const augenZiel = !spieler.lebt ? D3_AUGEN_GEIST + Math.sin(zeit * 2) * 0.1
    : wandR ? (KARTE.wandStil === 'burg' ? D3_AUGEN_TUER : D3_AUGEN_SCHACHT)
    : spieler.inGrube != null ? D3_AUGEN_GRUBE : D3_AUGEN;
  D3.augen = D3.augen == null ? augenZiel : D3.augen + (augenZiel - D3.augen) * 0.15;   // 🕳️ Weich runter in die Grube (und wieder rauf)
  D3.wandVersatz = (D3.wandVersatz || 0) + (wandR * 31 - (D3.wandVersatz || 0)) * 0.15;   // 28 Pixel bis zur Wand + 3 Pixel: ganz vorne im Schacht-Tunnel (dann siehst du am meisten)
  if (D3.gitter) D3.gitter.forEach((gg, gi) => { if (gg) gg.visible = !(wandR && spieler.inGrube === gi); });   // 👀 Von innen versperrt das Gitter nicht die Sicht
  if (wandG !== D3.letzterSchacht) {   // Gerade reingeklettert (oder gewechselt): Blick nach draußen
    if (wandR) D3.yaw = wandR < 0 ? Math.PI : 0;
    D3.letzterSchacht = wandG;
  }
  const augen = D3.augen;
  const wippen = spieler.laeuft && spieler.lebt ? Math.abs(Math.sin(spieler.phase * 0.5)) * 0.05 : 0;
  D3.kam.position.set(spieler.x * METER, augen + wippen, (spieler.y + D3.wandVersatz) * METER);
  D3.kam.rotation.set(D3.pitch, D3.yaw, 0);
  // Nebel = wie weit du siehst (Nacht, Nebel-Sabotage, Wolf sieht weiter, Geister sehen alles)
  const nebel = sabotage && sabotage.art === 'nebel', weit = sicht * METER;
  D3.szene.fog.color.set(nebel ? (KARTE.tiefsee ? '#1c1430' : '#5a5f6e') : (KARTE.tiefsee ? '#06314f' : '#141a3a'));   // 🌊 Unter Wasser ist alles blau (und die Tinte dunkel-lila) D3.szene.background.copy(D3.szene.fog.color);
  D3.szene.fog.near = weit * 0.45; D3.szene.fog.far = weit * 1.35;
  // 🔦 Werwolf-Jagd: Die Welt wird dunkel, du hast eine Taschenlampe
  const lampe = !!(lampenModus() && spieler.lebt && zustand === 'spiel');
  if (lampe && !D3.lampe) {
    D3.lampe = new T.SpotLight('#fff1c8', 9, 15, 0.5, 0.5, 1);
    const ziel = new T.Object3D(); ziel.position.set(0, -0.25, -1);
    D3.lampe.position.set(0.15, -0.1, 0); D3.lampe.target = ziel;
    D3.kam.add(D3.lampe, ziel);
    if (!D3.kam.parent) D3.szene.add(D3.kam);
  }
  if (D3.lampe) D3.lampe.visible = lampe;
  const hell = lampe ? 0.22 : 1;
  if (D3.hemi) { D3.hemi.intensity = 1.1 * hell; D3.mond.intensity = 0.9 * hell; D3.amb.intensity = 0.25 * hell; }
  // Welt-Dinge, die sich ändern
  D3.glockeMat.color.set(fluchAktiv() ? '#9b59ff' : glockeGenutzt ? '#999999' : '#f1c40f');   // 🌀 lila = verflucht
  D3.laterneMat.color.set(nebel ? '#555555' : '#ffe680'); D3.laterneLicht.intensity = nebel ? 0 : 6;
  const offen = sabotage && sabotage.art === 'gatter';
  D3.tor.rotation.y += ((offen ? -1.3 : 0) - D3.tor.rotation.y) * 0.1;
  if (D3.schleuse) {   // 🚀 Schiebetüren gehen auf, Lampe blinkt rot
    const S2 = D3.schleuse, ziel = offen ? 1.85 : 0.95;
    S2.rechts.position.x += (S2.x + ziel - S2.rechts.position.x) * 0.08; S2.links.position.x += (S2.x - ziel - S2.links.position.x) * 0.08;
    D3.lampeSchleuse.color.set(offen ? (Math.floor(zeit * 4) % 2 ? '#ff3b3b' : '#661515') : '#4ade80');
  }
  const torText = offen ? '🚪 Gatter (OFFEN!)' : '🚪 Gatter';
  if (D3.torSchild.userData.text !== torText) { D3.torSchild.userData.text = torText; D3.torSchild.userData.malen(torText, offen ? '#ff6b6b' : '#ffffff'); }
  for (const d of D3.drehen) d.obj.rotation[d.achse] += d.tempo / 60;
  D3.orte.forEach((o, i) => { o.ausrufe.visible = spieler.aufgaben.includes(i) && (spieler.lebt || !jagdZ); o.ausrufe.position.y = 2.3 + Math.sin(zeit * 4) * 0.12; });
  for (const fi of D3.fische || []) {   // 🐟 Fische in den Glasröhren schwimmen hin und her
    const u = ((fi.u + zeit * fi.tempo) % 1 + 1) % 1, y = fi.hoehe + Math.sin(zeit * 1.7 + fi.u * 20) * 0.1;
    if (fi.b >= fi.t) { fi.f.position.set(fi.x0 + 0.25 + u * (fi.b - 0.5), y, fi.z0 + fi.t / 2); fi.f.rotation.y = fi.tempo > 0 ? 0 : Math.PI; }
    else { fi.f.position.set(fi.x0 + fi.b / 2, y, fi.z0 + 0.25 + u * (fi.t - 0.5)); fi.f.rotation.y = fi.tempo > 0 ? -Math.PI / 2 : Math.PI / 2; }
  }
  if (D3.schnee) { const p = D3.schnee.geometry.attributes.position, hoch = D3.schnee.funken; for (let k = 1; k < p.array.length; k += 3) { p.array[k] += hoch ? 0.012 : -0.02; if (p.array[k] < 0) p.array[k] = 10; if (p.array[k] > 10) p.array[k] = 0; } p.needsUpdate = true; D3.schnee.position.set(spieler.x * METER, 0, spieler.y * METER); }
  for (const s of schafe) d3SchafZeigen(s);
  for (const k of kopien) d3SchafZeigen(k);   // 👥
  d3TiereZeigen();   // 🐾
  for (const [s, m] of D3.schafe) if (!schafe.includes(s) && !kopien.includes(s)) { D3.szene.remove(m.g); D3.schafe.delete(s); }
  d3WolleZeigen();
  R.render(D3.szene, D3.kam);
}

// ----- Über dem 3D-Bild: Fadenkreuz, Pfeil zur Sabotage, Mini-Karte -----
function d3ImBlick(liste, maxWinkel = 0.45) {   // Welches Tier ist in der Mitte vom Bild?
  const fx = -Math.sin(D3.yaw), fy = -Math.cos(D3.yaw);
  let best = null, bw = maxWinkel;
  for (const s of liste) {
    const dx = s.x - spieler.x, dy = s.y - spieler.y, l = Math.hypot(dx, dy) || 1;
    const w = Math.acos(begrenzt((dx * fx + dy * fy) / l, -1, 1));
    if (w < bw) { bw = w; best = s; }
  }
  return best;
}
function d3HirtenKlick() {   // 🧑‍🌾 Schäfer in 3D: Das Tier in der Bildmitte bekommt den Hirtenstab!
  const ziel = d3ImBlick(stabZiele(spieler));
  if (ziel) hirtenstab(spieler, ziel);
  else zeigeNachricht('🧑‍🌾 Kein Tier in der Mitte vom Bild! Schau ein Tier mit gelbem Ring an.', 2);
}
function d3Pfeil(ziel, farbe, text1) {   // Ein Pfeil oben in der Mitte zeigt, wohin du musst
  const a = Math.atan2(ziel.x - spieler.x, -(ziel.y - spieler.y)) + D3.yaw;
  ctx.save(); ctx.translate(W / 2, 98); ctx.rotate(a);
  ctx.fillStyle = farbe; ctx.strokeStyle = '#000'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(16, 10); ctx.lineTo(5, 6); ctx.lineTo(5, 22); ctx.lineTo(-5, 22); ctx.lineTo(-5, 6); ctx.lineTo(-16, 10); ctx.closePath(); ctx.stroke(); ctx.fill();
  ctx.restore();
  text(text1, W / 2, 140, 13, farbe);
}
function d3Minikarte() {
  const M = MINIKARTE, sx = M.w / WELT_B, sy = M.h / WELT_H, P = p => [M.x + p.x * sx, M.y + p.y * sy];
  ctx.fillStyle = 'rgba(20,20,50,0.8)'; rundesRechteck(M.x - 5, M.y - 5, M.w + 10, M.h + 10, 8); ctx.fill();
  ctx.fillStyle = KARTE.boden; ctx.fillRect(M.x, M.y, M.w, M.h);
  if (KARTE.waende) { for (const w of KARTE.waende) { ctx.fillStyle = w.wasser ? (w.lava ? '#ff6b3d' : '#3a9ad9') : '#1b2030'; const [x, y] = P(w); ctx.fillRect(x, y, w.b * sx, w.h * sy); } }
  else {
    ctx.strokeStyle = KARTE.weg; ctx.lineWidth = 3;
    for (const o of ORTE) { ctx.beginPath(); ctx.moveTo(...P(GLOCKE)); ctx.lineTo(...P(o)); ctx.stroke(); }
  }
  ORTE.forEach((o, i) => {
    const [x, y] = P(o), aufgabe = spieler.aufgaben.includes(i) && (spieler.lebt || !jagdZ);
    ctx.fillStyle = aufgabe ? '#ffd166' : '#6b5b4a'; ctx.beginPath(); ctx.arc(x, y, aufgabe ? 5 : 3.5, 0, 7); ctx.fill();
  });
  const [gx, gy] = P(GLOCKE); ctx.fillStyle = glockeGenutzt ? '#999' : '#f1c40f'; ctx.fillRect(gx - 3, gy - 3, 6, 6);
  if (darfInGrube(spieler)) for (const g of KARTE.gruben) { const [x, y] = P(g); ctx.fillStyle = '#140c06'; ctx.beginPath(); ctx.arc(x, y, 3, 0, 7); ctx.fill(); }
  if (sabotage && Math.sin(zeit * 8) > 0) { const [x, y] = P(sabotagePunkt()); ctx.fillStyle = '#ff6b6b'; ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fill(); }
  // Du (Pfeil in deine Blickrichtung)
  const [px, py] = P(spieler);
  ctx.save(); ctx.translate(px, py); ctx.rotate(-D3.yaw);
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(0, -7); ctx.lineTo(5, 5); ctx.lineTo(0, 2); ctx.lineTo(-5, 5); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}
function d3Overlay() {
  if (zustand !== 'spiel') return;
  if (!miniSpiel) {
    // Fadenkreuz
    ctx.strokeStyle = zielModus ? '#ffd166' : 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(W / 2 - 8, H / 2); ctx.lineTo(W / 2 + 8, H / 2); ctx.moveTo(W / 2, H / 2 - 8); ctx.lineTo(W / 2, H / 2 + 8); ctx.stroke();
    if (zielModus) { const z = d3ImBlick(stabZiele(spieler)); text(z ? `🧑‍🌾 Klick = Hirtenstab auf ${z.name}!` : '🧑‍🌾 Schau ein Tier mit gelbem Ring an!', W / 2, H / 2 + 40, 15, '#ffd166'); }
    if (!touchModus && !d3Gefangen()) text('🖱️ Klick ins Bild, um dich umzuschauen', W / 2, H / 2 + 70, 14, '#c9c3ff');
  }
  if (sabotage) d3Pfeil(sabotagePunkt(), sabotage.art === 'fluch' ? '#c98bff' : '#ff6b6b', sabotage.art === 'nebel' ? 'Zur Laterne!' : sabotage.art === 'fluch' ? 'Zur Glocke!' : 'Zum Gatter!');
  d3Minikarte();
}

// ===== Eingabe =====
addEventListener('keydown', e => {
  tonStart();
  const k = e.key.toLowerCase();
  tasten[k] = true;
  if (k === 'm' && !e.repeat) tonUmschalten();
  if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'e'].includes(k)) touchModus = false;
  if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault();
  if (e.repeat) return;
  if (mp.aktiv && !miniSpiel && (k === 't' || (k === 'enter' && (zustand === 'spiel' || zustand === 'treffen')))) { e.preventDefault(); chatOeffnen(); return; }
  if (k === 'v' && ['spiel', 'treffen', 'ende', 'titel'].includes(zustand)) { d3Umschalten(); return; }   // 🎮 V = 3D an/aus
  if (mp.rolle === 'gast' && (zustand === 'titel' || zustand === 'ende')) return;   // Der Gastgeber startet das Spiel
  if (zustand === 'neues') { neuesTaste(k); return; }   // 📰
  if (zustand === 'einstellungen' && k === 'escape') zustand = 'titel';
  else if (zustand === 'rollen' && k === 'escape') zustand = 'einstellungen';
  else if (zustand === 'titel' && (k === 'arrowleft' || k === 'arrowright')) kartenNr = (kartenNr + (k === 'arrowright' ? 1 : KARTEN.length - 1)) % KARTEN.length;
  else if (zustand === 'titel' && (k === 'enter' || k === ' ')) starteMitKarte(kartenNr);
  else if (zustand === 'intro' && (k === 'enter' || k === ' ') && intro > 0.5) introWeiter();
  else if (zustand === 'cutscene' && (k === 'enter' || k === ' ') && cutscene.t > 1) endeCutscene();
  else if (zustand === 'spiel' && beweisWahl && ['1', '2', '3'].includes(k)) beweisSchicken(BEWEIS_ITEMS[Number(k) - 1].art);   // 📦
  else if (zustand === 'spiel' && beweisWahl && k === 'escape') beweisWahl = null;
  else if (zustand === 'spiel' && verkleidWahl && /^[1-9]$/.test(k)) verkleidenAls(verkleidZiele()[Number(k) - 1]);   // 🎭
  else if (zustand === 'spiel' && verkleidWahl && k === 'escape') verkleidWahl = false;
  else if (notizOffen && k === 'escape' && (zustand === 'spiel' || zustand === 'treffen')) notizOffen = false;   // 📒
  else if ((zustand === 'spiel' && !miniSpiel || zustand === 'treffen') && k === 'n' && spieler && spieler.rolle === 'mordschaf') notizUmschalten();   // 📒 v70
  else if (zustand === 'spiel' && !miniSpiel && k === 'q') { if (snsAn() && spielerIstWolf && spieler.lebt) snsQ(); else nutzeFaehigkeit(); }
  else if (zustand === 'spiel' && zielModus && k === 'escape') zielModus = false;
  else if (zustand === 'ende' && (k === 'enter' || k === ' ') && zeit - ende.seit > 1) neuesSpiel();
  else if (zustand === 'spiel' && spieler.inGrube != null && ['arrowleft', 'a', 'arrowright', 'd', 'e', ' ', '1', '2', '3'].includes(k)) grubenTaste(k);
  else if (zustand === 'spiel' && miniSpiel) miniTaste(k);
  else if (zustand === 'spiel' && (k === 'e' || k === ' ')) aktion();
  else if (zustand === 'spiel' && k === 'r') aktionMitArt(spieler.rolle === 'geier' ? 'geier' : 'melden');   // 📢
  else if (zustand === 'spiel' && k === 'f') aktionMitArt('fressen');   // 🐺
  else if (zustand === 'spiel' && k === 'g') aktionMitArt('grube');   // 🕳️
  else if (zustand === 'spiel' && spielerIstWolf && ['1', '2', '3'].includes(k)) wolfSabotage({ 1: 'nebel', 2: 'gatter', 3: 'fluch' }[k]);
});
addEventListener('keyup', e => {
  const k = e.key.toLowerCase();
  tasten[k] = false;
  if (miniSpiel && miniSpiel.art === 'eimer' && (k === ' ' || k === 'e')) miniLos();
});
addEventListener('blur', () => { for (const k in tasten) tasten[k] = false; });

function punkt(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
}
canvas.addEventListener('pointerdown', e => {
  tonStart();
  if (d3Gefangen()) {   // 🎮 3D mit gefangener Maus: Klick = Aktion (oder Hirtenstab)
    if (zustand === 'spiel' && !miniSpiel) { if (zielModus) d3HirtenKlick(); else if (spieler.inGrube == null) aktion(); }
    return;
  }
  if (e.pointerType === 'touch' || e.pointerType === 'pen') touchModus = true;
  else if (e.pointerType === 'mouse' && !(window.Handy && Handy.aktiv)) touchModus = false;   // (📱 ?handy=1 am PC: Handy-Knöpfe bleiben)
  const p = punkt(e);
  if (imRechteck(p, KNOPF_3D) && ['spiel', 'treffen', 'ende'].includes(zustand)) { d3Umschalten(); return; }   // 🎮 3D an/aus

  // Ton-Knopf oben rechts
  if (imRechteck(p, TON_KNOPF) && zustand !== 'intro' && zustand !== 'cutscene') { tonUmschalten(); return; }

  // Joystick (nur am Handy)
  if (touchModus && zustand === 'spiel' && !miniSpiel && spieler.inGrube == null && dist(p, JOY) < JOY.r + 45) {
    joystick.id = e.pointerId;
    joystickSetzen(p);
    klickZiel = null;
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* egal */ }
    return;
  }

  maus = p;
  if (zustand === 'einstellungen') { klickEinstellungen(p); return; }
  if (zustand === 'rollen') { klickRollenMenue(p); return; }
  if (zustand === 'shop') { klickShop(p); return; }   // 🛍️
  if (zustand === 'neues') { klickNeues(p); return; }   // 📰
  if (mp.rolle === 'gast' && (zustand === 'titel' || zustand === 'ende')) return;   // Der Gastgeber startet das Spiel
  if (zustand === 'titel') {
    if (imRechteck(p, EIGENES_KNOPF)) { zustand = 'einstellungen'; return; }
    if (imRechteck(p, SHOP_KNOPF)) { zustand = 'shop'; sound.klack(); return; }   // 🛍️
    if (imRechteck(p, NEUES_KNOPF)) { neuesOeffnen(); return; }   // 📰
    if (imRechteck(p, JAGD_KNOPF)) { starteJagd(); return; }
    if (imRechteck(p, SNS_KNOPF)) { starteSNS(); return; }   // 🎭
    const nr = titelKarteBei(p); if (nr !== null) starteMitKarte(nr); return;
  }
  if (zustand === 'intro') { if (intro > 0.5) introWeiter(); return; }
  if (zustand === 'ende') { if (zeit - ende.seit > 1) zustand = 'titel'; return; }
  if (zustand === 'cutscene') { if (cutscene.t > 1) endeCutscene(); return; }
  if (zustand === 'treffen') { klickTreffen(p); return; }
  if (zustand === 'spiel' && notizOffen && notizKlick(p)) return;   // 📒 v70
  if (zustand === 'spiel' && miniSpiel) { miniDruck(p); return; }
  if (zustand === 'spiel' && beweisKlick(p)) return;   // 📦
  if (zustand === 'spiel' && verkleidKlick(p)) return;   // 🎭
  if (zustand === 'spiel') {
    if (touchModus && dist(p, FAEHIGKEIT_RUND) < FAEHIGKEIT_RUND.r + 8 && rollenAktion()) { nutzeFaehigkeit(); return; }
    if (!touchModus && imRechteck(p, ROLLE_KNOPF)) { nutzeFaehigkeit(); return; }
    if (zielModus) { if (d3Aktiv()) d3HirtenKlick(); else hirtenKlick(p); return; }
    if (spielerIstWolf && imRechteck(p, SAB_NEBEL)) { wolfSabotage('nebel'); return; }
    if (spielerIstWolf && imRechteck(p, SAB_GATTER)) { wolfSabotage('gatter'); return; }
    if (spielerIstWolf && imRechteck(p, SAB_FLUCH)) { wolfSabotage('fluch'); return; }
    if (spieler.inGrube != null) { grubenKlick(p); return; }
    const knopf = aktionsKnoepfe().find(k => dist(p, k) < AKTIONS_R + 4);   // 🎮
    if (knopf) { aktionMitArt(knopf.art); return; }
    if (d3Aktiv()) {   // 🎮 3D: Maus fangen (zum Umschauen) – am Handy: mit dem Finger wischen
      if (touchModus) { D3.blickFinger = e.pointerId; D3.blickX = p.x; D3.blickY = p.y; try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* egal */ } }
      else { try { const r = canvas.requestPointerLock(); if (r && r.catch) r.catch(() => {}); } catch (err) { /* egal */ } }
      return;
    }
    klickZiel = { x: p.x + kamera.x, y: p.y + kamera.y };
  }
});
canvas.addEventListener('pointermove', e => {
  if (D3.an && d3Gefangen()) { D3.yaw -= (e.movementX || 0) * D3_MAUS; D3.pitch = begrenzt(D3.pitch - (e.movementY || 0) * D3_MAUS, -1.2, 1.2); return; }   // 🎮 Umschauen
  if (e.pointerId === D3.blickFinger) { const q = punkt(e); D3.yaw -= (q.x - D3.blickX) * 0.006; D3.pitch = begrenzt(D3.pitch - (q.y - D3.blickY) * 0.005, -1, 1); D3.blickX = q.x; D3.blickY = q.y; return; }
  if (e.pointerId === joystick.id) { joystickSetzen(punkt(e)); return; }
  maus = punkt(e);
  if (miniSpiel) { miniBewegt(maus); return; }
  if (e.buttons && zustand === 'spiel' && klickZiel) {
    klickZiel = { x: maus.x + kamera.x, y: maus.y + kamera.y };
  }
});
function loslassen(e) {
  if (e.pointerId === D3.blickFinger) { D3.blickFinger = null; return; }
  if (e.pointerId === joystick.id) { joystickLos(); return; }
  if (miniSpiel) miniLos();
}
addEventListener('pointerup', loslassen);
addEventListener('pointercancel', loslassen);
canvas.addEventListener('contextmenu', e => e.preventDefault());   // kein Menü bei langem Drücken

// =====================================================================
// ===== 🌐 Multiplayer + 💬 Chat (mit PeerJS – wie bei ARAG und Farming) =====
// =====================================================================
// Einer macht einen Raum auf (Gastgeber). Die anderen geben den Code ein.
// Der Gastgeber rechnet das ganze Spiel (Bots, Wolf, Treffen ...) und schickt allen 15-mal pro Sekunde, wo alle sind.
// Jeder Gast steuert ein Schaf (vielleicht ist er ja der Wolf! 🐺) und schickt, was er tut.
// Auch Mitspieler haben Spezial-Rollen! Ihre Fähigkeit schicken sie an den Gastgeber, der sie ausrechnet (gastFaehigkeit).
// Gast-Wölfe können auch durch die Gruben schleichen.
const MP_PEERJS = 'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js';
const MP_VORSILBE = 'schafspelz-herde-';
const MP_MAX = 6;                    // So viele echte Spieler (mit Gastgeber)
const MP_HOST_NAME = 'Schneeflocke'; // So heißt das Schaf vom Gastgeber
const MP_RATE = 15;
const MP_ABSTIMM_ZEIT = 60;          // So viele Sekunden hat man beim Treffen zum Abstimmen
const mp = {
  aktiv: false, rolle: null, code: '', peer: null, conn: null, ich: '', andere: new Map(), takt: 0,
  stimmen: new Map(), treffenStart: 0, ergebnisZeit: 0, gewaehlt: false, fortschritt: 0, hostZustand: 'titel', letzterZustand: 'titel', chatZeit: -9,
};
const r1 = v => Math.round(v * 10) / 10;
const $mp = id => document.getElementById(id);
function simLaeuft() { return zustand === 'spiel' || (mp.rolle === 'host' && zustand === 'cutscene' && cutscene && cutscene.art === 'gefressen'); }
function mpStatus(t) { $mp('mp-status').textContent = t; }
function mpLobbyZeigen() {
  for (const id of ['mp-erstellen', 'mp-oder', 'mp-zeile']) $mp(id).style.display = mp.aktiv ? 'none' : '';
  const liste = $mp('mp-liste');
  liste.innerHTML = '';
  if (!mp.aktiv) return;
  const namen = mp.rolle === 'host'
    ? [{ name: MP_HOST_NAME + ' (du)', farbe: '#ffffff' }, ...[...mp.andere.values()].map(g => ({ name: g.name, farbe: g.farbe }))]
    : mp.lobby || [];
  for (const n of namen) {
    const z = document.createElement('div');
    z.textContent = '🐑 ' + n.name;
    z.style.color = n.farbe;
    liste.appendChild(z);
  }
  mpStatus(mp.rolle === 'host'
    ? `✅ Raum ${mp.code} – sag den Code deinen Freunden! Wenn alle da sind: Karte anklicken zum Starten.`
    : `✅ Raum ${mp.code} – warte, bis der Gastgeber startet ...`);
}
function mpFehlerText(e) {
  if (e && (e.type === 'network' || e.type === 'server-error')) return 'Keine Verbindung zum Vermittlungs-Server (Internet?)';
  return (e && (e.type || e.message)) || 'unbekannter Fehler';
}
function mpLadePeerJS() {
  if (window.Peer) return Promise.resolve();
  return new Promise((ok, fehler) => {
    const sc = document.createElement('script');
    sc.src = MP_PEERJS; sc.onload = ok; sc.onerror = () => fehler(new Error('PeerJS nicht geladen'));
    document.head.appendChild(sc);
  });
}
function mpNeuerCode() {
  const z = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let c = '';
  for (let k = 0; k < 4; k++) c += z[Math.floor(Math.random() * z.length)];
  return c;
}
function mpSendeAn(g, n) { try { if (g && g.conn && g.conn.open) g.conn.send(n); } catch (e) { /* egal */ } }
function mpAnAlle(n) { for (const g of mp.andere.values()) mpSendeAn(g, n); }
function mpSende(n) { try { if (mp.conn && mp.conn.open) mp.conn.send(n); } catch (e) { /* egal */ } }
const mpGastVon = s => s && s.mensch ? mp.andere.get(s.mensch) : null;
function mpNachrichtAn(s, text) { mpSendeAn(mpGastVon(s), { t: 'nachricht', text }); }
function mpLobbySenden() {
  const lobby = [{ name: MP_HOST_NAME, farbe: '#ffffff' }, ...[...mp.andere.values()].map(g => ({ name: g.name, farbe: g.farbe }))];
  mpAnAlle({ t: 'lobby', lobby });
}

// ----- Gastgeber -----
async function mpRaumErstellen(versuch = 0) {
  if (mp.peer && versuch === 0) return;
  mpStatus('⏳ Raum wird erstellt ...');
  try { await mpLadePeerJS(); } catch (e) { mpStatus('❌ Multiplayer konnte nicht geladen werden (Internet?)'); return; }
  const code = mpNeuerCode();
  const peer = new window.Peer(MP_VORSILBE + code);
  mp.peer = peer;
  peer.on('open', id => {
    Object.assign(mp, { aktiv: true, rolle: 'host', code, ich: id });
    mpLobbyZeigen(); chatZeigen();
    chatSystem(`🌐 Raum ${code} ist offen! Chatten mit T oder Enter.`);
  });
  peer.on('connection', conn => mpNeuerGast(conn));
  peer.on('disconnected', () => { try { if (mp.peer === peer) peer.reconnect(); } catch (e) { /* egal */ } });
  peer.on('error', e => {
    if (e.type === 'unavailable-id' && versuch < 3) { peer.destroy(); mp.peer = null; mpRaumErstellen(versuch + 1); return; }
    if (!mp.aktiv) { peer.destroy(); mp.peer = null; mpStatus('❌ ' + mpFehlerText(e)); }
  });
}
function mpNeuerGast(conn) {
  conn.on('open', () => {
    const belegt = new Set([...mp.andere.values()].map(g => g.nr));
    let nr = 1;
    while (belegt.has(nr)) nr++;
    if (nr >= MP_MAX) { conn.send({ t: 'voll' }); setTimeout(() => conn.close(), 500); return; }
    // Jeder Gast bekommt den Namen und die Farbe vom Schaf, das er später spielt
    const g = { id: conn.peer, conn, nr, name: NAMEN[nr - 1], farbe: FARBEN[nr - 1], schaf: null, letzterChat: -9 };
    mp.andere.set(g.id, g);
    conn.send({ t: 'hallo', nr, name: g.name, farbe: g.farbe, code: mp.code });
    mpLobbySenden(); mpLobbyZeigen();
    chatSystem(`👋 ${g.name} ist da!`, true);
    sound.glocke();
    if (zustand !== 'titel') { conn.send({ t: 'nachricht', text: '⏳ Das Spiel läuft schon – beim nächsten Spiel bist du dabei!' }); }
  });
  conn.on('data', d => { const g = mp.andere.get(conn.peer); if (g) mpVomGast(g, d); });
  conn.on('close', () => mpGastWeg(conn.peer));
  conn.on('error', () => mpGastWeg(conn.peer));
}
function mpGastWeg(id) {
  const g = mp.andere.get(id);
  if (!g) return;
  mp.andere.delete(id);
  if (g.schaf) { g.schaf.mensch = null; }   // Ein Computer übernimmt sein Schaf
  chatSystem(`👋 ${g.name} hat das Spiel verlassen.`, true);
  mpLobbySenden(); mpLobbyZeigen();
}
// Spielstart: Die ersten Plätze in der Herde bekommen die Gäste
function mpSpielStart() {
  for (const s of schafe) s.mensch = null;
  mp.stimmen = new Map(); mp.gewaehlt = false;
  // Jeder behält seine Rolle! (Der Gastgeber seine eigene, die Gäste die vom Computer-Schaf, das sie übernehmen)
  for (const g of mp.andere.values()) {
    const s = schafe[g.nr];
    g.schaf = null;
    if (!s || s.istSpieler) { mpSendeAn(g, { t: 'nachricht', text: '😢 Kein Platz mehr in der Herde – stell mehr Schafe ein!' }); continue; }
    s.mensch = g.id; g.schaf = s;
    s.name = g.name; s.farbe = g.farbe;
    s.ziel = null; s.jagt = null; s.grubenPlan = null;
    s.faehigkeit = 0; s.geschuetzt = false; s.verdacht = null; s.meldet = false;
    if (s.istWolf) s.cooldown = 12;
    else if (!jagdZ && !s.gesamt && s.rolle !== 'ziege' && s.rolle !== 'schaefer' && s.rolle !== 'geier') { s.aufgaben = mischen(ORTE.map((o, i) => i)).slice(0, 4); s.gesamt = 4; s.erledigt = 0; }
    s.alleAufgaben = [...s.aufgaben];
  }
  for (const g of mp.andere.values()) if (g.schaf) g.schaf.outfit = outfitPruefen(g.outfit);   // 🛍️ Mitspieler tragen ihre eigenen Sachen
  const namen = schafe.map(s => [s.istSpieler ? MP_HOST_NAME : s.name, s.farbe]);
  for (const g of mp.andere.values()) {
    if (!g.schaf) continue;
    const s = g.schaf;
    mpSendeAn(g, {
      t: 'start', karte: kartenNr, E, nr: schafe.indexOf(s), namen, outfits: schafe.map(x => x.outfit || {}),
      istWolf: s.istWolf, woelfe: s.istWolf || jagdZ ? woelfe.map(w => schafe.indexOf(w)) : [], rolle: s.rolle,   // (Bei der Werwolf-Jagd wissen alle, wer der Werwolf ist)
      aufgaben: s.istWolf ? [] : s.aufgaben,
      pos: schafe.map(x => [Math.round(x.x), Math.round(x.y)]),
    });
  }
  chatSystem('🐑 Das Spiel startet! Viel Glück!', true);
}
function mpAlleTeleportieren() {
  for (const g of mp.andere.values()) if (g.schaf) mpSendeAn(g, { t: 'teleport', x: Math.round(g.schaf.x), y: Math.round(g.schaf.y) });
}
function mpGefressen(opfer, w) {
  mpSendeAn(mpGastVon(opfer), { t: 'gefressen', wolf: schafe.indexOf(w), variante: fressArtWaehlen(w) });
}
// Herden-Treffen: jedem Gast seine eigene Sicht schicken
function mpTreffenGestartet(melder, fund) {
  mp.stimmen = new Map(); mp.gewaehlt = false; mp.treffenStart = zeit;
  treffen.grund = fund ? `${melder.name} hat Wolle von ${fund.opfer.name} gefunden! 😱` : `${melder.name} hat die Glocke geläutet! 🔔`;
  mpTreffenSenden();
  chatSystem('🔔 Herden-Treffen! Redet hier im Chat, wer der Wolf ist!', true);
}
function mpTreffenSenden() {
  for (const g of mp.andere.values()) {
    if (!g.schaf) continue;
    const ich = g.schaf;
    const aus = treffen.lebende.map(s => {
      if (s === ich && treffen.luege && treffen.luege.von === ich) return `🤥 Du hast gelogen: „${treffen.luege.satz}“`;
      if (s === ich) return ich.istWolf ? 'Das bist du (der Wolf 🤫). Wen willst du verdächtigen?' : 'Das bist du! Wen hältst du für den Wolf?';
      if (s.istSpieler && treffen.luege && treffen.luege.von === s) return treffen.luege.satz;   // Der Gastgeber hat gelogen
      if (s.istSpieler) return '💬 Echter Mitspieler – lies den Chat!';
      return treffen.aussagen.get(s) || '';
    });
    mpSendeAn(g, {
      t: 'treffen', grund: treffen.grund, leb: treffen.lebende.map(s => schafe.indexOf(s)), aus, phase: treffen.phase,
      st: treffen.stimmen ? [...treffen.stimmen].map(([w, z]) => [schafe.indexOf(w), z ? schafe.indexOf(z) : -1]) : null,
      raus: treffen.raus ? schafe.indexOf(treffen.raus) : -1, skip: treffen.skip, erg: treffen.ergebnis, start: zeit - mp.treffenStart,
      lg: treffen.luege ? schafe.indexOf(treffen.luege.von) : -1,
      sr: ich.rolle === 'schlachter' ? schlachtUebrig(ich) : 0,   // 🔪 So oft darfst du noch raten
      sl: treffen.schlacht ? [treffen.schlacht.richtig && treffen.schlacht.von !== ich ? -1 : schafe.indexOf(treffen.schlacht.von),   // 🔪 (Wer richtig geraten hat, bleibt geheim!)
        schafe.indexOf(treffen.schlacht.wer), treffen.schlacht.rolle, treffen.schlacht.richtig ? 1 : 0, zeit - treffen.schlacht.t0, treffen.schlacht.nr, treffen.schlacht.art === 'hammer' ? 1 : 0] : null,
      ls: treffen.lasso ? [schafe.indexOf(treffen.lasso.von), schafe.indexOf(treffen.lasso.wer), treffen.lasso.wolf ? 1 : 0, treffen.lasso.ziege ? 1 : 0, zeit - treffen.lasso.t0] : null,
    });
  }
}
function mpErgebnis() { mp.ergebnisZeit = zeit; mpTreffenSenden(); }
function mpKlickTreffen(p) {
  if (treffen.phase === 'waehlen') {
    if (!spieler.lebt || mp.gewaehlt || schlachtLaeuft()) return;
    if (schlachtKlick(p)) return;
    if (luegeKlick(p)) return;
    if (hammerKlick(p)) return;
    let wahl;
    for (const k of kartenRechtecke()) if (!k.s.istSpieler && imRechteck(p, k)) wahl = k.s;
    if (wahl === undefined && imRechteck(p, SKIP_KNOPF)) wahl = null;
    if (wahl === undefined) return;
    mp.gewaehlt = true;
    ton(660, 0, 0.08, 'triangle', 0.1);
    if (mp.rolle === 'host') { mp.stimmen.set(spieler, wahl); mpAbstimmungPruefen(); }
    else mpSende({ t: 'stimme', z: wahl ? schafe.indexOf(wahl) : -1 });
  } else if (lassoKlick(p)) {
    // 🤠 Vote gestoppt!
  } else if (mp.rolle === 'host' && imRechteck(p, WEITER_KNOPF)) weiterNachAbstimmung();
}
function mpAbstimmungPruefen() {
  if (!treffen || treffen.phase !== 'waehlen' || schlachtLaeuft()) return;   // (🔪 Erst die Rate-Show)
  const menschen = treffen.lebende.filter(s => s.istSpieler || (s.mensch && mp.andere.has(s.mensch)));
  const alle = menschen.every(s => mp.stimmen.has(s));
  if (alle || zeit - mp.treffenStart > MP_ABSTIMM_ZEIT) abstimmen(null);
}
// Nachrichten von Gästen
function mpVomGast(g, d) {
  if (!d || !d.t) return;
  const s = g.schaf;
  if (d.t === 'chat') { mpChatVerteilen(g, d.text); return; }
  if (d.t === 'outfit') { g.outfit = outfitPruefen(d.o); return; }   // 🛍️
  if (!s) return;
  switch (d.t) {
    case 'pos': if (s.inGrube != null) break;   // (In der Grube bestimmt der Gastgeber, wo du bist)
      if (jagdZ && s.istWolf && jagdZ.phase === 'zaehlen') break;   // 🙈 Der Werwolf zählt noch!
      s.x = begrenzt(d.x, 50, WELT_B - 50); s.y = begrenzt(d.y, 60, WELT_H - 50); s.richtung = d.r; s.laeuft = !!d.l; if (s.laeuft) s.phase += 0.8; break;
    case 'aufgabe': if ((s.lebt || !jagdZ) && s.aufgaben.includes(d.nr)) { s.aufgaben = s.aufgaben.filter(i => i !== d.nr); s.erledigt++; if (jagdZ) jagdAufgabeGeschafft(s); else beweisAufgabe(s, d.nr); } break;
    case 'melden': { const w = wolle[d.w]; if (zustand === 'spiel' && !snsMatch() && s.lebt && w && dist(s, w) < 130 && !fluchAktiv()) starteTreffen(s, w); break; }
    case 'glocke': if (zustand === 'spiel' && !snsMatch() && s.lebt && !glockeGenutzt && dist(s, GLOCKE) < 120 && !fluchAktiv()) { glockeGenutzt = true; starteTreffen(s, null); } break;
    case 'fressen': { const o = schafe[d.z]; if (zustand === 'spiel' && s.istWolf && s.lebt && s.cooldown <= 0 && o && o.lebt && !o.istWolf && dist(s, o) < FRESS_WEITE + 40 && sichtOk(s, o) && snsDarfFressen(s, o)) fressen(o, s); break; }
    case 'beweisItem':   // 📦 Ein gefressener Gast-Beweiser schickt sein Item
      if (!s.lebt && s.rolle === 'beweiser' && typeof d.art === 'string') geschenkMachen(s, schafe[d.an], d.art);
      break;
    case 'luege': {   // 🤥 Ein Gast-Lügenbaron lügt
      const o = schafe[d.z];
      if (zustand === 'treffen' && treffen && treffen.phase === 'waehlen' && s.lebt && s.istWolf && s.rolle === 'luegner'
        && o && treffen.lebende.includes(o) && luegen(s, o, false)) mpTreffenSenden();
      break;
    }
    case 'reparieren': if (sabotage && s.lebt && !s.istWolf && dist(s, sabotagePunkt()) < 100) repariert(s); break;
    case 'sabotage': if (s.istWolf && s.lebt && zustand === 'spiel') {
      if (sabotage) mpNachrichtAn(s, 'Es läuft schon eine Sabotage!');
      else if (sabotagePause > 0) mpNachrichtAn(s, `Sabotage geht erst in ${Math.ceil(sabotagePause)} Sekunden wieder`);
      else starteSabotage(['nebel', 'gatter', 'fluch'].includes(d.art) ? d.art : 'gatter');
    } break;
    case 'faehigkeit': gastFaehigkeit(s, d.z >= 0 ? schafe[d.z] : null); break;
    case 'snsWandeln': if (s.istWolf && !(s.snsPause > 0)) snsWandeln(s); break;   // 🎭
    case 'stab': {   // 🧑‍🌾 Ein Mitspieler-Schäfer haut zu
      const z = schafe[d.z];
      if (zustand === 'spiel' && s.lebt && !gebannt(s) && s.rolle === 'schaefer' && s.faehigkeit <= 0.5 && z && z.lebt && z !== s && z.inGrube == null && dist(s, z) < SCHAEFER_REICHWEITE + 40) hirtenstab(s, z);
      break;
    }
    case 'grube': { const g = KARTE.gruben[d.i]; if (zustand === 'spiel' && (jagdZ ? !s.istWolf && s.grubenUebrig > 0 : darfInGrube(s) && maehneurWarte(s) <= 0) && s.lebt && s.inGrube == null && g && dist(s, g) < 120) springeInGrube(s, d.i); break; }
    case 'grubeWechsel': { const g = KARTE.gruben[d.i]; if (s.inGrube != null && g) { s.inGrube = d.i; s.x = g.x; s.y = g.y; } break; }
    case 'raus': if (s.inGrube != null && KARTE.gruben[d.i]) kletterRaus(s, d.i); break;
    case 'lasso': if (zustand === 'treffen' && kannLasso(s)) lassoWerfen(s); break;   // 🤠
    case 'geierFrisst': { const w = wolle[d.w]; if (zustand === 'spiel' && s.lebt && s.rolle === 'geier' && w && dist(s, w) < 130) geierFrisst(s, w); break; }   // 🦅
    case 'fotoZeigen': if (zustand === 'treffen' && treffen && treffen.phase === 'waehlen' && s.lebt && s.rolle === 'fotograf' && s.foto && !treffen.foto) fotoZeigen(s, typeof d.bild === 'string' && d.bild.length < 300000 && d.bild.startsWith('data:image/') ? d.bild : null); break;   // 📸
    case 'hammer': if (zustand === 'treffen' && treffen && !mp.stimmen.has(s)) hammern(s, schafe[d.z]); break;   // 🔨 (hammern prüft alles)
    case 'schlacht': if (zustand === 'treffen' && treffen && !mp.stimmen.has(s)) schlachten(s, schafe[d.z], String(d.r)); break;   // 🔪 (schlachten prüft alles)
    case 'stimme': if (treffen && treffen.phase === 'waehlen' && s.lebt && !mp.stimmen.has(s)) { mp.stimmen.set(s, d.z >= 0 ? schafe[d.z] : null); mpAbstimmungPruefen(); } break;
  }
}
// Jeden Takt: allen schicken, wo alle sind
function mpHostTick() {
  // Zurück im Titel? Dann sind alle wieder in der Lobby
  if (zustand === 'titel' && mp.letzterZustand !== 'titel') { mpAnAlle({ t: 'lobby', lobby: null, zurueck: true }); mpLobbySenden(); }
  mp.letzterZustand = zustand;
  if (zustand === 'treffen') {
    if (treffen && treffen.phase === 'waehlen') mpAbstimmungPruefen();
    else if (treffen && treffen.phase === 'ergebnis' && zeit - mp.ergebnisZeit > 8) weiterNachAbstimmung();   // Automatisch weiter
  }
  if (zustand === 'titel' || zustand === 'einstellungen' || zustand === 'rollen' || zustand === 'shop' || zustand === 'neues' || !schafe.length) return;
  const z = zustand === 'cutscene' && cutscene && cutscene.art === 'gefressen' ? 'spiel' : zustand;
  const basis = {
    t: 's', z,
    ko: kopien.map(k => [Math.round(k.x), Math.round(k.y), k.richtung, k.laeuft ? 1 : 0, schafe.indexOf(k.kopieVon), schafe.indexOf(k.macher)]),   // 👥
    sch: schafe.map(s => [Math.round(s.x), Math.round(s.y), s.richtung, s.laeuft ? 1 : 0, s.lebt ? 1 : 0, s.inGrube != null ? 1 : 0, s.unsichtbar > 0 ? 1 : 0, s.verkleidet ? schafe.indexOf(s.verkleidet.als) : -1, s.laden > 0 ? Math.round(s.laden * 10) : 0]),
    wo: wolle.map(w => [Math.round(w.x), Math.round(w.y), schafe.indexOf(w.opfer), w.angst ? 1 : 0, w.aufloesen != null ? r1(w.aufloesen) : -1]),
    tr: schafe.map(o => o.traegt ? schafe.indexOf(o.traegt.opfer) : -1),   // 🧶 Wer trägt gerade Wolle?
    sab: sabotage ? [sabotage.art, Math.ceil(sabotage.t)] : null,
    fo: fortschritt(), gl: glockeGenutzt ? 1 : 0,
    jg: jagdZ ? [jagdZ.phase === 'jagd' ? 1 : 0, r1(jagdZ.phase === 'jagd' ? jagdZ.rest : jagdZ.t)] : null,
  };
  for (const g of mp.andere.values()) if (g.schaf) mpSendeAn(g, { ...basis, cd: r1(g.schaf.cooldown), le: g.schaf.lebt ? 1 : 0 });
}

// ----- Gast -----
async function mpBeitreten() {
  const code = $mp('mp-code').value.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (code.length !== 4) { mpStatus('Der Code hat 4 Zeichen, z. B. K7PX'); return; }
  if (mp.peer) return;
  mpStatus('⏳ Verbinde ...');
  try { await mpLadePeerJS(); } catch (e) { mpStatus('❌ Multiplayer konnte nicht geladen werden (Internet?)'); return; }
  const peer = new window.Peer();
  mp.peer = peer;
  peer.on('open', id => {
    mp.ich = id;
    const conn = peer.connect(MP_VORSILBE + code, { serialization: 'json', reliable: true });
    mp.conn = conn;
    conn.on('open', () => { Object.assign(mp, { aktiv: true, rolle: 'gast', code }); mpLobbyZeigen(); chatZeigen(); mpSende({ t: 'outfit', o: meinOutfit() }); });   // 🛍️ Meine Sachen!
    conn.on('data', d => mpVomHost(d));
    conn.on('close', () => { if (mp.conn === conn) mpVerbindungWeg('Die Verbindung zum Gastgeber ist weg.'); });
  });
  peer.on('error', e => {
    if (mp.peer !== peer) return;
    mpVerbindungWeg(e.type === 'peer-unavailable' ? 'Raum nicht gefunden – stimmt der Code?' : mpFehlerText(e));
  });
}
function mpVerbindungWeg(text) {
  try { if (mp.peer) mp.peer.destroy(); } catch (e) { /* egal */ }
  Object.assign(mp, { aktiv: false, rolle: null, peer: null, conn: null });
  zustand = 'titel'; miniSpiel = null; treffen = null; cutscene = null;
  chatZeigen();
  mpLobbyZeigen();
  mpStatus('❌ ' + text);
}
function mpGastStart(d) {
  kartenNr = d.karte;
  ladeKarte(kartenNr);
  E = { ...STANDARD, ...d.E };
  verkleidWahl = false; beweisWahl = null;
  partikel = []; effekte = []; wolle = []; treffen = null; ende = null; miniSpiel = null; cutscene = null;
  sabotage = null; klickZiel = null; zielModus = false; glockeGenutzt = false; joystickLos();
  schafe = d.namen.map(([name, farbe], i) => macheSchaf(name, farbe, i === d.nr));
  schafe.forEach((s, i) => { s.x = s.zx = d.pos[i][0]; s.y = s.zy = d.pos[i][1]; });
  spieler = schafe[d.nr];
  spielerIstWolf = d.istWolf;
  schafe.forEach((s, i) => { s.outfit = outfitPruefen(Array.isArray(d.outfits) ? d.outfits[i] : null); });   // 🛍️
  kosmetikRundeNeu();
  for (const i of d.woelfe) { schafe[i].istWolf = true; schafe[i].rolle = E.jagd ? 'werwolf' : 'wolf'; }   // Nur Wölfe kennen die anderen Wölfe!
  jagdZ = E.jagd ? { phase: 'zaehlen', t: JAGD_ZAEHLEN, rest: JAGD_ZEIT, sns: !!E.sns } : null;
  for (const x of schafe) x.grubenUebrig = JAGD_GRUBEN_SPRUENGE;
  spieler.istWolf = d.istWolf;
  spieler.rolle = ROLLEN[d.rolle] ? d.rolle : d.istWolf ? 'wolf' : 'normal';   // 🎭 Deine Spezial-Rolle!
  spieler.faehigkeit = 0; spieler.sprint = 0; spieler.inGrube = null;
  woelfe = schafe.filter(s => s.istWolf); wolf = woelfe[0] || null;
  spieler.akten = []; spieler.beweisPause = 0;   // 📒📦
  spieler.aufgaben = [...d.aufgaben]; spieler.alleAufgaben = [...d.aufgaben]; spieler.gesamt = d.aufgaben.length; spieler.erledigt = 0;
  spieler.cooldown = 12;
  sicht = SICHT; mp.fortschritt = 0; mp.gewaehlt = false;
  zustand = 'intro'; intro = 0;
  mpLobbyZeigen();
}
function mpVomHost(d) {
  if (!d || !d.t) return;
  switch (d.t) {
    case 'hallo': mp.nr = d.nr; mpStatus(`✅ Du bist ${d.name}! Warte, bis der Gastgeber startet ...`); return;
    case 'voll': mpVerbindungWeg(`Der Raum ist voll (höchstens ${MP_MAX} Spieler).`); return;
    case 'lobby':
      if (d.lobby) mp.lobby = d.lobby;
      if (d.zurueck) { zustand = 'titel'; miniSpiel = null; treffen = null; cutscene = null; }
      mpLobbyZeigen();
      return;
    case 'chat': chatZeigeNachricht(d); return;
    case 'start': mpGastStart(d); return;
    case 'kill': {   // 🪙 HAPS! (💨 und du springst aufs Opfer)
      kosmetikPunkt('gefressen');
      const x = Number(d.x), y = Number(d.y);
      if (isFinite(x) && isFinite(y) && spieler) { dashSpurDazu(Number(d.vx) || x, Number(d.vy) || y, x, y, spieler.farbe); spieler.x = x; spieler.y = y; sound.dash(); }
      return;
    }
    case 'nachricht': zeigeNachricht(d.text, 3); return;
    case 'geier': if (spieler) spieler.geierWolle = Number(d.n) || 0; return;
    case 'kenntWolf': if (schafe[d.z]) spieler.kenntWolf = schafe[d.z]; return;   // 🍀🩺
    case 'akte': {   // 📒 Neuer Fall fürs Notizbuch
      const a = d.a; if (!a || typeof a.opferName !== 'string') return;
      spieler.akten ||= [];
      const i = spieler.akten.findIndex(x => x.opferName === a.opferName);
      a.tipps = { ort: null, rolle: null, marken: {} }; a.spuren = Array.isArray(a.spuren) ? a.spuren : [];
      if (i >= 0) { a.verhoere = spieler.akten[i].verhoere; a.tipps = spieler.akten[i].tipps || a.tipps; spieler.akten[i] = a; notizSeite = i; } else { spieler.akten.push(a); notizSeite = spieler.akten.length - 1; }
      a.verhoere ||= []; notizOffen = true; notizReiter = 'fall';
      return;
    }
    case 'verhoer': {   // 🕵️ Ergebnis vom Verhör
      { const a = (spieler.akten || []).find(x => x.opferName === d.opferName); if (a) (a.verhoere ||= []).push({ name: String(d.name || '?'), ort: d.ort, x: Number(d.x) || 0, y: Number(d.y) || 0, nah: !!d.nah, opfer: !!d.opfer, weg: !!d.weg }); }   // 📒
      verhoerAnzeige = { name: String(d.name || '?'), opferName: String(d.opferName || '?'), ort: String(d.ort || '?'), x: Number(d.x) || 0, y: Number(d.y) || 0, tx: Number(d.tx) || 0, ty: Number(d.ty) || 0, nah: !!d.nah, opfer: !!d.opfer, weg: !!d.weg, t: zeit };
      koennen('verhoer2', 'pling');   // (v70: selbst rausfinden!)
      return;
    }
    case 'snitch': {   // 🔍 v79
      const sn = schafe[d.i]; if (!sn) break;
      if (d.stufe === 1) { sn.snitchVerraten = true; snitchMeldung(sn, 1); }
      else { sn.snitchVerraten = sn.snitchFertig = true; for (const k of d.w || []) if (schafe[k]) { schafe[k].entlarvt = true; schafe[k].gesnitcht = true; } snitchMeldung(sn, 2); }
      break;
    }
    case 'alarm': alarmMeldung = { x: Number(d.x) || 0, y: Number(d.y) || 0, t: zeit, ort: ORTE[d.ort] || null }; koennen('alarm', 'alarm'); zeigeNachricht(`🚨 ALARM! ${ORTE[d.ort] ? 'Bei ' + ORTE[d.ort].name : 'Irgendwo'} hat ein Wolf zugeschlagen!`, 4); return;   // 🦅 So viel Wolle hast du gefressen
  }
  if (!schafe.length || !spieler) return;
  switch (d.t) {
    case 's': mpSchnappschuss(d); break;
    case 'teleport': spieler.x = d.x; spieler.y = d.y; klickZiel = null; spieler.inGrube = null; break;
    case 'geruch': {   // 👃 Was hat deine Spürnase gerochen?
      const z = schafe[d.z];
      if (!z) break;
      z.geruch = d.wolf ? 'wolf' : 'schaf';
      effektAn(z, 'schnuppern', 1.8, { wolf: d.wolf });
      zeigeNachricht(d.wolf ? `👃 ${z.name} riecht nach WOLF! 🐺` : `👃 ${z.name} riecht nach Schaf. 🐑`, 3);
      koennen('schnuppern2', 'schnuppern');
      break;
    }
    case 'hirte': {   // 🧑‍🌾 Der Schäfer hat zugeschlagen – und es WAR ein Wolf!
      const raus = schafe[d.raus], hirte = schafe[d.hirte];
      if (!raus || !hirte) break;
      miniSpiel = null; zielModus = false; klickZiel = null; joystickLos();
      zustand = 'cutscene'; cutscene = { t: 0, art: 'hirte', raus, hirte };
      break;
    }
    case 'gefressen':
      miniSpiel = null; zielModus = false; klickZiel = null; joystickLos();
      spieler.lebt = false;
      spieler.beweisBereit = spieler.rolle === 'beweiser' && !jagdZ;   // 📦 Gleich fliegst du als Geist los
      zustand = 'cutscene';
      cutscene = { t: 0, art: 'gefressen', wolf: schafe[d.wolf] || spieler, variante: FRESS_ARTEN.includes(d.variante) ? d.variante : fressArtWaehlen(schafe[d.wolf]) };
      break;
    case 'beweis': if (schafe[d.s] && ORTE[d.nr]) beweisZeigen(schafe[d.s], d.nr); break;   // ✨
    case 'geschenk':   // 📦 Ein Geist schickt DIR heimlich etwas
      if (BEWEIS_ITEMS.some(i => i.art === d.art)) geschenkEmpfangen({
        art: d.art, von: String(d.von || '?'), farben: Array.isArray(d.farben) ? d.farben.slice(0, 2).map(String) : [],
        ortNr: Number(d.ort) | 0, wolfNr: Number(d.wolf) | 0, kandidaten: [] });
      break;
    case 'foto': {   // 📸 Jemand zeigt sein Foto!
      if (!treffen || !schafe[d.von]) break;
      let bild = null;
      if (typeof d.bild === 'string' && d.bild.startsWith('data:image/') && typeof Image !== 'undefined') { bild = new Image(); bild.src = d.bild; }
      treffen.foto = { von: schafe[d.von], fang: d.fang >= 0 ? schafe[d.fang] : null, bild, t0: zeit };
      if (treffen.foto.von === spieler) spieler.foto = null;
      sound.foto();
      break;
    }
    case 'treffen': {
      const neu = !treffen || zustand !== 'treffen';
      if (neu) { treffenPopup = { t: zeit, fund: /Wolle/.test(String(d.grund)), melder: null, opfer: null, text: String(d.grund || '') }; notizOffen = (spieler.akten || []).length > 0 && notizOffen; }   // 💥
      const altLasso = treffen && treffen.lasso, altGesendet = treffen && treffen.lassoGesendet;
      const altSchlacht = !neu && treffen.schlacht, altSchlachtGesendet = !neu ? treffen.schlachtGesendet : undefined;
      const altFoto = !neu && treffen.foto;   // 📸
      const lebende = d.leb.map(i => schafe[i]).filter(Boolean);
      const aussagen = new Map();
      d.leb.forEach((i, k) => { if (schafe[i]) aussagen.set(schafe[i], d.aus[k]); });
      treffen = {
        grund: d.grund, lebende, aussagen, anklaeger: [], phase: d.phase,
        stimmen: d.st ? new Map(d.st.map(([w, z]) => [schafe[w], z >= 0 ? schafe[z] : null])) : null,
        raus: d.raus >= 0 ? schafe[d.raus] : null, skip: d.skip, ergebnis: d.erg,
        luege: d.lg >= 0 && schafe[d.lg] ? { von: schafe[d.lg], wer: null, satz: '' } : null,   // (Hat schon jemand gelogen?)
        pakete: meinTreffenPaket ? [meinTreffenPaket] : [],   // 📦 (nur deins)
        lassoGesendet: !neu && altGesendet,
        schlachtGesendet: altSchlachtGesendet,
        schlachtRest: Number(d.sr) || 0,
      };
      if (altFoto) treffen.foto = altFoto;
      if (d.sl && schafe[d.sl[1]] && ROLLEN[d.sl[2]]) {   // 🔪 Ein Schlachter rät!
        if (altSchlacht && altSchlacht.nr === d.sl[5]) treffen.schlacht = altSchlacht;
        else {
          treffen.schlacht = { von: d.sl[0] >= 0 ? schafe[d.sl[0]] : null, wer: schafe[d.sl[1]], rolle: d.sl[2], richtig: !!d.sl[3], t0: zeit - (d.sl[4] || 0), nr: d.sl[5], art: d.sl[6] ? 'hammer' : undefined };
          if (treffen.schlacht.art === 'hammer' && treffen.schlacht.von === spieler) spieler.hammerBenutzt = true;   // 🔨
          if (treffen.schlacht.von === spieler) { treffen.schlachtGesendet = undefined; if (treffen.schlacht.richtig && !treffen.schlacht.art) kosmetikPunkt('geraten'); }
          schlachtWahl = null; hammerWahl = false;
          if (zeit - treffen.schlacht.t0 < SCHLACHT_ZEIGEN) { sound.trommel(); if (!treffen.schlacht.art) koennen('schlachten'); }
          else treffen.schlacht.tonGespielt = true;
        }
      }
      if (d.ls && schafe[d.ls[0]] && schafe[d.ls[1]]) {   // 🤠 Jemand hat das Lasso geworfen!
        treffen.lasso = altLasso || { von: schafe[d.ls[0]], wer: schafe[d.ls[1]], wolf: !!d.ls[2], ziege: !!d.ls[3], t0: zeit - (d.ls[4] || 0) };
        if (!altLasso) { koennen('lasso', 'lasso'); if (treffen.lasso.von === spieler) { spieler.lassoBenutzt = (spieler.lassoBenutzt || 0) + 1; if (treffen.lasso.wolf) kosmetikPunkt('lassoWolf'); } }
        if (treffen.lasso.wolf) treffen.lasso.wer.entlarvt = true;
      }
      if (neu) {
        mp.gewaehlt = false; luegeWahl = false; schlachtWahl = null; hammerWahl = false;
        treffenGeschenke(); mp.treffenStart = zeit - (d.start || 0);
        miniSpiel = null; zielModus = false;
        if (zustand !== 'cutscene') zustand = 'treffen';
        sound.glocke();
      }
      if (d.phase === 'ergebnis') { if (!treffen.raus) sound.hmm(); else sound.trommel(); }
      break;
    }
    case 'weiter': {
      const raus = d.raus >= 0 ? schafe[d.raus] : null;
      if (raus) { zustand = 'cutscene'; cutscene = { t: 0, raus, herde: schafe.filter(s => s.lebt && s !== raus) }; }
      else { treffen = null; zustand = 'cutscene'; cutscene = leereCutscene(); }   // ⏭️
      break;
    }
    case 'ende': {
      const grund = jagdZ ? (d.sieger === 'wolf' ? 'Der Werwolf hat alle Schafe gefangen! 🌕' : 'Die Sonne geht auf – die Schafe haben überlebt! ☀️') : d.sieger === 'wolf' ? 'Die Wölfe haben gewonnen! 🐺' : d.sieger === 'ziege' ? 'Die Ziege hat gewonnen! 🐐' : d.sieger === 'geier' ? 'Der Geier hat genug Wolle gefressen! 🦅' : 'Die Schafe haben gewonnen! 🐑';
      beende(d.sieger, grund);
      break;
    }
  }
}
function mpSchnappschuss(d) {
  mp.hostZustand = d.z;
  d.sch.forEach((a, i) => {
    const s = schafe[i];
    if (!s) return;
    if (s !== spieler) { s.zx = a[0]; s.zy = a[1]; s.richtung = a[2]; s.laeuft = !!a[3]; }
    if (jagdZ && s.lebt && !a[4]) {   // 🌕 Gerade gefangen!
      if (s === spieler) miniSpiel = null;
      funken(s.x, s.y, 30, ['#ffffff', '#c9c3ff', '#8fd3ff'], 140, 5, 0.9, -40);
      effekte.push({ x: s.x, y: s.y, t: 1.5, max: 1.5, art: 'geist' });
      if (s === spieler || dist(s, spieler) < sicht + 50) sound.haps();
    }
    s.lebt = !!a[4];
    if (s !== spieler && (s.inGrube != null) !== !!a[5]) {   // Rein oder raus? Animation zeigen!
      grubenAnimation(s, { x: a[0], y: a[5] ? a[1] : a[1] - 28 }, !!a[5]);
      if (a[5]) s.grubeStart = zeit;
    }
    if (s !== spieler) s.inGrube = a[5] ? 0 : null;
    else if (!a[5] && s.inGrube != null && zeit - (s.grubeSeit || 0) > 1.5) { s.inGrube = null; s.rausZeit = zeit; grubenAnimation(s, { x: s.x, y: s.y }, false); }   // Der Gastgeber sagt: Du bist nicht (mehr) in der Grube
    const geradeBenutzt = s === spieler && zeit - (spieler.faehigkeitZeit || -9) < 1;   // (Deine Fähigkeit ist noch unterwegs zum Gastgeber – nicht gleich wieder wegnehmen!)
    if (!(geradeBenutzt && s.unsichtbar > 0 && !a[6])) s.unsichtbar = a[6] ? Math.max(1, s.unsichtbar) : 0;
    if (s !== spieler) s.laden = (a[8] || 0) / 10;   // 👻 wird gerade durchsichtig
    if (!(geradeBenutzt && s.verkleidet && a[7] < 0)) s.verkleidet = a[7] >= 0 && schafe[a[7]] ? { als: schafe[a[7]], t: 1 } : null;
  });
  if (Array.isArray(d.ko)) kopien = d.ko.map((a, i) => {   // 👥 Kopien vom Gastgeber
    const von = schafe[a[4]]; if (!von) return null;
    const k = kopien[i] && kopien[i].kopieVon === von ? kopien[i] : Object.assign(macheSchaf(von.name, von.farbe, false), { outfit: von.outfit, kopieVon: von, macher: schafe[a[5]] });
    if (a[3]) k.phase += 0.35;
    k.x = a[0]; k.y = a[1]; k.richtung = a[2]; k.laeuft = !!a[3];
    return k;
  }).filter(Boolean);
  { const alt = wolle;   // 🦴 v73: Wann ist der Haufen aufgetaucht? (fürs Umkippen – sonst kippt er bei jedem Paket neu)
  wolle = d.wo.map(a => ({ x: a[0], y: a[1], opfer: schafe[a[2]] || spieler, angst: !!a[3], aufloesen: a[4] >= 0 ? a[4] : null, aufloeseMax: E.aufloesen, ort: naechsterOrt({ x: a[0], y: a[1] }),
    seit: (alt.find(w => w.x === a[0] && w.y === a[1]) || {}).seit ?? zeit, plumps: !!(alt.find(w => w.x === a[0] && w.y === a[1]) || {}).plumps })); }
  if (Array.isArray(d.tr)) schafe.forEach((o, i) => {   // 🧶
    const k = d.tr[i];
    o.traegt = k >= 0 ? (o.traegt && o.traegt.opfer === (schafe[k] || spieler) ? o.traegt : { opfer: schafe[k] || spieler, seit: zeit - 5, getragenSeit: zeit }) : null;
  });
  sabotage = d.sab ? { art: d.sab[0], t: d.sab[1] } : null;
  mp.fortschritt = d.fo;
  glockeGenutzt = !!d.gl;
  if (d.jg && jagdZ) {   // 🌕 Werwolf-Jagd: Zählen oder jagen?
    if (d.jg[0] && jagdZ.phase !== 'jagd') werwolfVerwandeln();
    if (d.jg[0]) jagdZ.rest = d.jg[1]; else jagdZ.t = d.jg[1];
  }
  spieler.cooldown = d.cd;
  spieler.lebt = !!d.le;
  // Das Treffen ist beim Gastgeber vorbei? Dann weiterspielen
  if (d.z === 'spiel' && zustand === 'treffen') { zustand = 'spiel'; treffen = null; }
  if (d.z === 'treffen' && zustand === 'spiel' && treffen) zustand = 'treffen';   // (z. B. nach der eigenen Fress-Animation)
}
function alleAktionenGast() {
  const L = [];
  if (!spieler.lebt) { aktionDazu(L, 'benutzen', beweisGeistAktion(), '📦'); aktionDazu(L, 'benutzen', geistAufgabeAktion(), '🔧'); return L; }   // 📦 👻
  if (spieler.inGrube != null) return L;
  if (jagdZ) { aktionDazu(L, 'benutzen', jagdAktion(springeInGrube), '🔧'); return L; }
  if (sabotage && !spielerIstWolf && dist(spieler, sabotagePunkt()) < 60) {
    aktionDazu(L, 'benutzen', { text: reparierText(), tun: () => { miniSpiel = sabotageMiniSpiel(); klickZiel = null; } }, '🛠️');   // 🎮 (Am Ende schickt es 'reparieren')
  }
  if (spielerIstWolf && spieler.cooldown <= 0) {
    const opfer = schafe.find(s => s.lebt && s !== spieler && !s.istWolf && s.inGrube == null && dist(s, spieler) < FRESS_WEITE && sichtOk(spieler, s) && snsDarfFressen(spieler, s));
    if (opfer) aktionDazu(L, 'fressen', { text: 'Fressen!', tun: () => { mpSende({ t: 'fressen', z: schafe.indexOf(opfer) }); spieler.cooldown = 2; } });
  }
  if (darfInGrube(spieler) && !spieler.traegt) {   // 🕳️ Durch die Gruben schleichen (Wolf und Mäh-genieur)
    const g = naechsteGrube(spieler, 50), warte = maehneurWarte(spieler);
    if (g !== null && warte > 0) aktionDazu(L, 'grube', { text: `Grube in ${Math.ceil(warte)}`, tun: () => sound.fehler() });
    else if (g !== null) aktionDazu(L, 'grube', { text: 'In die Grube', tun: () => springeInGrube(spieler, g) });
  }
  const wi = wolle.findIndex(w => dist(spieler, w) < 80);
  if (wi >= 0 && spieler.rolle === 'geier') aktionDazu(L, 'geier', { text: 'Wolle fressen! 🦅', tun: () => mpSende({ t: 'geierFrisst', w: wi }) });
  else if (wi >= 0 && !snsMatch()) aktionDazu(L, 'melden', fluchAktiv() ? fluchSperre() : { text: 'Wolle melden!', tun: () => mpSende({ t: 'melden', w: wi }) });
  const i = spieler.aufgaben.find(i => dist(spieler, ORTE[i]) < 55);
  if (i !== undefined) aktionDazu(L, 'benutzen', { text: ORTE[i].aufgabe, tun: () => { miniSpiel = neuesMiniSpiel(i); klickZiel = null; } }, '🔧');
  if (dist(spieler, GLOCKE) < 70 && !glockeGenutzt) aktionDazu(L, 'benutzen', fluchAktiv() ? fluchSperre() : { text: 'Glocke läuten', tun: () => { glockeGenutzt = true; mpSende({ t: 'glocke' }); } }, '🔔');
  aktionDazu(L, 'benutzen', streichelAktion(), '🐾');   // 🐾
  return L;
}
function mpGastUpdate(dt) {
  if (miniSpiel) miniUpdate(dt);
  if (jagdZ) { if (jagdZ.phase === 'zaehlen') jagdZ.t -= dt; else jagdZ.rest -= dt; blickeAktualisieren(); }   // (Der Gastgeber schickt die genaue Zeit)
  if (jagdZ && spielerIstWolf && jagdZ.phase === 'zaehlen') spieler.laeuft = false;   // 🙈 Augen zu!
  else bewegeSpieler(dt);
  spieler.cooldown -= dt;
  spieler.faehigkeit -= dt; spieler.sprint -= dt;   // 🎭 Deine Fähigkeit lädt wieder auf
  ladenUpdate(spieler, dt);   // 👻
  // Sicht (wie beim Gastgeber)
  let zielSicht = SICHT;
  if (!spieler.lebt) zielSicht = 2500;
  else if (lampenModus()) zielSicht = JAGD_LAMPE_WEITE;
  else if (spielerIstWolf) zielSicht = SICHT_WOLF;
  else if (sabotage && sabotage.art === 'nebel') zielSicht = 130;
  sicht += (zielSicht - sicht) * Math.min(1, dt * 2);
  if (sabotage) sabotage.t -= dt;
  // Die anderen weich dorthin bewegen, wo der Gastgeber sie hat
  const f = Math.min(1, dt * 12);
  for (const s of schafe) {
    if (s === spieler || s.zx === undefined) continue;
    if (Math.hypot(s.zx - s.x, s.zy - s.y) > 200) { s.x = s.zx; s.y = s.zy; }
    s.x += (s.zx - s.x) * f; s.y += (s.zy - s.y) * f;
    if (s.laeuft) s.phase += dt * 12;
  }
}
function mpGastTick() {
  if (!spieler || !schafe.length || zustand === 'titel') return;
  mpSende({ t: 'pos', x: Math.round(spieler.x), y: Math.round(spieler.y), r: spieler.richtung, l: spieler.laeuft ? 1 : 0 });
}
let mpBoxAn = null;
function mpTick(dt) {
  const boxAn = zustand === 'titel';   // Das Multiplayer-Fenster gibt es nur auf dem Titelbild
  if (boxAn !== mpBoxAn) { mpBoxAn = boxAn; $mp('mp-box').style.display = boxAn ? 'block' : 'none'; }
  if (!mp.aktiv) return;
  mp.takt -= dt;
  if (mp.takt > 0) return;
  mp.takt = 1 / MP_RATE;
  if (mp.rolle === 'host') mpHostTick(); else mpGastTick();
  if (zustand === 'titel') mpLobbyZeigen();
}

// ----- 💬 Chat -----
// Geister (gefressene oder rausgeworfene Schafe) können nur mit anderen Geistern reden!
const CHAT_MAX = 100;
function chatZeigen() { $mp('chat').style.display = mp.aktiv ? 'flex' : 'none'; }
function chatOeffnen() {
  const eingabe = $mp('chat-eingabe');
  eingabe.style.display = 'block';
  eingabe.focus();
  for (const k in tasten) tasten[k] = false;   // Nicht weiterlaufen, während man tippt
}
function chatSchliessen() {
  const eingabe = $mp('chat-eingabe');
  eingabe.value = '';
  eingabe.blur();
  eingabe.style.display = 'none';
}
function ichBinGeist() { return zustand !== 'titel' && zustand !== 'ende' && spieler && !spieler.lebt; }
function chatSenden() {
  const eingabe = $mp('chat-eingabe');
  const text = eingabe.value.trim().slice(0, CHAT_MAX);
  chatSchliessen();
  if (!text || !mp.aktiv) return;
  if (zeit - mp.chatZeit < 0.8) return;   // Nicht so schnell hintereinander
  mp.chatZeit = zeit;
  if (mp.rolle === 'host') mpChatVerteilen(null, text);
  else mpSende({ t: 'chat', text });
}
// Der Gastgeber verteilt alle Nachrichten (und merkt sich, wer ein Geist ist)
function mpChatVerteilen(g, text) {
  text = String(text || '').slice(0, CHAT_MAX);
  if (!text) return;
  if (g) { if (zeit - g.letzterChat < 0.6) return; g.letzterChat = zeit; }
  const imSpiel = zustand !== 'titel' && zustand !== 'ende' && schafe.length;
  const s = g ? g.schaf : spieler;
  const geist = !!(imSpiel && s && !s.lebt);
  const n = { t: 'chat', name: g ? g.name : MP_HOST_NAME, farbe: g ? g.farbe : '#ffffff', text, geist };
  mpAnAlle(n);
  chatZeigeNachricht(n);
}
function chatSystem(text, anAlle = false) {
  const n = { t: 'chat', name: '', farbe: '#ffd166', text, system: true };
  if (anAlle && mp.rolle === 'host') mpAnAlle(n);
  chatZeigeNachricht(n);
}
function chatZeigeNachricht(n) {
  if (n.geist && !ichBinGeist()) return;   // Geister-Nachrichten sehen nur Geister 👻
  const liste = $mp('chat-liste');
  const z = document.createElement('div');
  z.className = 'chat-zeile' + (n.geist ? ' geist' : '');
  if (n.system) { z.textContent = n.text; z.style.color = n.farbe; }
  else {
    z.dataset.nichtUebersetzen = '';   // 🌍 was Freunde schreiben, bleibt genau so
    const name = document.createElement('b');
    name.textContent = (n.geist ? '👻 ' : '') + n.name + ': ';
    name.style.color = n.farbe;
    z.appendChild(name);
    z.appendChild(document.createTextNode(n.text));   // Als reiner Text (sicher!)
  }
  liste.appendChild(z);
  while (liste.children.length > 30) liste.removeChild(liste.firstChild);
  liste.scrollTop = liste.scrollHeight;
  if (!n.system) ton(880, 0, 0.07, 'sine', 0.06);   // Pling!
}
$mp('mp-erstellen').addEventListener('click', () => { tonStart(); mpRaumErstellen(); });
$mp('mp-beitreten').addEventListener('click', () => { tonStart(); mpBeitreten(); });
$mp('mp-code').addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { tonStart(); mpBeitreten(); } });
$mp('mp-code').addEventListener('keyup', e => e.stopPropagation());
$mp('chat-eingabe').addEventListener('keydown', e => {
  e.stopPropagation();   // Beim Tippen nicht das Schaf steuern!
  if (e.key === 'Enter') chatSenden();
  if (e.key === 'Escape') chatSchliessen();
});
$mp('chat-eingabe').addEventListener('keyup', e => e.stopPropagation());
$mp('chat-knopf').addEventListener('click', () => {
  tonStart();
  // 📱 Am Handy: Ist das Eingabefeld schon offen, schickt 💬 die Nachricht ab (oder macht es wieder zu)
  const eingabe = $mp('chat-eingabe');
  if (window.Handy && Handy.aktiv && eingabe.style.display === 'block') { if (eingabe.value.trim()) chatSenden(); else chatSchliessen(); return; }
  chatOeffnen();
});
mpLobbyZeigen();

// ===== Spielschleife =====
let letzte = performance.now();
function schleife(jetzt) {
  const dt = Math.min(0.05, (jetzt - letzte) / 1000);
  letzte = jetzt;
  zeit += dt;
  update(dt);
  finaleUpdate(dt); snsMatchUpdate(dt); gestaltUpdate(dt); dashUpdate(dt); musikUpdate(); detektorUpdate(dt); lassoUpdate(); schlachtUpdate(); tiereUpdate(dt); geraeuscheUpdate(dt);
  mpTick(dt);
  zeichne();
  if (fotoAnfrage) fotoAufnehmen();   // 📸 (gleich nach dem Malen – dann ist auch das 3D-Bild noch da)
  fotoBlitzZeichnen(); verhoerZeichnen(); snsHinweis();
  requestAnimationFrame(schleife);
}
requestAnimationFrame(schleife);
if (d3Wunsch) d3Umschalten();   // 🎮 Letztes Mal hattest du 3D an? Dann gleich wieder!
