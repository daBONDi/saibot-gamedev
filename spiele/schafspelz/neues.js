// 📰 Neuigkeiten: Was ist neu im Spiel? (Idee von Tobias)
// Bei neuen Rollen gibt es ein kleines animiertes Erklär-Video ▶
// Diese Datei wird NACH spiel.js geladen und benutzt dessen Helfer (text, ellipse, zeichneSchafKoerper ...).
'use strict';

// ===== Die Liste: oben das Neueste =====
// "video" = Name von einem Video unten in VIDEOS
const NEUIGKEITEN = [
  { v: 91, emoji: '✨', titel: 'Fähigkeiten zum Hören', text: 'Jede Fähigkeit hat jetzt ihr eigenes Geräusch! Der Schlangenwolf spuckt zischende Säure, der Fotograf macht KLICK, der Hirtenstab macht BONK und der Geier kreischt beim Fressen. (Idee von Tobias)' },
  { v: 90, emoji: '🎭', titel: 'Jede Rolle hat ihr eigenes Geräusch', text: 'Bekommst du eine Rolle, hörst du sie jetzt auch! Die Spürnase schnuppert, der Hammerschwinger macht RUMMS und der Schlangenwolf zischt. 29 Rollen, 29 Geräusche – und nur du hörst deins. 🤫 (Idee von Tobias)' },
  { v: 89, emoji: '🔊', titel: 'Echte Geräusche + weniger offene Karten', text: '🔊 Schritte, Mäh, Wolfsgeheul und Glocke klingen jetzt echt! Jede Karte hat ihren eigenen Klang: Grillen, Wind, Wellen, Lava und sogar Walgesang. 🧱 Und auf allen 7 Karten stehen viele neue Wände und Ecken – perfekt zum Verstecken. (Idee von Tobias)' },
  { v: 88, emoji: '🎩', titel: '8 neue Hüte + 8 neue Haustiere', text: 'Im 🛍️ Schaf-Shop gibt es Nachschub! Hüte: Bienenfühler, Eis, Sombrero, Kürbis, Wikingerhelm, Zauberhut, Einhorn-Horn und Astronautenhelm. Tiere: Mini-Schaf, Schweinchen, Pinguin, Fuchs, Mini-Geist, Panda, Roboter und Mini-Einhorn. Alle kann man streicheln!' },
  { v: 87, emoji: '🏠', titel: 'Neu: Die Lobby (Warte-Stall)', text: 'Raum erstellen oder Code eingeben – und schon stehst du im Warte-Stall! Lauf mit deinen Freunden herum, chatte (Sprechblasen!), zeig Emotes mit 1–6 und such dir an den Farbtöpfen deine Farbe aus. Der Gastgeber wählt Karte und Modus und drückt START. (Idee von Tobias)' },
  { v: 86, emoji: '❄️', titel: 'Match-Trailer: Winterdorf', text: '👻 Schleich-Wolf, 🛡️ Beschützer und 👃 Spürnase: Nur Spuren im Schnee … KLONK gegen das Schild! Und Flocke riecht nach WOLF. Rauswurf mit dem Schlitten! (Idee von Tobias)', trailer: 'matchWinter' },
  { v: 86, emoji: '🌋', titel: 'Match-Trailer: Vulkaninsel', text: '🐍 Schlangenwolf, 🩺 Tierarzt und 🦅 Geier: Ein Wettrennen um die Säure-Wolle! Wer ist zuerst da? (Idee von Tobias)', trailer: 'matchVulkan' },
  { v: 86, emoji: '🏝️', titel: 'Match-Trailer: Schafsinsel', text: '⚡ Turbo-Wolf, 💨 Flitzer und 🚨 Alarm-Schaf: Zweimal HAPS hintereinander – RIIING an der Brücke – WUUUSCH! (Idee von Tobias)', trailer: 'matchInsel' },
  { v: 86, emoji: '🏰', titel: 'Match-Trailer: Schafsburg', text: '🤥 Lügenbaron, 🤠 Lassoschaf und 🐐 Ziege: Die Lügennase wächst, das Lasso fängt Lotte aus der Luft – und die Ziege will unbedingt raus! (Idee von Tobias)', trailer: 'matchBurg' },
  { v: 86, emoji: '🚀', titel: 'Match-Trailer: Spaceship Mäh', text: '👥 Doppelwolf, 🔍 Snitch und 🕵️ Mordschaf: Ein Krimi im Weltall – wie kann Socke an ZWEI Orten gleichzeitig sein? (Idee von Tobias)', trailer: 'matchRaumschiff' },
  { v: 86, emoji: '🌊', titel: 'Match-Trailer: Tiefsee-Station', text: '🧶 Totenträger, 📦 Beweiser und 🔨 Hammerschwinger: Die Wolle verschwindet – aber der Geist schickt eine Pfotenspur … BONK! (Idee von Tobias)', trailer: 'matchTiefsee' },
  { v: 86, emoji: '🌾', titel: 'Match-Trailer: Herbst auf dem Bauernhof', text: '🔪 Schlachter, 🍀 Glücksschaf und 🧑‍🌾 Schäfer: Der Schlachter rät richtig … aber das Glücksschaf hat Glück! (Idee von Tobias)', trailer: 'matchHof' },
  { v: 86, emoji: '🌕', titel: 'Match-Trailer: Vollmond-Nacht', text: '🌕 Werwolf, 🪛 Mäh-genieur und 🔧 Bastler: Zähl bis 15 – AUUUH! – und dann überleben bis zum Sonnenaufgang! (Idee von Tobias)', trailer: 'matchVollmond' },
  { v: 84, emoji: '🎥', titel: 'Großer Trailer: 3 Rollen auf einmal!', text: 'Ein ganzes Match als Zeichentrick: 📸 Bolle knipst, 🎭 Krümel verkleidet sich als Lotte, 😱 Wolke schreit – und beim Herden-Treffen zeigt das FOTO, wer es war! (Idee von Tobias)', trailer: 'matchTrailer' },
  { v: 83, emoji: '🎬', titel: 'Neue Rollen-Trailer für ALLE Rollen', text: 'Alle Rollen-Trailer laufen jetzt gleich ab: kleine Geschichte → großes Namens-Banner → „Deine Rolle ist …“ → Stück aus dem Spiel → NEUE ROLLE – JETZT SPIELEN! Und JEDE Rolle hat jetzt einen Trailer! Im Rollen-Menü: Rolle antippen → 🎬 Trailer.', trailer: 'spuernaseTrailer' },
  { v: 81, emoji: '🧶', titel: 'Neue Rolle: Totenträger', text: 'Wolf-Rolle (Idee von Tobias): Drück Q bei der Wolle – du TRÄGST sie vom Tatort weg! Versteck sie in einer einsamen Ecke! Aber wer dich mit der Wolle sieht, verpetzt dich beim Treffen!', video: 'traeger', trailer: 'traegerTrailer' },
  { v: 80, emoji: '📱', titel: 'Handysteuerung', text: 'Am Handy läufst du mit dem Joystick links, tippst auf die runden Knöpfe und wischst in 3D zum Umschauen. Mini-Spiele, Treffen und Shop gehen mit dem Finger. Neu: Knopf 📒 fürs Mordschaf-Notizbuch und 🎭 zum Verwandeln im Wolf-Verstecken. Im Chat schickt 💬 deine Nachricht ab. Tipp: Handy quer halten!' },
  { v: 79, emoji: '🔍', titel: 'Neue Rolle: Snitch', text: 'Schaf-Rolle (Idee von Tobias): Mach ALLE Aufgaben – dann sieht JEDER, wer die Wölfe sind! Aber bei der letzten Aufgabe wissen die Wölfe, wer du bist …', video: 'snitch', trailer: 'snitchTrailer' },
  { v: 78, emoji: '🌊', titel: 'Die Tiefsee-Station ist jetzt riesig!', text: 'Die Station hat jetzt 9 Räume mit Glasröhren als Wände und 12 Blasen-Schächte. Neue Orte: 🔬 Forschungslabor (Proben merken) und 🌿 Seegrasfarm (Krebse verscheuchen). Überall schweben leuchtende Quallen, und es liegen alte Taucherhelme, Anker und Schatzkisten herum. Damit sind ALLE 7 Karten groß! 🎉' },
  { v: 78, emoji: '🏰', titel: 'Schafsburg: weniger offen', text: 'In der Burg stehen jetzt mehr kleine Mauern, man kann sich also besser verstecken. Im Burggarten gibt es einen Seerosenteich. Überall stehen Ritterrüstungen mit Schild, Kerzenleuchter mit flackernden Kerzen und wehende Banner mit Schaf-Wappen.' },
  { v: 77, emoji: '🌋', titel: 'Die Vulkaninsel ist jetzt riesig!', text: 'Die Vulkaninsel ist viel größer und hat jetzt Wände: schwarze Basaltfelsen mit glühenden Rissen, aus denen Rauch aufsteigt. Quer über die Insel fließt ein LAVAFLUSS mit blubbernden Blasen. Rüber kommt man nur über 3 Steinbrücken, drübergucken geht aber! Neue Orte: 💦 Wasserfall (Wasser holen) mit Regenbogen und 🦴 Ausgrabung (Dino-Knochen freihämmern). Überall gibt es Tiki-Figuren, flackernde Fackeln und Papageien.' },
  { v: 76, emoji: '🚀', titel: 'Das Raumschiff ist jetzt riesig!', text: 'Spaceship Mäh hat jetzt 9 Räume mit dicken Wänden und Türen. Jeder Raum hat seinen eigenen Boden. Die Wände haben Rohre, Nieten, Warnstreifen, Blinklichter und kleine Bildschirme. Es gibt 12 Lüftungsschächte. Neue Orte: 🫧 Lebenserhaltung (Sauerstoff pumpen) und 🔭 Sternwarte (Teleskop ausrichten) mit Ringplanet im Fenster. Überall stehen Computer-Pulte, Raumanzüge und Gasflaschen, und kleine Putzroboter fahren herum.' },
  { v: 75, emoji: '🏝️', titel: 'Die Schafsinsel ist jetzt riesig!', text: 'Die Insel ist viel größer! Ein Fluss fließt quer durch, mit 3 Holzbrücken. Über das Wasser kann man drübergucken, aber nicht laufen. Felswände mit Moos und Möwen trennen die Bereiche. Neue Orte: 🏴‍☠️ Piratenwrack (Kisten sortieren) und 🍌 Bananenstand (Bananen fangen). Überall gibt es Sonnenschirme, Sandburgen, Schatzkisten, Kokosnüsse und Krabben, die seitwärts laufen. Im Palmengarten liegt ein Tümpel mit Fischen.' },
  { v: 74, emoji: '🤨', titel: 'Schlauere Schafe', text: 'Die Computer-Schafe passen jetzt auf, wer ihnen entgegenkommt. Wird danach Wolle gefunden und du kamst aus genau DER Richtung, sagen sie im Treffen: „Du bist mir entgegengekommen – Sus!“ Und wer von frischer Wolle wegrennt, wird auch verpetzt. Also: Nach dem Fressen nicht einfach geradeaus zu den anderen laufen!' },
  { v: 74, emoji: '❄️', titel: 'Das Winterdorf ist jetzt riesig!', text: 'Das Winterdorf ist viel größer: Bunte Häuser mit verschneiten Dächern, rauchenden Schornsteinen und leuchtenden Fenstern, dazu Schneewälle mit Eiszapfen. In der Mitte steht ein Dorfplatz mit Weihnachtsbaum. Neue Orte: 🪵 Holzhütte und 🎄 Weihnachtsmarkt mit Punsch. Überall stehen Schneemänner, Schlitten, Holzstapel und Laternen.' },
  { v: 73, emoji: '🫨', titel: 'Die Wolle kippt um!', text: 'Nach dem Fressen wackelt die halbe Schaf-Hälfte kurz – und dann kippt sie PLUMPS um, federt nach und eine Staubwolke fliegt hoch. Danach liegt sie mit den Beinen zur Seite da.' },
  { v: 72, emoji: '💨', titel: 'Anspringen wie in Among Us', text: 'Wenn der Wolf frisst, springt er jetzt blitzschnell auf das Opfer drauf – mit Speed-Streifen und Staubwolke! Dafür darf er auch aus etwas weiterer Entfernung fressen (aber nicht durch Wände).' },
  { v: 72, emoji: '🦴', titel: 'Neue Wolle', text: 'Vom gefressenen Tier bleibt jetzt die hintere Hälfte stehen – mit Bissrand und einem Knochen, der rausschaut. Rundherum liegen ausgerissene Wollfetzen. Der Wolf war NICHT gründlich!' },
  { v: 71, emoji: '🌾', titel: 'Neuer großer Bauernhof', text: 'Der Bauernhof ist jetzt viel größer: 9 Bereiche mit Hecken dazwischen, ein Hecken-Labyrinth bei der Blumenwiese, Sandwege, Heuballen, Kürbisse, Hühner und 2 neue Orte: 🐔 Hühnerhaus und 🍎 Obstgarten!' },
  { v: 71, emoji: '🐑', titel: 'Schönere Schafe und Wölfe', text: 'Die Schafe haben jetzt Locken mit Glanz, Hufe, ein Schwänzchen, rosa Ohren und blinzeln sogar! Der Wolf hat einen echten Wolfskopf mit gelben Augen und Zähnen und einen buschigen Schwanz.' },
  { v: 70, emoji: '📒', titel: 'Detektiv-Notizbuch mit Seiten', text: 'Das Mordschaf-Notizbuch hat jetzt 5 Seiten (Taste N): Fall mit Tatort-Foto und Spuren, Tatort-Karte, Täter-Art, Verdächtige (😇/😈 ankreuzen) und Verhöre. Das Spiel verrät nichts mehr – du musst SELBST rausfinden, wo es war und welcher Wolf! Am Ende wird aufgelöst.' },
  { v: 68, emoji: '💥', titel: 'Pop-up beim Treffen!', text: 'Wie in Among Us: Wenn jemand Wolle findet oder die Glocke läutet, springt ein großes Kästchen auf – „WOLLE GEFUNDEN!“ oder „HERDEN-TREFFEN!“' },
  { v: 68, emoji: '📒', titel: 'Mordschaf-Notizbuch', text: 'Bei jedem Treffen mit Wolle bekommt das Mordschaf einen Fall-Eintrag: Opfer, Fundort, wer gemeldet hat, wann es passiert ist und wer in der Nähe war. Danach: 3 Verhöre pro Fall – alles kommt ins Notizbuch!' },
  { v: 68, emoji: '📦', titel: 'Beweiser ohne Grenze', text: 'Der Beweiser-Geist kann jetzt so oft Beweise schicken, wie er will – alle 12 Sekunden einen!' },
  { v: 67, emoji: '🌊', titel: 'Neue Karte: Tiefsee-Station!', text: 'Eine Station am Meeresgrund mit Glasröhren voller Fische, Seetang und Korallen. 3 neue Aufgaben: Perlen sammeln, U-Boot andocken, Sauerstoff pumpen. Wer rausgewählt wird, schwebt in einer Luftblase bis ganz nach oben!' },
  { v: 67, emoji: '🗺️', titel: 'Schacht-Karte wie in Among Us', text: 'Im Schacht zeigen dir Pfeile, wohin du kannst – jeder Schacht ist mit den 3 nächsten verbunden. Pfeil anklicken oder 1 / 2 / 3 drücken. Rechts unten siehst du eine kleine Karte!' },
  { v: 67, emoji: '👻', titel: 'Geister machen Aufgaben!', text: 'Wenn du gefressen wirst, ist nicht Schluss: Als Geist fliegst du durch Wände und machst deine Aufgaben fertig. Das hilft der Herde trotzdem!' },
  { v: 64, emoji: '🧗', titel: 'In 3D hoch in den Schacht!', text: 'Auf Spaceship Mäh und der Schafsburg kletterst du in 3D jetzt HOCH in den Wand-Schacht und schaust von innen durchs Gitter raus – wie in Among Us!' },
  { v: 62, emoji: '🕳️', titel: 'Mehr Gruben – und Schächte an den Wänden!', text: 'Auf Spaceship Mäh und der Schafsburg sind die Schächte und Geheimgänge jetzt direkt an den Wänden (10 Stück!). Alle anderen Karten haben jetzt 6 Gruben statt 4.' },
  { v: 61, emoji: '🛠️', titel: 'Sabotage reparieren = Mini-Spiel!', text: 'Laterne: Streichholz anreiben und an den Docht halten. Gatter: gegen den Wind zuziehen und 3 Riegel zu. Fluch: die richtigen Runen fangen!' },
  { v: 61, emoji: '🎮', titel: '12 neue Aufgaben!', text: 'Kuh melken, Bienen heimbringen, Futter auftauen, Fenster freikratzen, Eimer hochziehen, Schildkröten beschützen, Essen aufwärmen, Rohre verbinden, Steinturm bauen, Brücke reparieren, Hufeisen werfen, Teppich weben!' },
  { v: 60, emoji: '🧠', titel: 'Schlaue Bot-Wölfe!', text: 'Bot-Wölfe schleichen Opfern hinterher, fressen nur, wenn keiner guckt, verkleiden sich VORHER, sabotieren zur richtigen Zeit, schwärzen im Treffen andere an und geben sich Alibis. Gefressene Bot-Schafe machen als Geist langsam ihre Aufgaben weiter.' },
  { v: 59, emoji: '⏭️', titel: 'Kurzes Überspringen-Video', text: 'Wird keiner rausgeworfen, kommt jetzt ein kurzes, stilles Video (5 Sekunden): leere Gegend, Grillen zirpen – Keiner wurde rausgeworfen.' },
  { v: 58, emoji: '🫧', titel: 'Blubber-Verwandlung wie in Among Us!', text: 'Beim Verkleiden wabbelt das Schaf, kriegt blubbernde Beulen, die Farbe wechselt – PLOPP! Aber Achtung: 1,5 Sekunden musst du STEHEN BLEIBEN (und kannst nicht fressen)!' },
  { v: 57, emoji: '🔧', titel: 'Verkleidung fällt beim Treffen ab', text: 'Als Verkleider wirst du nach dem Treffen nicht mehr verpetzt – die Verkleidung verschwindet jetzt leise schon beim Treffen.' },
  { v: 56, emoji: '🎮', titel: '18 neue Aufgaben – jede Karte hat eigene!', text: 'Enten füttern, Kabel verbinden, Lava kühlen, Fanfare blasen ... 3 neue Mini-Spiele auf jeder Karte!' },
  { v: 56, emoji: '⏭️', titel: 'Überspringen mit Animation', text: 'Keiner wird rausgeworfen? Die Rauswurf-Show kommt trotzdem – nur fliegt keiner!' },
  { v: 55, emoji: '🏰', titel: 'Neue Karte: Schafsburg (RIESIG!)', text: '9 Bereiche, Steinmauern mit Toren, Thronsaal, Burgturm, Schmiede – 8 Aufgaben-Orte & 6 Geheimgänge!' },
  { v: 54, emoji: '👥', titel: 'Neue Rolle: Doppelwolf', text: 'Wolf-Rolle: Q = eine Kopie läuft zu den Schafen. Alle denken, du warst bei ihnen – ALIBI!', video: 'doppelwolf', trailer: 'doppelwolfTrailer' },
  { v: 45, emoji: '🎭', titel: 'Neuer Modus: SNS (Shift & Seek)', text: 'Wölfe verwandeln sich – fressen nur, wen sie spielen! Keine Treffen, alle sind Mäh-genieure 🪛', video: 'sns', trailer: 'snsTrailer2' },
  { v: 44, emoji: '🕵️', titel: 'Neue Rolle: Mordschaf', text: 'Detektiv! Spur bei der Wolle, dann Verhör: Wo warst du beim HAPS?', video: 'mordschaf', trailer: 'mordschafTrailer' },
  { v: 43, emoji: '🚨', titel: 'Neue Rolle: Alarm-Schaf', text: 'Versteck eine Alarm-Glocke – frisst dort ein Wolf, sehen ALLE wo!', video: 'alarm', trailer: 'alarmTrailer' },
  { v: 43, emoji: '🍀', titel: 'Neue Rolle: Glücksschaf', text: 'Der erste Biss geht daneben – und du weißt, wer der Wolf ist!', video: 'gluecksschaf', trailer: 'gluecksschafTrailer' },
  { v: 43, emoji: '🩺', titel: 'Neue Rolle: Tierarzt', text: 'Schaf-Rolle: Beleb 1 gefressenes Tier wieder – es weiß, wer es war!', video: 'tierarzt', trailer: 'tierarztTrailer' },
  { v: 42, emoji: '📸', titel: 'Neue Rolle: Fotograf', text: 'Q = echtes Foto! Beim Treffen zeigen: Wolf beim Fressen? ERWISCHT!', video: 'fotograf', trailer: 'fotografTrailer' },
  { v: 41, emoji: '🎮', titel: 'Eigene Knöpfe für alles', text: '✋ Benutzen [E], 📢 Melden [R], 🐺 Fressen [F], 🕳️ Grube [G] – jeder mit Icon!' },
  { v: 40, emoji: '🧩', titel: 'Rollen-Kacheln + Neutral-Spalte', text: 'Rollen bearbeiten: Jede Rolle hat jetzt eine Kachel mit großem Icon.' },
  { v: 39, emoji: '🦅', titel: 'Neue Rolle: Geier (neutral)', text: 'Gehört zu niemandem! Friss 3 Wolle – dann gewinnst DU allein.', video: 'geier', trailer: 'geierTrailer' },
  { v: 38, emoji: '🔨', titel: 'Neue Rolle: Hammerschwinger', text: '1 Aufgabe, dann Hammer-Schlag: Wolf? Er fliegt! Schaf? DU!', video: 'hammer', trailer: 'hammerTrailer' },
  { v: 37, emoji: '🐍', titel: 'Schlangenwolf wie die Viper', text: 'Wolf-Rolle: Er spuckt Säure! Wolle löst sich auf – bis nur ein Knochen bleibt.', video: 'schlange' },
  { v: 36, emoji: '🤫', titel: 'Neue Rollen-Vorstellung',      text: 'Pssst! Dann dein Team im Scheinwerferlicht – und deine Rolle groß in Farbe.' },
  { v: 33, emoji: '🌋', titel: 'Neue Karte: Vulkaninsel',       text: 'Lava rundherum, Höhlen statt Gruben – wer rausfliegt, versinkt in der Lava!' },
  { v: 32, emoji: '🎬', titel: 'Neue Fress-Animationen',        text: 'Riesenmaul, Nacht-Angriff und Umhauen – mit rotem Hintergrund.' },
  { v: 29, emoji: '🛍️', titel: 'Shop & Erfolge',                text: 'Sammle Wolltaler: Hüte, Brillen und Haustiere zum Streicheln!' },
  { v: 27, emoji: '🔪', titel: 'Neue Rolle: Schlachter',   text: 'Wolf-Rolle: Rate beim Treffen eine Rolle. Richtig? HAPS!', video: 'schlachter', trailer: 'schlachterTrailer' },
  { v: 26, emoji: '🤠', titel: 'Neue Rolle: Lassoschaf',  text: 'Schaf-Rolle: Angel Rausgeworfene mit dem Lasso zurück!', video: 'lasso', trailer: 'lassoTrailer' },
  { v: 24, emoji: '🌀', titel: 'Neue Sabotage: Wolfsfluch',     text: 'Keine Glocke, keine Rollen – bis einer den Fluch an der Glocke bricht.' },
  { v: 21, emoji: '🎭', titel: 'Rollen bearbeiten',             text: 'Bei „Eigenes Spiel“: Stell ein, wie oft jede Rolle vorkommt.' },
  { v: 20, emoji: '📦', titel: 'Neue Rolle: Beweiser',    text: 'Schaf-Rolle: Gefressen? Als Geist schickst du einen Beweis.', video: 'beweiser', trailer: 'beweiserTrailer' },
  { v: 17, emoji: '🤥', titel: 'Neue Rolle: Lügenbaron',   text: 'Wolf-Rolle: Lüg beim Treffen und schwärze ein Schaf an!', video: 'luegner', trailer: 'luegnerTrailer' },
  { v: 13, emoji: '✨', titel: 'Beweis-Aufgaben',               text: 'Manche Aufgaben leuchten – dann wissen alle: echtes Schaf!' },
  { v: 12, emoji: '🪛', titel: 'Neue Rolle: Mäh-genieur',  text: 'Schaf-Rolle: Du darfst durch die Gruben – wie ein Wolf!', video: 'maehneur', trailer: 'maehneurTrailer' },
  { v: 10, emoji: '🚀', titel: 'Neue Karte: Spaceship Mäh',     text: 'Gänge, Räume, Schächte – und raus durch die Luftschleuse!' },
];
const NEUES_VERSION = NEUIGKEITEN[0].v;
const NEUES_KNOPF = { x: 14, y: 60, w: 220, h: 36 };   // Auf dem Titelbild links, unter dem Shop (oben rechts ist das Online-Spiel)
const NEUES_ZURUECK = { x: 380, y: 544, w: 200, h: 44 };
const VIDEO_NOCHMAL = { x: 250, y: 534, w: 210, h: 48 };
const VIDEO_ZURUECK = { x: 500, y: 534, w: 210, h: 48 };
const NV = { x: 60, y: 62, w: 840, h: 360 };   // 🎬 Die Leinwand für die Videos
let neuesGesehen = 0;
try { neuesGesehen = Number(localStorage.getItem('schafspelz-neues')) || 0; } catch (e) { /* egal */ }
let neuesVideo = null;   // { art, t0, vorher } = Dieses Video läuft gerade

function neuesOeffnen() {
  zustand = 'neues'; neuesVideo = null; neuesSeite = 0; sound.klack();
  neuesVorher = neuesGesehen;   // (Alles danach bekommt einen gelben Rand)
  neuesGesehen = NEUES_VERSION;
  try { localStorage.setItem('schafspelz-neues', String(NEUES_VERSION)); } catch (e) { /* egal */ }
}
const NEUES_PRO_SEITE = 6;   // (große Karten, damit die Texte ganz reinpassen)
let neuesSeite = 0;
const NEUES_VOR = { x: 600, y: 544, w: 60, h: 44 }, NEUES_ZURUECK_SEITE = { x: 300, y: 544, w: 60, h: 44 };
function neuesSeiten() { return Math.ceil(NEUIGKEITEN.length / NEUES_PRO_SEITE); }
function trailerVon(n) { return n.trailer || (n.video && VIDEOS[n.video] && VIDEOS[n.video].trailer ? n.video : null); }
function erklaerVideoVon(n) { return n.video && VIDEOS[n.video] && !VIDEOS[n.video].trailer ? n.video : null; }
function neuesKarten() {   // Wo steht welche Neuigkeit? (2 Spalten, 6 pro Seite)
  return NEUIGKEITEN.slice(neuesSeite * NEUES_PRO_SEITE, (neuesSeite + 1) * NEUES_PRO_SEITE).map((n, i) => {
    const x = i % 2 ? 490 : 30, y = 74 + Math.floor(i / 2) * 152;
    const video = erklaerVideoVon(n), trailer = trailerVon(n), beide = video && trailer;
    const knopf = (dy, h) => ({ x: x + 440 - 104, y: y + dy, w: 94, h });
    return { n, x, y, w: 440, h: 144,
      video: video ? (beide ? knopf(42, 38) : knopf(53, 38)) : null,
      trailer: trailer ? (beide ? knopf(88, 38) : knopf(53, 38)) : null };
  });
}
function zeichneNeuesKnopf() {   // (wird vom Titelbild aufgerufen)
  trailerAutomatisch();   // 🎬 Neuer Trailer? Beim ersten Mal läuft er von selbst!
  zeichneKnopf(NEUES_KNOPF, '📰 Neuigkeiten', '#7df9ff');
  if (neuesGesehen < NEUES_VERSION) {   // Roter „NEU!“-Punkt, bis man reingeschaut hat
    const puls = 1 + Math.sin(zeit * 6) * 0.1;
    ctx.fillStyle = '#ff4d4d'; ellipse(NEUES_KNOPF.x + NEUES_KNOPF.w - 26, NEUES_KNOPF.y + 4, 24 * puls, 13 * puls); ctx.fill();
    text('NEU!', NEUES_KNOPF.x + NEUES_KNOPF.w - 26, NEUES_KNOPF.y + 5, 13, '#fff', 'center', false);
  }
}

function zeichneNeues() {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#1b1f3a'); g.addColorStop(1, '#2e2552');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (neuesVideo && VIDEOS[neuesVideo.art].trailer) { zeichneTrailer(); return; }   // 🎬
  if (neuesVideo) { zeichneVideo(); return; }
  text('📰 Was ist neu?', W / 2, 36, 32, '#ffd166');
  for (const k of neuesKarten()) {
    const hover = imRechteck(maus, k);
    ctx.fillStyle = hover && (k.video || k.trailer) ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.1)';
    rundesRechteck(k.x, k.y, k.w, k.h, 12); ctx.fill();
    if (k.n.v > neuesGesehenAlt()) { ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2; rundesRechteck(k.x, k.y, k.w, k.h, 12); ctx.stroke(); }
    text(k.n.emoji, k.x + 32, k.y + k.h / 2, 30, '#fff', 'center', false);
    text(k.n.titel, k.x + 62, k.y + 20, 16, '#fff', 'left', false);
    umbrechen(k.n.text, k.x + 62, k.y + 34, k.video || k.trailer ? 260 : 360, 15, 13, '#cfd3ff');
    for (const [r, satz, farbe] of [[k.video, '▶ Video', '#4ade80'], [k.trailer, '🎬 Trailer', '#ff9f43']]) {
      if (!r) continue;
      ctx.fillStyle = imRechteck(maus, r) ? '#fff' : farbe;
      rundesRechteck(r.x, r.y, r.w, r.h, 9); ctx.fill();
      text(satz, r.x + r.w / 2, r.y + r.h / 2, r.h < 30 ? 13 : 15, '#1b1f3a', 'center', false);
    }
  }
  if (neuesSeiten() > 1) {   // Blättern
    if (neuesSeite > 0) zeichneKnopf(NEUES_ZURUECK_SEITE, '◀', '#c9a0ff');
    if (neuesSeite < neuesSeiten() - 1) zeichneKnopf(NEUES_VOR, '▶', '#c9a0ff');
    text(`Seite ${neuesSeite + 1}/${neuesSeiten()}`, 720, 566, 14, '#cfd3ff', 'center', false);
  }
  zeichneKnopf(NEUES_ZURUECK, '◀ Zurück', '#ffd166');
}
let neuesVorher = NEUES_VERSION;   // (Was war beim letzten Öffnen schon bekannt? Neues bekommt einen gelben Rand)
function neuesGesehenAlt() { return neuesVorher; }

function klickNeues(p) {
  if (neuesVideo && neuesVideo.warten) { trailerStarten(neuesVideo.art, 'titel'); return; }   // 🔗 Von einem Link: Jetzt geht's los!
  if (neuesVideo && VIDEOS[neuesVideo.art].trailer && imRechteck(p, TRAILER_TEILEN)) { trailerTeilen(neuesVideo.art); return; }
  if (neuesVideo && VIDEOS[neuesVideo.art].trailer) { trailerZu(); return; }   // 🎬 Klick = überspringen / fertig
  if (neuesVideo) {
    if (imRechteck(p, VIDEO_NOCHMAL)) { videoStarten(neuesVideo.art); return; }
    if (imRechteck(p, VIDEO_ZURUECK)) { neuesVideo = null; sound.klack(); }
    return;
  }
  if (imRechteck(p, NEUES_ZURUECK)) { zustand = 'titel'; sound.klack(); return; }
  if (neuesSeiten() > 1 && neuesSeite > 0 && imRechteck(p, NEUES_ZURUECK_SEITE)) { neuesSeite--; sound.klack(); return; }
  if (neuesSeiten() > 1 && neuesSeite < neuesSeiten() - 1 && imRechteck(p, NEUES_VOR)) { neuesSeite++; sound.klack(); return; }
  for (const k of neuesKarten()) {
    if (k.trailer && imRechteck(p, k.trailer)) { trailerStarten(trailerVon(k.n), 'neues'); return; }
    if (k.video && imRechteck(p, k.video)) { videoStarten(erklaerVideoVon(k.n)); return; }
  }
}
function neuesTaste(k) {
  if (neuesVideo && neuesVideo.warten) { if (k === 'escape') trailerZu(); else if (k === 'enter' || k === ' ') trailerStarten(neuesVideo.art, 'titel'); return; }
  if (neuesVideo && VIDEOS[neuesVideo.art].trailer) {
    const fertig = zeit - neuesVideo.t0 >= videoLaenge(VIDEOS[neuesVideo.art]);
    if (k === 'escape' || (k === 'enter' && (!fertig || neuesVideo.zurueck === 'titel'))) trailerZu();
    else if (k === 'enter' || k === ' ') trailerStarten(neuesVideo.art, neuesVideo.zurueck);
    return;
  }
  if (k === 'escape') { if (neuesVideo) neuesVideo = null; else zustand = 'titel'; }
  else if (neuesVideo && (k === 'enter' || k === ' ')) videoStarten(neuesVideo.art);
}
function videoStarten(art) { neuesVideo = { art, t0: zeit, vorher: -1 }; sound.klack(); }

// ===== 🎬 Der Video-Spieler =====
function videoLaenge(v) { return v.szenen.reduce((a, s) => a + s.dauer, 0); }
function zeichneVideo() {
  const v = VIDEOS[neuesVideo.art], gesamt = videoLaenge(v);
  const t = Math.min(gesamt - 0.001, zeit - neuesVideo.t0);
  // Welche Szene läuft gerade?
  let start = 0, szene = v.szenen[0];
  for (const s of v.szenen) { if (t < start + s.dauer) { szene = s; break; } start += s.dauer; }
  const s = t - start;
  // Töne genau einmal abspielen
  const vorher = neuesVideo.vorher;
  if (vorher >= 0) for (const [wann, ton] of szene.toene || []) if (vorher < start + wann && t >= start + wann) ton();
  neuesVideo.vorher = t;
  text(v.titel, W / 2, 34, 28, '#ffd166');
  // Die Leinwand
  ctx.save();
  rundesRechteck(NV.x, NV.y, NV.w, NV.h, 16); ctx.clip();
  ctx.translate(NV.x, NV.y);
  szene.malen(s, s / szene.dauer);
  ctx.restore();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4; rundesRechteck(NV.x, NV.y, NV.w, NV.h, 16); ctx.stroke();
  // Untertitel
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; rundesRechteck(NV.x, 432, NV.w, 66, 12); ctx.fill();
  umbrechenMitte(szene.text, W / 2, 444, NV.w - 40, 24, 19, '#fff');
  // Fortschritt
  ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.fillRect(NV.x, 510, NV.w, 8);
  ctx.fillStyle = '#4ade80'; ctx.fillRect(NV.x, 510, NV.w * Math.min(1, (zeit - neuesVideo.t0) / gesamt), 8);
  let x = NV.x; for (const sz of v.szenen) { x += NV.w * sz.dauer / gesamt; ctx.fillStyle = '#1b1f3a'; ctx.fillRect(x - 1, 510, 2, 8); }
  const fertig = zeit - neuesVideo.t0 >= gesamt;
  zeichneKnopf(VIDEO_NOCHMAL, fertig ? '⟲ Nochmal!' : '⟲ Von vorn', fertig ? '#4ade80' : '#9be89b');
  zeichneKnopf(VIDEO_ZURUECK, '◀ Zurück', '#ffd166');
}
function umbrechenMitte(t, x, y, maxB, zeilenH, groesse, farbe) {   // Text in mehreren Zeilen, in der Mitte
  ctx.font = `bold ${groesse}px system-ui, sans-serif`;
  const zeilen = []; let zeile = '';
  if (window.Sprache) t = Sprache.T(t);   // 🌍 erst übersetzen, dann umbrechen
  for (const wort of t.split(' ')) {
    const probe = zeile ? zeile + ' ' + wort : wort;
    if (ctx.measureText(probe).width > maxB && zeile) { zeilen.push(zeile); zeile = wort; } else zeile = probe;
  }
  if (zeile) zeilen.push(zeile);
  const y0 = y + (zeilen.length === 1 ? zeilenH / 2 : 0);
  zeilen.forEach((z, i) => text(z, x, y0 + i * zeilenH + 8, groesse, farbe, 'center', false));
}

// ===== Helfer zum Malen in den Videos (alles in Leinwand-Koordinaten: 840 × 360) =====
const VB = 840, VH = 360;
const vPhase = (s, a, b) => begrenzt((s - a) / (b - a), 0, 1);   // 0 vor a, 1 nach b, dazwischen langsam
const vMisch = (a, b, k) => a + (b - a) * k;
const VFARBEN = { lotte: '#ff9ecf', bolle: '#8fd3ff', wolke: '#ffe066', kruemel: '#9be89b', socke: '#c9a0ff', flocke: '#ffb36b' };
function vWiese() {
  const g = ctx.createLinearGradient(0, 0, 0, 210);
  g.addColorStop(0, '#7cc8f5'); g.addColorStop(1, '#d8f1ff');
  ctx.fillStyle = g; ctx.fillRect(0, 0, VB, VH);
  ctx.fillStyle = '#6abf4b'; ctx.fillRect(0, 210, VB, VH - 210);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (const [x, y, gr] of [[140, 60, 1], [520, 40, 1.3], [740, 90, 0.8]]) { const xx = (x + zeit * 8) % (VB + 120) - 60; ellipse(xx, y, 40 * gr, 16 * gr); ctx.fill(); ellipse(xx + 28 * gr, y - 9 * gr, 26 * gr, 15 * gr); ctx.fill(); }
  ctx.fillStyle = '#ffe066'; for (let i = 0; i < 30; i++) ctx.fillRect((i * 97) % VB, 225 + (i * 53) % 130, 4, 4);
}
function vSchaf(x, y, farbe, gr = 1, richtung = 1, laeuft = false, geist = false) {
  zeichneSchafKoerper(x, y, farbe, richtung, zeit * 14, laeuft, gr, geist);
}
function vSchild(x, y, t, farbe = '#fff', gr = 18) { text(t, x, y, gr, farbe); }
function vBlase(x, y, t, groesse = 15) {   // 💬 Sprechblase (Spitze zeigt nach unten auf (x, y))
  ctx.font = `bold ${groesse}px system-ui, sans-serif`;
  const b = ctx.measureText(t).width + 24, h = groesse + 18;
  const breite = neuesVideo && VIDEOS[neuesVideo.art] && VIDEOS[neuesVideo.art].trailer ? W : VB;   // Trailer sind breiter als Erklär-Videos
  const bx = begrenzt(x - b / 2, 6, breite - b - 6), by = y - h - 12;
  ctx.fillStyle = '#fff'; rundesRechteck(bx, by, b, h, 10); ctx.fill();
  dreieck(x - 8, by + h - 1, x + 8, by + h - 1, x, y);
  text(t, bx + b / 2, by + h / 2, groesse, '#1b1f3a', 'center', false);
}
function vMaus(x, y, klick = false) {   // 🖱️ Mauszeiger
  if (klick) { ctx.strokeStyle = 'rgba(255,209,102,0.9)'; ctx.lineWidth = 3; ellipse(x, y, 18, 18); ctx.stroke(); }
  ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 24); ctx.lineTo(x + 6, y + 18); ctx.lineTo(x + 11, y + 28); ctx.lineTo(x + 15, y + 26); ctx.lineTo(x + 10, y + 16); ctx.lineTo(x + 18, y + 16); ctx.closePath(); ctx.fill(); ctx.stroke();
}
function vMausWeg(s, punkte) {   // punkte = [[zeit, x, y], ...] → wo ist die Maus gerade?
  let p = punkte[0];
  for (let i = 1; i < punkte.length; i++) {
    const [t0, x0, y0] = punkte[i - 1], [t1, x1, y1] = punkte[i];
    if (s >= t0) { const k = vPhase(s, t0, t1), e = k * k * (3 - 2 * k); p = [0, vMisch(x0, x1, e), vMisch(y0, y1, e)]; }
  }
  return { x: p[1], y: p[2] };
}
function vGrube(x, y) {
  ctx.fillStyle = '#6b4f3a'; ellipse(x, y, 58, 22); ctx.fill();
  ctx.fillStyle = '#140c06'; ellipse(x, y + 1, 46, 15); ctx.fill();
}
function vGlocke(x, y) {
  ctx.fillStyle = '#6e4b2a'; ctx.fillRect(x - 4, y - 90, 8, 90); ctx.fillRect(x - 30, y - 92, 60, 8);
  ctx.fillStyle = '#f1c40f'; ctx.beginPath(); ctx.moveTo(x - 16, y - 55); ctx.quadraticCurveTo(x - 14, y - 84, x, y - 84); ctx.quadraticCurveTo(x + 14, y - 84, x + 16, y - 55); ctx.fill();
}
function vNase(x, y, laenge) {   // 🤥 Die Lügen-Nase wird länger
  ctx.fillStyle = '#c98b5a'; rundesRechteck(x, y - 4, laenge, 8, 4); ctx.fill();
}
// ----- Herden-Treffen: Karten nebeneinander -----
const V_NAMEN = [['Lotte', 'lotte'], ['Bolle', 'bolle'], ['Wolke', 'wolke'], ['Krümel', 'kruemel'], ['Socke', 'socke']];
function vKartenPos(i) { return { x: 30 + i * 160, y: 60, w: 140, h: 104 }; }
function vTreffen(titel = '🔔 Herden-Treffen') {
  ctx.fillStyle = '#3b2a1e'; ctx.fillRect(0, 0, VB, VH);
  ctx.fillStyle = '#4e3a2a'; for (let i = 0; i < 8; i++) ctx.fillRect(0, i * 48, VB, 2);
  text(titel, VB / 2, 28, 20, '#ffd166');
}
function vKarte(i, opt = {}) {   // opt: { geist, rot, leuchten, stimmen, extra }
  const k = vKartenPos(i), [name, f] = V_NAMEN[i];
  ctx.fillStyle = opt.geist ? '#6b6b7a' : '#f4e9d8'; rundesRechteck(k.x, k.y, k.w, k.h, 12); ctx.fill();
  if (opt.rot || opt.leuchten) {
    ctx.strokeStyle = opt.rot ? '#ff4d4d' : `rgba(255,209,102,${0.6 + Math.sin(zeit * 10) * 0.4})`; ctx.lineWidth = 5;
    rundesRechteck(k.x, k.y, k.w, k.h, 12); ctx.stroke();
  }
  text(name + (opt.extra || ''), k.x + k.w / 2, k.y + 18, 16, opt.rot ? '#c0392b' : '#1b1f3a', 'center', false);
  if (opt.geist) text('👻', k.x + k.w / 2, k.y + 62, 40, '#fff', 'center', false);
  else vSchaf(k.x + k.w / 2, k.y + 64, VFARBEN[f], 0.8);
  for (let j = 0; j < (opt.stimmen || 0); j++) text('✔', k.x + 16 + j * 20, k.y + k.h + 16, 18, '#4ade80');
}
function vMitte(i) { const k = vKartenPos(i); return { x: k.x + k.w / 2, y: k.y + k.h / 2 }; }

// ===== 🎬 Die Videos =====
const VIDEOS = {
  // ----- 🔪 Schlachter -----
  schlachter: {
    titel: '🔪 Der Schlachter',
    szenen: [
      { dauer: 4.5, text: 'Der Schlachter ist ein Wolf 🐺. Aber er sieht aus wie ein ganz normales Schaf!',
        toene: [[1.6, () => sound.knurren()]],
        malen(s) {
          vWiese();
          vSchaf(200 + Math.sin(s * 2) * 20, 270, VFARBEN.lotte, 1.6, 1, true);
          vSchaf(650 - Math.sin(s * 2) * 20, 280, VFARBEN.bolle, 1.6, -1, true);
          vSchaf(420, 250, VFARBEN.socke, 2.2);
          if (s > 1.5) {
            const a = vPhase(s, 1.5, 2);
            ctx.strokeStyle = `rgba(255,77,77,${a})`; ctx.lineWidth = 6; ellipse(420, 240, 95 + Math.sin(zeit * 8) * 6, 75); ctx.stroke();
            ctx.globalAlpha = a; text('🐺🔪 Schlachter', 420, 120, 34, '#ff6b6b'); ctx.globalAlpha = 1;
            vBlase(500, 200, 'Psst ... 🤫');
          }
        } },
      { dauer: 5, text: 'Beim Herden-Treffen klickt er ein Schaf an und RÄT seine Rolle.',
        toene: [[1.6, () => sound.klack()], [4.0, () => sound.klack()]],
        malen(s) {
          vTreffen();
          for (let i = 0; i < 5; i++) vKarte(i, { leuchten: i === 1 && s > 1.6, extra: i === 4 ? ' 🔪' : '' });
          if (s > 2) {   // Das Rate-Fenster
            const a = vPhase(s, 2, 2.3);
            ctx.globalAlpha = a;
            ctx.fillStyle = '#1b1f3a'; rundesRechteck(170, 200, 500, 140, 14); ctx.fill();
            text('Welche Rolle hat Bolle?', 420, 224, 18, '#ffd166');
            ['👃 Spürnase', '🛡️ Beschützer', '🤠 Lasso', '🔧 Bastler'].forEach((r, i) => {
              const x = 185 + i * 120, gewaehlt = i === 1 && s > 4;
              ctx.fillStyle = gewaehlt ? '#4ade80' : '#3a3f6a'; rundesRechteck(x, 250, 110, 70, 10); ctx.fill();
              text(r.split(' ')[0], x + 55, 274, 26, '#fff', 'center', false); text(r.split(' ')[1], x + 55, 306, 13, '#fff', 'center', false);
            });
            ctx.globalAlpha = 1;
          }
          const m = vMausWeg(s, [[0, 420, 330], [1.4, vMitte(1).x, vMitte(1).y], [2.6, vMitte(1).x, vMitte(1).y], [3.8, 185 + 120 + 55, 285]]);
          vMaus(m.x, m.y, (s > 1.5 && s < 1.9) || (s > 3.9 && s < 4.3));
        } },
      { dauer: 4.5, text: 'Richtig geraten? HAPS – das Schaf ist gefressen! 👻',
        toene: [[1.0, () => sound.fanfare()], [2.0, () => sound.haps()]],
        malen(s) {
          vTreffen();
          for (let i = 0; i < 5; i++) vKarte(i, { geist: i === 1 && s > 2.2, leuchten: i === 1 && s < 2.2, extra: i === 4 ? ' 🔪' : '' });
          if (s < 1) text('Bolle = 🛡️ Beschützer?', 420, 240, 30, '#fff');
          else if (s < 2.4) text('✔ RICHTIG!', 420, 240, 44, '#4ade80');
          const c = vMitte(1);
          if (s > 1.4 && s < 2.5) zeichneMaul(c.x, c.y, 170, 150, vPhase(s, 1.4, 2.0));
          if (s > 2.0 && s < 3.2) text('HAPS!', c.x, c.y - 70, 40, '#ff6b6b');
          if (s > 2.6) text('Bolle ist raus! 👻', 420, 260, 26, '#ffd166');
        } },
      { dauer: 6, text: 'Falsch geraten? Dann frisst er SICH selbst! Er darf 1-mal pro Treffen raten – und für jedes gefressene Schaf 1-mal mehr.',
        toene: [[1.0, () => sound.fehler()], [2.0, () => sound.haps()]],
        malen(s) {
          vTreffen();
          for (let i = 0; i < 5; i++) vKarte(i, { geist: (i === 1) || (i === 4 && s > 2.2), leuchten: (i === 2 && s < 1.2) || (i === 4 && s > 1.2 && s < 2.2), extra: i === 4 ? ' 🔪' : '' });
          if (s < 1) text('Wolke = 🔧 Bastler?', 420, 240, 30, '#fff');
          else if (s < 2.4) text('✖ FALSCH!', 420, 240, 44, '#ff6b6b');
          const c = vMitte(4);
          if (s > 1.4 && s < 2.5) zeichneMaul(c.x, c.y, 170, 150, vPhase(s, 1.4, 2.0));
          if (s > 2.0 && s < 3.2) text('HAPS!', c.x - 40, c.y - 70, 40, '#ff6b6b');
          if (s > 2.6) { text('Der Schlachter hat sich selbst gefressen! 😵', 420, 250, 22, '#ffd166'); text('Raten: 1-mal pro Treffen  +1 für jedes gefressene Schaf', 420, 300, 18, '#cfd3ff'); }
        } },
    ],
  },
  // ----- 🤠 Lassoschaf -----
  lasso: {
    titel: '🤠 Das Lassoschaf',
    szenen: [
      { dauer: 4, text: 'Das Lassoschaf ist ein Schaf 🐑 – mit einem Lasso! 🤠',
        malen(s) {
          vWiese();
          vSchaf(420, 260, '#ffffff', 2.4);
          text('🤠', 450, 175, 50, '#fff', 'center', false);
          const w = zeit * 7;   // Lasso kreist über dem Kopf
          ctx.strokeStyle = '#c98b5a'; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.moveTo(470, 230); ctx.lineTo(500 + Math.cos(w) * 40, 140 + Math.sin(w) * 12); ctx.stroke();
          ctx.beginPath(); ctx.ellipse(500 + Math.cos(w) * 40, 130 + Math.sin(w) * 12, 45, 14, 0, 0, Math.PI * 2); ctx.stroke();
          if (s > 1.5) vBlase(300, 200, 'Jiiihaaa!');
        } },
      { dauer: 4.5, text: 'Beim Herden-Treffen wählt die Herde jemanden raus ... und er muss gehen.',
        toene: [[0.3, () => sound.trippel()]],
        malen(s) {
          vWiese();
          ctx.fillStyle = '#8d6e4c'; ctx.fillRect(760, 170, 12, 110); ctx.fillRect(820, 170, 12, 110);   // Gatter
          text('🚪', 796, 150, 30, '#fff', 'center', false);
          [VFARBEN.lotte, '#ffffff', VFARBEN.wolke].forEach((f, i) => vSchaf(90 + i * 70, 270 + (i % 2) * 22, f, 1.2));
          text('🤠', 170, 262, 26, '#fff', 'center', false);
          vSchaf(vMisch(330, 680, vPhase(s, 0.3, 4.2)), 260, VFARBEN.bolle, 1.4, 1, s > 0.3);
          if (s > 0.6) vBlase(130, 230, 'Tschüss, Bolle! 👋');
        } },
      { dauer: 5.5, text: 'Drück unten auf „🤠 Vote stoppen!“ – und angel ihn mit dem Lasso zurück!',
        toene: [[0.9, () => sound.lasso()], [2.0, () => sound.boing()]],
        malen(s) {
          vWiese();
          ctx.fillStyle = '#8d6e4c'; ctx.fillRect(760, 170, 12, 110); ctx.fillRect(820, 170, 12, 110);
          [VFARBEN.lotte, '#ffffff', VFARBEN.wolke].forEach((f, i) => vSchaf(90 + i * 70, 270 + (i % 2) * 22, f, 1.2));
          text('🤠', 170, 262, 26, '#fff', 'center', false);
          const zurueck = vPhase(s, 2.2, 4.2), bx = vMisch(680, 330, zurueck * zurueck * (3 - 2 * zurueck));
          vSchaf(bx, 260, VFARBEN.bolle, 1.4, zurueck > 0 && zurueck < 1 ? -1 : 1, zurueck > 0 && zurueck < 1);
          const flug = vPhase(s, 0.9, 1.9);   // Das Seil fliegt ...
          if (flug > 0) {
            const zx = vMisch(185, bx, flug), zy = vMisch(250, 250, flug) - Math.sin(flug * Math.PI) * 90;
            ctx.strokeStyle = '#c98b5a'; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.moveTo(185, 280); ctx.quadraticCurveTo((185 + zx) / 2, Math.min(zy, 250) - 40, zx, zy); ctx.stroke();
            ctx.beginPath(); ctx.ellipse(zx, zy, flug < 1 ? 26 : 34, flug < 1 ? 10 : 14, 0, 0, Math.PI * 2); ctx.stroke();
          }
          if (s > 1.9 && s < 2.8) text('GEFANGEN!', bx, 170, 30, '#ffd166');
          const k = { x: 470, y: 306, w: 220, h: 46 };   // Der Knopf
          ctx.fillStyle = s > 0.6 && s < 1.0 ? '#fff' : '#ffb36b'; rundesRechteck(k.x, k.y, k.w, k.h, 12); ctx.fill();
          text('🤠 Vote stoppen!', k.x + k.w / 2, k.y + k.h / 2, 18, '#1b1f3a', 'center', false);
          const m = vMausWeg(s, [[0, 420, 200], [0.6, 580, 326], [9, 580, 326]]);
          vMaus(m.x, m.y, s > 0.6 && s < 1.0);
        } },
      { dauer: 5.5, text: 'Jetzt sehen ALLE, ob er ein Wolf war. Ein Wolf bleibt für alle ROT markiert! (Kein Wolf? Dann wissen alle: echtes Schaf.)',
        toene: [[0.9, () => sound.knurren()]],
        malen(s) {
          vWiese();
          [VFARBEN.lotte, '#ffffff', VFARBEN.wolke].forEach((f, i) => vSchaf(90 + i * 70, 270 + (i % 2) * 22, f, 1.2));
          vSchaf(420, 260, VFARBEN.bolle, 2.2);
          if (s > 0.9) {
            ctx.strokeStyle = '#ff4d4d'; ctx.lineWidth = 6; ellipse(420, 255, 90 + Math.sin(zeit * 8) * 5, 62); ctx.stroke();
            text('Bolle 🐺', 420, 165, 34, '#ff4d4d');
            ctx.strokeStyle = '#c98b5a'; ctx.lineWidth = 5; ellipse(445, 255, 22, 30); ctx.stroke();   // Seil am Hals
            if (s > 1.6) text('😱', 160, 210, 34, '#fff', 'center', false);
            if (s > 2.2) vBlase(640, 200, 'ERWISCHT!');
          } else text('?', 420, 160, 50, '#fff');
        } },
    ],
  },
  // ----- 📦 Beweiser -----
  beweiser: {
    titel: '📦 Der Beweiser',
    szenen: [
      { dauer: 4, text: 'Der Beweiser ist ein Schaf 🐑. Er macht ganz normal seine Aufgaben ...',
        malen(s) {
          vWiese();
          ctx.fillStyle = '#f4d03f'; ellipse(280, 250, 60, 22); ctx.fill();   // Heu
          vSchaf(360, 255, '#ffffff', 2, -1);
          text('📦', 360, 170, 36, '#fff', 'center', false);
          vSchaf(vMisch(840, 620, vPhase(s, 0.5, 3.5)), 270, VFARBEN.socke, 1.6, -1, s > 0.5 && s < 3.5);
          if (s > 2.5) text('🐺', 620, 200, 30, '#fff', 'center', false);
        } },
      { dauer: 4.5, text: 'Aber dann ... HAPS! Der Wolf frisst ihn. Jetzt ist er ein Geist 👻!',
        toene: [[1.0, () => sound.haps()], [1.8, () => sound.huuu()]],
        malen(s) {
          vWiese();
          ctx.fillStyle = '#f4d03f'; ellipse(280, 250, 60, 22); ctx.fill();
          vSchaf(vMisch(620, 480, vPhase(s, 0, 0.8)), 270, VFARBEN.socke, 1.6, -1, s < 0.8);
          if (s < 1.3) vSchaf(360, 255, '#ffffff', 2, -1);
          if (s > 0.6 && s < 1.5) zeichneMaul(360, 240, 190, 160, vPhase(s, 0.6, 1.1));
          if (s > 1.0 && s < 2) text('HAPS!', 360, 140, 40, '#ff6b6b');
          if (s > 1.3) {
            ctx.fillStyle = '#ffffff'; for (let i = 0; i < 8; i++) { ellipse(360 + Math.cos(i) * 40, 280 + Math.sin(i * 2) * 10, 10, 8); ctx.fill(); }   // Wolle bleibt liegen
            ctx.globalAlpha = 0.75; vSchaf(360, vMisch(250, 150, vPhase(s, 1.4, 2.6)) + Math.sin(zeit * 3) * 6, '#ffffff', 1.8, -1, false, true); ctx.globalAlpha = 1;
            if (s > 2.4) text('👻📦', 360, 70, 30, '#fff', 'center', false);
          }
        } },
      { dauer: 4.5, text: 'Als Geist fliegt er herum – sogar durch Wände! – zu EINEM Schaf.',
        malen(s) {
          vWiese();
          ctx.fillStyle = '#8a8f9a'; ctx.fillRect(400, 90, 40, 220);   // Eine Wand
          ctx.strokeStyle = '#6b7080'; ctx.lineWidth = 2; for (let y = 110; y < 310; y += 22) { ctx.beginPath(); ctx.moveTo(400, y); ctx.lineTo(440, y); ctx.stroke(); }
          vSchaf(680, 270, VFARBEN.lotte, 1.8, -1);
          text('Lotte', 680, 210, 18, '#fff');
          const k = vPhase(s, 0.3, 3.4);
          ctx.globalAlpha = 0.75; vSchaf(vMisch(120, 600, k), 170 + Math.sin(k * Math.PI * 3) * 30, '#ffffff', 1.6, 1, false, true); ctx.globalAlpha = 1;
          if (k > 0.45 && k < 0.6) text('Huiii – durch die Wand!', 420, 60, 22, '#ffd166');
        } },
      { dauer: 6.5, text: 'Er schickt ihm heimlich einen Beweis: 🧶 halbe Wolle in Wolf-Farbe, 🪶 ein Bild, wo der Wolf ist, oder 🐾 eine Pfotenspur zum Wolf!',
        toene: [[2.6, () => sound.klack()], [3.5, () => sound.beweis()]],
        malen(s) {
          vWiese();
          vSchaf(680, 270, VFARBEN.lotte, 1.8, -1);
          ctx.globalAlpha = 0.75; vSchaf(560, 170 + Math.sin(zeit * 3) * 6, '#ffffff', 1.6, 1, false, true); ctx.globalAlpha = 1;
          ctx.fillStyle = '#1b1f3a'; rundesRechteck(40, 40, 380, 130, 14); ctx.fill();
          text('Was schickst du Lotte?', 230, 62, 17, '#ffd166');
          ['🧶', '🪶', '🐾'].forEach((e, i) => {
            if (s < 0.3 + i * 0.4) return;
            const x = 70 + i * 115, gewaehlt = i === 2 && s > 2.6;
            ctx.fillStyle = gewaehlt ? '#4ade80' : '#3a3f6a'; rundesRechteck(x, 82, 100, 74, 10); ctx.fill();
            text(e, x + 50, 119, 38, '#fff', 'center', false);
          });
          const m = vMausWeg(s, [[0, 300, 300], [2.4, 330, 125], [9, 330, 125]]);
          vMaus(m.x, m.y, s > 2.6 && s < 3.0);
          if (s > 3.0) {   // Das Geschenk fliegt zu Lotte
            const k = vPhase(s, 3.0, 3.6);
            text('📦', vMisch(560, 680, k), vMisch(170, 200, k), 30, '#fff', 'center', false);
          }
          if (s > 3.6) {
            vBlase(690, 205, 'Aha! Die Spur führt zum Wolf! 🕵️');
            for (let i = 0; i < 6; i++) if (s > 3.8 + i * 0.25) text('🐾', 600 - i * 85, 320 - (i % 2) * 16, 22, '#fff', 'center', false);
          }
        } },
    ],
  },
  // ----- 🤥 Lügenbaron -----
  luegner: {
    titel: '🤥 Der Lügenbaron',
    szenen: [
      { dauer: 4, text: 'Der Lügenbaron ist ein Wolf 🐺 – und er kann richtig gut lügen! 🤥',
        toene: [[1.0, () => sound.hmm()]],
        malen(s) {
          vWiese();
          vSchaf(380, 260, VFARBEN.socke, 2.4);
          vNase(430, 250, 10 + vPhase(s, 0.8, 3) * 120);
          if (s > 1) vBlase(330, 175, 'Ich bin sooo ein liebes Schaf!');
          if (s > 2.5) text('🐺🤥', 650, 120, 40, '#fff', 'center', false);
        } },
      { dauer: 5, text: 'Beim Herden-Treffen drückt er auf „Lügen“ und schwärzt ein unschuldiges Schaf an ...',
        malen(s) {
          vTreffen();
          for (let i = 0; i < 5; i++) vKarte(i, { leuchten: i === 0 && s > 1, extra: i === 4 ? ' 🤥' : '' });
          if (s > 0.8) vBlase(vMitte(4).x - 120, 240, 'Ich hab GESEHEN, wie Lotte gefressen hat!', 16);
          if (s > 2.8) vBlase(vMitte(0).x + 60, 310, 'Was?! Das stimmt nicht! 😨', 16);
        } },
      { dauer: 4.5, text: 'Viele glauben ihm – und stimmen für das falsche Schaf! 😱',
        toene: [[0.6, () => sound.klack()], [1.2, () => sound.klack()], [1.8, () => sound.klack()]],
        malen(s) {
          vTreffen();
          const n = s > 1.8 ? 3 : s > 1.2 ? 2 : s > 0.6 ? 1 : 0;
          for (let i = 0; i < 5; i++) vKarte(i, { stimmen: i === 0 ? n : 0, leuchten: i === 0, extra: i === 4 ? ' 🤥' : '' });
          if (s > 2.4) text('Lotte muss gleich gehen ... 😢', 420, 260, 26, '#ffd166');
        } },
      { dauer: 6, text: 'Aber Vorsicht! Wer gesehen hat, dass Lotte echt ist (✨ Beweis-Aufgabe), verrät den Lügner – dann fliegt ER raus!',
        toene: [[2.0, () => sound.fehler()], [3.0, () => sound.klack()]],
        malen(s) {
          vTreffen();
          const umgedreht = s > 3;
          for (let i = 0; i < 5; i++) vKarte(i, { stimmen: i === 0 ? (umgedreht ? 0 : 3) : (i === 4 && umgedreht ? 4 : 0), rot: i === 4 && s > 2, extra: i === 4 ? ' 🤥' : '' });
          if (s > 0.4) vBlase(vMitte(1).x + 80, 250, 'Quatsch! Lotte hat geleuchtet ✨ – Socke LÜGT!', 16);
          if (s > 2) text('ENTLARVT! 🤥', vMitte(4).x - 20, 300, 30, '#ff6b6b');
        } },
    ],
  },
  // ----- 🪛 Mäh-genieur -----
  maehneur: {
    titel: '🪛 Der Mäh-genieur',
    szenen: [
      { dauer: 4, text: 'Der Mäh-genieur 🪛 ist ein Schaf – aber er darf durch die Gruben schleichen, wie ein Wolf!',
        malen(s) {
          vWiese();
          vGrube(200, 290); vGrube(660, 290);
          vSchaf(300, 260, '#ffffff', 2);
          text('🪛', 300, 180, 36, '#fff', 'center', false);
          if (s > 1.5) vBlase(330, 175, 'Ich kenn eine Abkürzung! 😎');
        } },
      { dauer: 5, text: 'Rein in die Grube ... und ganz woanders wieder raus. Eine super Abkürzung!',
        toene: [[1.2, () => sound.plumps()], [3.2, () => sound.boing()]],
        malen(s) {
          vWiese();
          vGrube(200, 290); vGrube(660, 290);
          if (s < 1.2) vSchaf(vMisch(300, 200, vPhase(s, 0, 1)), 262, '#ffffff', 2, -1, true);
          else if (s < 1.6) { const k = vPhase(s, 1.2, 1.6); ctx.save(); ctx.translate(200, 270); ctx.rotate(k * 6); vSchaf(0, 0, '#ffffff', 2 * (1 - k)); ctx.restore(); }
          if (s > 1.2 && s < 1.9) text('PLUMPS!', 200, 190, 30, '#fff');
          if (s > 1.6 && s < 3.2) {   // Unter der Erde: gestrichelter Pfeil
            const k = vPhase(s, 1.6, 3.1);
            ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 4; ctx.setLineDash([12, 10]);
            ctx.beginPath(); ctx.moveTo(200, 320); ctx.quadraticCurveTo(430, 360, vMisch(200, 660, k), 320); ctx.stroke(); ctx.setLineDash([]);
          }
          if (s > 3.2) {
            const k = vPhase(s, 3.2, 3.6);
            vSchaf(660, vMisch(300, 250, k) - Math.sin(k * Math.PI) * 40, '#ffffff', 2 * Math.max(0.2, k));
            if (s < 4) text('HOPP!', 660, 170, 30, '#fff');
          }
        } },
      { dauer: 5, text: 'Aber Achtung: Wer dich dabei sieht, hält DICH für den Wolf! 😱',
        toene: [[0.9, () => sound.angst()]],
        malen(s) {
          vWiese();
          vGrube(300, 290); vGlocke(80, 300);
          vSchaf(300, 255, '#ffffff', 1.8);
          text('🪛', 300, 185, 30, '#fff', 'center', false);
          const weg = vPhase(s, 2, 4.5);
          vSchaf(vMisch(620, 120, weg), 270, VFARBEN.wolke, 1.6, -1, weg > 0 && weg < 1);
          if (s > 0.8 && s < 2.4) vBlase(620, 220, 'Der kam aus der GRUBE! WOLF!!! 😱', 16);
          if (s > 2.4) text('🔔 Bimm bimm!', 100, 160, 22, '#ffd166');
          if (s > 3) vBlase(330, 190, 'Nein, ich bin der Mäh-genieur! 😰');
        } },
      { dauer: 5, text: 'In der Grube darfst du höchstens 10 Sekunden bleiben. Danach musst du 8 Sekunden warten.',
        malen(s) {
          vWiese();
          vGrube(420, 290);
          if (s < 3) {   // Augen gucken aus der Grube
            ctx.fillStyle = '#fff'; ellipse(408, 286, 7, 7); ctx.fill(); ellipse(432, 286, 7, 7); ctx.fill();
            ctx.fillStyle = '#000'; ellipse(410, 287, 3, 3); ctx.fill(); ellipse(434, 287, 3, 3); ctx.fill();
            text('⏱️ ' + Math.max(0, 10 - Math.floor(s * 3.4)), 420, 150, 50, s > 2 ? '#ff6b6b' : '#fff');
          } else {
            vSchaf(420, 240, '#ffffff', 1.8);
            ctx.fillStyle = '#6b6b7a'; rundesRechteck(300, 60, 240, 50, 12); ctx.fill();
            text('🕳️ Grube in ' + Math.max(1, 8 - Math.floor((s - 3) * 3.5)), 420, 85, 22, '#ddd', 'center', false);
          }
        } },
    ],
  },
};

// ===== 🎬 TRAILER (wie die Rollen-Trailer bei Among Us – ein kleiner Kinofilm mit Musik) =====
// Jeder Trailer läuft beim ersten Mal von selbst (auf dem Titelbild) und steht danach in den Neuigkeiten.
// NEUER TRAILER: In VIDEOS eintragen (trailer: true) und in NEUIGKEITEN mit video: '<name>' – fertig!
let trailerGesehen = [];
try { trailerGesehen = JSON.parse(localStorage.getItem('schafspelz-trailer') || '[]'); } catch (e) { /* egal */ }
// 🎬 JEDER Trailer läuft beim ersten Mal von selbst – der neueste zuerst.
// (Pro Besuch höchstens einer, damit man nicht 5 Trailer hintereinander schauen muss.)
let trailerSchonAutomatisch = false;
function naechsterNeuerTrailer() {
  const n = NEUIGKEITEN.find(n => trailerVon(n) && !trailerGesehen.includes(trailerVon(n)));
  return n ? trailerVon(n) : null;
}
function trailerStarten(art, zurueck) {
  zustand = 'neues';
  neuesVideo = { art, t0: zeit, vorher: -1, zurueck };
  if (!trailerGesehen.includes(art)) {
    trailerGesehen.push(art);
    try { localStorage.setItem('schafspelz-trailer', JSON.stringify(trailerGesehen)); } catch (e) { /* egal */ }
  }
}
// 🔗 TRAILER TEILEN (Idee von Tobias): Jeder Trailer hat einen Link, z. B. .../spiele/schafspelz/?trailer=hammerTrailer
// Wer den Link öffnet, sieht zuerst ein Kino-Plakat – Klick = Trailer läuft (mit Ton!), danach ist man im Spiel.
const TRAILER_TEILEN = { x: 12, y: 12, w: 196, h: 38 };
const ONLINE_ADRESSE = 'https://dabondi.github.io/saibot-gamedev/spiele/schafspelz/';   // (Auf dem eigenen Computer: trotzdem den Online-Link teilen)
let teilenMeldung = null;   // { t, text }
let linkTrailerGeprueft = false;
function trailerLink(art) {
  let basis = ONLINE_ADRESSE;
  try { if (!['localhost', '127.0.0.1'].includes(location.hostname) && location.protocol.startsWith('http')) basis = location.origin + location.pathname; } catch (e) { /* egal */ }
  return basis + '?trailer=' + encodeURIComponent(art);
}
function trailerTeilen(art) {
  const link = trailerLink(art);
  const geklappt = () => { teilenMeldung = { t: zeit, text: '✅ Link kopiert! Schick ihn deinen Freunden 📨' }; sound.klack(); };
  const zeigen = () => { teilenMeldung = { t: zeit, text: link }; try { window.prompt('Kopier diesen Link für deine Freunde:', link); } catch (e) { /* egal */ } };
  try { navigator.clipboard.writeText(link).then(geklappt, zeigen); } catch (e) { zeigen(); }
}
function linkTrailer() {   // Wurde das Spiel über einen Trailer-Link geöffnet?
  try { const a = new URLSearchParams(location.search).get('trailer'); return a && VIDEOS[a] && VIDEOS[a].trailer ? a : null; } catch (e) { return null; }
}
function trailerAutomatisch() {   // (vom Titelbild aufgerufen)
  if (!linkTrailerGeprueft) {
    linkTrailerGeprueft = true;
    const a = linkTrailer();
    if (a) { trailerSchonAutomatisch = true; zustand = 'neues'; neuesVideo = { art: a, t0: zeit, vorher: -1, zurueck: 'titel', warten: true }; return; }
  }
  if (trailerSchonAutomatisch || zeit < 1.2 || (typeof mp !== 'undefined' && mp.aktiv)) return;
  const art = naechsterNeuerTrailer();
  if (!art) return;
  trailerSchonAutomatisch = true;
  trailerStarten(art, 'titel');
}
function trailerZu() {
  const zurueck = neuesVideo && neuesVideo.zurueck;
  neuesVideo = null;
  if (zurueck === 'titel') zustand = 'titel';
  if (zurueck === 'rollen') zustand = 'rollen';   // 🎬 aus dem Rollen-Menü
}
const TRAILER_BALKEN = 62;   // Schwarze Kino-Balken oben und unten
function zeichneTrailerPlakat(v) {   // 🔗 Kino-Plakat, bevor ein geteilter Trailer startet
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const g = ctx.createRadialGradient(W / 2, 280, 10, W / 2, 280, 460); g.addColorStop(0, '#3a2a1a'); g.addColorStop(1, '#000');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  text('🎬 Jemand hat dir einen Trailer geschickt!', W / 2, 120, 22, '#ffd166');
  text(v.titel.replace(' – Trailer', ''), W / 2, 210, 46, '#fff');
  const puls = 1 + Math.sin(zeit * 4) * 0.06;
  ctx.fillStyle = '#ff4d4d'; ellipse(W / 2, 330, 52 * puls, 52 * puls); ctx.fill();
  ctx.fillStyle = '#fff'; dreieck(W / 2 - 16, 304, W / 2 - 16, 356, W / 2 + 26, 330);
  text('Klick zum Abspielen (mit Ton 🔊)', W / 2, 418, 20, '#fff', 'center', false);
  text('aus 🐺 Wolf im Schafspelz 🐑', W / 2, 520, 16, '#cfd3ff', 'center', false);
}
function zeichneTrailer() {
  const v = VIDEOS[neuesVideo.art], gesamt = videoLaenge(v);
  if (neuesVideo.warten) { zeichneTrailerPlakat(v); return; }
  const t = Math.min(gesamt, zeit - neuesVideo.t0);
  // Musik und Geräusche genau einmal
  if (neuesVideo.vorher >= 0) for (const [wann, ton] of v.musik) if (neuesVideo.vorher < wann && t >= wann) ton();
  neuesVideo.vorher = t;
  let start = 0, szene = v.szenen[v.szenen.length - 1];
  for (const s of v.szenen) { if (t < start + s.dauer) { szene = s; break; } start += s.dauer; }
  const s = Math.min(szene.dauer, t - start);
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.beginPath(); ctx.rect(0, TRAILER_BALKEN, W, H - 2 * TRAILER_BALKEN); ctx.clip();
  szene.malen(s, s / szene.dauer);
  ctx.restore();
  // Ein- und Ausblenden zwischen den Szenen (wie im Kino)
  const rand = Math.min(s, szene.dauer - s);
  if (rand < 0.25 && !szene.harterSchnitt) { ctx.fillStyle = `rgba(0,0,0,${1 - rand / 0.25})`; ctx.fillRect(0, 0, W, H); }
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, TRAILER_BALKEN); ctx.fillRect(0, H - TRAILER_BALKEN, W, TRAILER_BALKEN);
  if (szene.untertitel && s > 0.3) { ctx.globalAlpha = Math.min(1, (s - 0.3) / 0.5); text(szene.untertitel, W / 2, H - TRAILER_BALKEN / 2, 22, '#fff', 'center', false); ctx.globalAlpha = 1; }
  const fertig = t >= gesamt;
  text(fertig ? 'Klicken = weiter' : 'Klicken = überspringen', W - 110, 26, 13, fertig ? '#4ade80' : 'rgba(255,255,255,0.5)', 'center', false);
  if (fertig && neuesVideo.zurueck !== 'titel') text('Enter = nochmal', W - 110, 46, 12, '#9be89b', 'center', false);
  // 🔗 Link zum Teilen
  ctx.fillStyle = imRechteck(maus, TRAILER_TEILEN) ? '#fff' : '#7df9ff';
  rundesRechteck(TRAILER_TEILEN.x, TRAILER_TEILEN.y, TRAILER_TEILEN.w, TRAILER_TEILEN.h, 10); ctx.fill();
  text('🔗 Link kopieren', TRAILER_TEILEN.x + TRAILER_TEILEN.w / 2, TRAILER_TEILEN.y + TRAILER_TEILEN.h / 2, 15, '#1b1f3a', 'center', false);
  if (teilenMeldung && zeit - teilenMeldung.t < 3) text(teilenMeldung.text, TRAILER_TEILEN.x + TRAILER_TEILEN.w + 14, 31, teilenMeldung.text.length > 50 ? 11 : 15, '#4ade80', 'left', false);
}
// Kamera: langsam reinzoomen (z) und schwenken (dx)
function trailerKamera(s, dauer, z0, z1, cx = W / 2, cy = H / 2, dx = 0) {
  const k = s / dauer, z = z0 + (z1 - z0) * k;
  ctx.translate(cx + dx * k, cy); ctx.scale(z, z); ctx.translate(-cx, -cy);
}
function nachtWiese(dunkel = 0) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#060a1f'); g.addColorStop(0.55, '#16224a'); g.addColorStop(0.56, '#1c3b2a'); g.addColorStop(1, '#0d1f15');
  ctx.fillStyle = g; ctx.fillRect(-200, -200, W + 400, H + 400);
  ctx.fillStyle = '#fff'; for (let i = 0; i < 50; i++) ctx.fillRect((i * 173) % W, 70 + (i * 61) % 230, 2, 2);
  ctx.fillStyle = '#f5f0c8'; ellipse(780, 130, 34, 34); ctx.fill();
  ctx.fillStyle = '#16224a'; ellipse(795, 122, 30, 30); ctx.fill();   // Mondsichel
  if (dunkel) { ctx.fillStyle = `rgba(0,0,0,${dunkel})`; ctx.fillRect(-200, -200, W + 400, H + 400); }
}
function trailerTitel(satz, y, s, groesse = 30, farbe = '#fff') {   // Text blendet langsam ein
  ctx.globalAlpha = Math.min(1, s / 0.8); text(satz, W / 2, y, groesse, farbe, 'center', false); ctx.globalAlpha = 1;
}
const SCHLANGEN_LILA = '#c9a0ff';
const BUMM = () => { ton(48, 0, 1.4, 'sine', 0.4, 28); rauschen(0.7, 400, 60, 0.35); };
const HERZ = () => { ton(62, 0, 0.12, 'sine', 0.35, 40); ton(58, 0.22, 0.12, 'sine', 0.3, 38); };
const DROHN = d => { ton(55, 0, d, 'sawtooth', 0.045, 52); ton(82, 0, d, 'sine', 0.05, 80); };
VIDEOS.schlange = {
  titel: '🐍 Der Schlangenwolf – Trailer',
  trailer: true,
  musik: [
    [0.1, () => DROHN(7)], [3.6, () => BUMM()],
    ...[4.5, 5.5, 6.5, 7.3, 8.0, 8.6, 9.1, 9.6].map(z => [z, HERZ]),
    [7.2, () => DROHN(6)], [7.6, () => fressTon.zischen(1.5)],
    [10.0, () => BUMM()], [11.0, () => fressTon.ptui()], [12.0, () => { fressTon.platsch(); fressTon.zischen(1.2); }],
    [13.6, () => { BUMM(); fressTon.zischen(0.8); }], [14.8, () => { BUMM(); fressTon.zischen(0.8); }], [16.0, () => { BUMM(); fressTon.klapper(); }],
    [17.6, () => DROHN(3)], [19.2, () => sound.hmm()],
    [20.6, () => { BUMM(); ton(110, 0.05, 2.5, 'sawtooth', 0.09); ton(165, 0.05, 2.5, 'sawtooth', 0.07); ton(220, 0.05, 2.5, 'sawtooth', 0.06); ton(330, 0.4, 2.2, 'square', 0.04); }],
    [21.4, () => fressTon.zischen(2)],
  ],
  szenen: [
    { dauer: 3.5, malen(s) {   // 1. Schwarz – Text
      trailerTitel('Auf dem Bauernhof war alles friedlich ...', 280, s, 28, '#ddd');
    } },
    { dauer: 3.7, untertitel: '... bis ER kam.', malen(s) {   // 2. Nacht, die Herde schläft
      trailerKamera(s, 3.7, 1.0, 1.18, W / 2, 380);
      nachtWiese();
      [['#ff9ecf', 220, 400], ['#8fd3ff', 330, 430], ['#ffe066', 470, 405], ['#9be89b', 600, 440], ['#ffb36b', 720, 410]].forEach(([f, x, y], i) => {
        zeichneSchafKoerper(x, y + Math.sin(zeit * 2 + i) * 1.5, f, i % 2 ? -1 : 1, 0, false, 1.3);
        if (i % 2 === 0) text('z', x + 20 + Math.sin(zeit + i) * 4, y - 50 - ((zeit * 15 + i * 9) % 30), 16, '#cfe3ff', 'center', false);
      });
      ctx.fillStyle = `rgba(240,255,120,${0.5 + Math.sin(zeit * 5) * 0.4})`; ellipse(400 + Math.sin(zeit) * 80, 330 + Math.cos(zeit * 1.3) * 30, 3, 3); ctx.fill();   // Glühwürmchen
    } },
    { dauer: 3.0, harterSchnitt: false, malen(s) {   // 3. Im Gebüsch: grüne Augen ... Tssss
      trailerKamera(s, 3, 1.25, 1.45, W / 2, 300);
      nachtWiese(0.55);
      ctx.fillStyle = '#0b2416';
      for (let i = 0; i < 9; i++) { ellipse(300 + i * 45, 330 + (i % 2) * 18, 70, 55); ctx.fill(); }   // Busch
      if (s > 0.6) {
        const blinzel = Math.abs(Math.sin(s * 2.2)) > 0.12 ? 1 : 0.15;
        ctx.save(); ctx.shadowColor = '#4ade80'; ctx.shadowBlur = 25; ctx.fillStyle = '#4ade80';
        for (const ex of [450, 510]) { ctx.beginPath(); ctx.ellipse(ex, 315, 15, 9 * blinzel, 0, 0, Math.PI * 2); ctx.fill(); }
        ctx.fillStyle = '#000'; for (const ex of [450, 510]) { ctx.fillRect(ex - 2, 307, 4, 16 * blinzel); }   // Schlangen-Pupillen
        ctx.restore();
      }
      if (s > 1.4) {   // Die Zunge
        ctx.strokeStyle = '#ff4d6d'; ctx.lineWidth = 4; ctx.lineCap = 'round';
        const l = 20 + Math.abs(Math.sin(s * 14)) * 22;
        ctx.beginPath(); ctx.moveTo(480, 345); ctx.lineTo(480, 345 + l); ctx.lineTo(472, 353 + l); ctx.moveTo(480, 345 + l); ctx.lineTo(488, 353 + l); ctx.stroke();
        trailerTitel('Tssssssss ...', 200, s - 1.4, 30, '#9be89b');
      }
    } },
    { dauer: 3.6, untertitel: 'Er frisst nicht wie die anderen Wölfe ...', malen(s) {   // 4. PTUI! in Zeitlupe
      trailerKamera(s, 3.6, 1.05, 1.2, 480, 400, -40);
      nachtWiese(0.2);
      zeichneSchafKoerper(250, 420, SCHLANGEN_LILA, 1, 0, false, 2.0);
      text('🐍', 250, 330, 34, '#fff', 'center', false);
      const SX = 690, SY = 425;
      if (s < 2.0) zeichneSchafKoerper(SX + (s > 1.0 ? Math.sin(s * 50) * 2 : 0), SY, '#ff9ecf', -1, 0, false, 2.0);
      const mx = 310, my = 395;
      if (s > 0.6 && s < 1.0) { const g = ctx.createRadialGradient(mx, my, 2, mx, my, 45); g.addColorStop(0, 'rgba(120,255,120,0.9)'); g.addColorStop(1, 'rgba(120,255,120,0)'); ctx.fillStyle = g; ellipse(mx, my, 45, 45); ctx.fill(); }
      if (s > 1.0 && s < 2.0) {   // Säure fliegt – in ZEITLUPE
        const k = (s - 1.0) / 1.0, x = mx + (SX - mx) * k, y = my + (SY - 20 - my) * k - Math.sin(k * Math.PI) * 120;
        ctx.save(); ctx.shadowColor = '#4ade80'; ctx.shadowBlur = 20;
        ctx.fillStyle = '#4ade80'; ellipse(x, y, 20, 15); ctx.fill(); ctx.restore();
        for (let i = 1; i < 7; i++) { ctx.fillStyle = `rgba(74,222,128,${0.5 - i * 0.07})`; ellipse(x - i * 22, y + Math.sin(k * Math.PI) * i * 6, 14 - i, 11 - i); ctx.fill(); }
        text('PTUI!', mx + 30, my - 70, 40, '#9be89b');
        text('⏱️ Zeitlupe', 150, 130, 18, 'rgba(255,255,255,0.6)', 'center', false);
      }
      if (s > 2.0) {
        saeurePfuetze(SX, SY + 18, 90, s);
        zeichneSchafKoerper(SX, SY, mischFarbe('#ff9ecf', '#7bd389', Math.min(0.8, (s - 2) * 1.5)), -1, 0, false, 2.0);
        if (s < 2.6) { ctx.fillStyle = `rgba(160,255,160,${1 - (s - 2) / 0.6})`; ctx.fillRect(-200, -200, W + 400, H + 400); }   // Grüner Blitz
        text('SPLATSCH!', SX, SY - 140, 44, '#4ade80');
      }
    } },
    ...[1, 2, 3].map(stufe => ({ dauer: 1.2, harterSchnitt: true, malen(s) {   // 5. Schnell geschnitten: Stufe 1 – 2 – 3
      const g = ctx.createRadialGradient(W / 2, 330, 20, W / 2, 330, 500);
      g.addColorStop(0, '#163d22'); g.addColorStop(1, '#020805'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.save(); trailerKamera(s, 1.2, 1.3, 1.5, W / 2, 380);
      saeurePfuetze(W / 2, 410, 70 + stufe * 30, s + stufe);
      const gruen = ['#bff0b0', '#8fe08a'][stufe - 1];
      if (stufe === 1) zeichneSchafKoerper(W / 2 + Math.sin(s * 40) * 3, 392, gruen, -1, 0, false, 2.0);
      else if (stufe === 2) { ctx.save(); ctx.translate(W / 2, 410); ctx.scale(1.4, 0.4); ctx.translate(-W / 2, -410); zeichneSchafKoerper(W / 2, 392, gruen, -1, 0, false, 1.8); ctx.restore(); }
      else zeichneKnochen(W / 2, 400, 1.8, 0.2);
      ctx.restore(); ctx.save();   // (Zahl ohne Zoom)
      text(String(stufe), 140, 170, 110 * (1 + Math.max(0, 0.3 - s)), '#4ade80');
      text(['ein bisschen aufgelöst', 'ganz viel aufgelöst', 'nur noch ein Knochen 🦴'][stufe - 1], 140, 250, 18, '#c8ffb0');
      ctx.restore();
    } })),
    { dauer: 3.0, untertitel: 'Keine Wolle. Keine Spuren. Kein Beweis.', malen(s) {   // 6. Ein Schaf kommt vorbei ... nichts mehr da!
      trailerKamera(s, 3, 1.0, 1.08, W / 2, 400);
      nachtWiese(0.1);
      const k = Math.min(1, s / 1.2);
      zeichneSchafKoerper(150 + k * 330, 430, '#8fd3ff', 1, zeit * 12, k < 1, 1.8);
      ctx.fillStyle = 'rgba(74,222,128,0.18)'; ellipse(640, 450, 50, 12); ctx.fill();   // Nur ein ganz kleiner grüner Fleck ...
      if (s > 1.3) vBlase(480, 360, 'Hä? Hier war doch eben noch ... ? 🤔', 18);
    } },
    { dauer: 4.5, malen(s) {   // 7. Das Logo!
      const g = ctx.createRadialGradient(W / 2, 300, 10, W / 2, 300, 520);
      g.addColorStop(0, '#1d4a2a'); g.addColorStop(1, '#000'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      if (s < 0.3) { ctx.fillStyle = `rgba(200,255,200,${1 - s / 0.3})`; ctx.fillRect(0, 0, W, H); }
      const k = Math.min(1, s / 0.3), gr = 1 + (1 - k) * 2;
      ctx.save(); ctx.translate(W / 2, 260); ctx.scale(gr, gr); ctx.globalAlpha = k;
      ctx.shadowColor = '#4ade80'; ctx.shadowBlur = 30;
      text('🐍 DER SCHLANGENWOLF', 0, 0, 58, '#4ade80');
      ctx.restore();
      ctx.fillStyle = '#4ade80';   // Säure tropft von der Schrift
      for (let i = 0; i < 9; i++) { const p = ((s * 0.7 + i * 0.37) % 1), x = 230 + i * 62; if (s > 0.5) { ellipse(x, 292 + p * 160, 4, 6); ctx.fill(); } }
      if (s > 0.9) trailerTitel('Neue Wolf-Rolle', 335, s - 0.9, 24, '#fff');
      if (s > 1.6) trailerTitel('Jetzt in 🐺 Wolf im Schafspelz 🐑', 385, s - 1.6, 26, '#ffd166');
    } },
  ],
};

// ===== 🎬 Noch mehr Trailer! (Reihenfolge von Tobias: Schlachter, Lassoschaf, Beweiser, Lügenbaron, Mäh-genieur) =====
// --- Bausteine für alle Trailer ---
const TSCHING = () => { ton(2600, 0, 0.5, 'sine', 0.12, 2400); ton(3900, 0.02, 0.35, 'sine', 0.06); };   // Messer blitzt
const TICK = () => ton(1400, 0, 0.03, 'square', 0.08);
const WUSCH = () => rauschen(0.5, 600, 3500, 0.3);
const BUMMS = z => [z, () => BUMM()];
const TRAILER_FINALE = (grund) => () => { BUMM(); ton(grund, 0.05, 2.5, 'sawtooth', 0.09); ton(grund * 1.5, 0.05, 2.5, 'sawtooth', 0.07); ton(grund * 2, 0.05, 2.5, 'sawtooth', 0.06); ton(grund * 3, 0.4, 2.2, 'square', 0.035); };
function melodie(start, noten, dauer = 0.25, klang = 'square', laut = 0.06) {   // [[zeit, fn], ...] für eine kleine Melodie (0 = Pause)
  return noten.map((h, i) => [start + i * dauer, () => { if (h) ton(h, 0, dauer * 0.9, klang, laut); }]);
}
function trRaum(oben, unten) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, oben); g.addColorStop(1, unten); ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600);
}
function trSchwarz(satz, dauer = 3.2, farbe = '#ddd') {   // Szene: schwarz mit Text
  return { dauer, malen(s) { trailerTitel(satz, 290, s, 28, farbe); } };
}
function trLogo(titel, farbe, unter) {   // Szene: großes Logo mit Glühen
  return { dauer: 4.5, logo: true, malen(s) {
    const g = ctx.createRadialGradient(W / 2, 300, 10, W / 2, 300, 520);
    g.addColorStop(0, mischFarbe(farbe, '#000000', 0.7)); g.addColorStop(1, '#000'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (s < 0.3) { ctx.fillStyle = `rgba(255,255,255,${0.8 * (1 - s / 0.3)})`; ctx.fillRect(0, 0, W, H); }
    const k = Math.min(1, s / 0.3), gr = 1 + (1 - k) * 2;
    ctx.save(); ctx.translate(W / 2, 260); ctx.scale(gr, gr); ctx.globalAlpha = k;
    ctx.shadowColor = farbe; ctx.shadowBlur = 30;
    text(titel, 0, 0, titel.length > 18 ? 54 : 62, farbe);
    ctx.restore();
    if (s > 0.9) trailerTitel(unter, 335, s - 0.9, 24, '#fff');
    if (s > 1.6) trailerTitel('Jetzt in 🐺 Wolf im Schafspelz 🐑', 385, s - 1.6, 26, '#ffd166');
  } };
}
function trSchaf(x, y, farbe, gr, richtung = 1, laeuft = false, geist = false) { zeichneSchafKoerper(x, y, farbe, richtung, zeit * 12, laeuft, gr, geist); }
function trHut(x, y, gr, art) {   // 🤠 Cowboyhut / 🎩 Zylinder / ⛑️ Bauhelm
  ctx.save(); ctx.translate(x, y); ctx.scale(gr, gr);
  if (art === 'cowboy') {
    ctx.fillStyle = '#8a5a2b'; ellipse(0, 0, 30, 7); ctx.fill();
    rundesRechteck(-15, -20, 30, 21, 8); ctx.fill();
    ctx.fillStyle = '#5e3c1c'; ctx.fillRect(-15, -6, 30, 4);
  } else if (art === 'zylinder') {
    ctx.fillStyle = '#1b1b24'; ellipse(0, 0, 22, 5); ctx.fill(); ctx.fillRect(-13, -30, 26, 30);
    ctx.fillStyle = '#c0392b'; ctx.fillRect(-13, -8, 26, 5);
  } else {
    ctx.fillStyle = '#f1c40f'; ctx.beginPath(); ctx.arc(0, 0, 17, Math.PI, 0); ctx.fill(); ctx.fillRect(-22, -2, 44, 5);
    ctx.fillStyle = '#d4a20b'; ctx.fillRect(-3, -17, 6, 15);
  }
  ctx.restore();
}
function trKopf(x, y, gr, richtung = 1) { return { x: x + 21 * gr * richtung, y: y - 14 * gr }; }   // Wo ungefähr der Kopf ist (für Hüte)

// ----- 🔪 DER SCHLACHTER -----
VIDEOS.schlachterTrailer = {
  titel: '🔪 Der Schlachter – Trailer', trailer: true,
  musik: [
    [0.1, () => DROHN(6.5)], BUMMS(3.2),
    ...[3.6, 4.4, 5.2, 5.9, 6.5].map(z => [z, HERZ]),
    [7.0, () => DROHN(4)], [7.6, TSCHING], [8.6, () => fressTon.knurren()],
    ...Array.from({ length: 22 }, (_, i) => [10.0 + 2.6 * Math.pow(i / 22, 1.6), TICK]),   // Das Glücksrad tickt immer langsamer
    [13.0, () => BUMM()],
    [13.4, () => { sound.fanfare(); }], [14.3, () => { sound.haps(); fressTon.krunsch(); }],
    [15.9, () => sound.fehler()], [16.8, () => { sound.haps(); fressTon.krunsch(); }],
    [18.3, TRAILER_FINALE(98)], [18.5, TSCHING],
  ],
  szenen: [
    trSchwarz('Beim Herden-Treffen hat jeder ein Geheimnis ...'),
    { dauer: 3.8, untertitel: 'Wer ist wer?', malen(s) {   // Die Karten, Kamera fährt drüber
      trRaum('#1a0f0a', '#2e1c12');
      ctx.save(); trailerKamera(s, 3.8, 1.15, 1.25, W / 2, 300, -120);
      const namen = ['Lotte', 'Bolle', 'Wolke', 'Krümel', 'Flocke', 'Muffin'], farben = ['#ff9ecf', '#8fd3ff', '#ffe066', '#9be89b', '#ffb36b', '#7fe0d0'];
      namen.forEach((n, i) => {
        const x = 60 + i * 160, y = 200;
        ctx.fillStyle = '#f4e9d8'; rundesRechteck(x, y, 140, 170, 14); ctx.fill();
        text(n, x + 70, y + 24, 18, '#1b1f3a', 'center', false);
        trSchaf(x + 70, y + 110, farben[i], 1.1);
        text('?', x + 70, y + 58, 34 + Math.sin(zeit * 4 + i) * 3, '#c0392b', 'center', false);
      });
      ctx.restore();
      const g = ctx.createRadialGradient(W / 2, 300, 100, W / 2, 300, 520); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.8)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    } },
    { dauer: 3.0, untertitel: 'Aber EINER ... rät.', malen(s) {   // Rote Augen und ein Messer
      trRaum('#000', '#120404');
      ctx.save(); trailerKamera(s, 3, 1.0, 1.3, W / 2, 280);
      ctx.save(); ctx.shadowColor = '#ff2a2a'; ctx.shadowBlur = 30; ctx.fillStyle = '#ff2a2a';
      const auf = Math.min(1, s / 0.4);
      for (const x of [410, 550]) { ctx.beginPath(); ctx.ellipse(x, 280, 30, 12 * auf, 0, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
      if (s > 0.6) {   // Das Messer blitzt
        text('🔪', 480, 400, 70, '#fff', 'center', false);
        const b = (s - 0.6) * 3; if (b < 1) { ctx.fillStyle = `rgba(255,255,255,${1 - b})`; ctx.save(); ctx.translate(500, 380); ctx.rotate(0.8); ctx.fillRect(-60 * b, -3, 120 * b, 6); ctx.restore(); }
      }
      ctx.restore();
    } },
    { dauer: 3.4, untertitel: 'Bolle ist ... der ...?', malen(s) {   // Das Rollen-Glücksrad
      trRaum('#140808', '#2a0d0d');
      const rollen = ['👃', '💨', '🛡️', '🔧', '🤠', '🪛'], n = rollen.length;
      const k = Math.min(1, s / 2.9), e = 1 - Math.pow(1 - k, 3);
      const ziel = 2;   // 🛡️
      const winkel = e * (Math.PI * 2 * 4 + ((n - ziel) / n) * Math.PI * 2) - Math.PI / 2 - Math.PI / n;
      ctx.save(); ctx.translate(W / 2, 320);
      for (let i = 0; i < n; i++) {
        ctx.fillStyle = i % 2 ? '#7b1f1f' : '#a52a2a';
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 190, winkel + i * Math.PI * 2 / n, winkel + (i + 1) * Math.PI * 2 / n); ctx.fill();
        const m = winkel + (i + 0.5) * Math.PI * 2 / n;
        text(rollen[i], Math.cos(m) * 125, Math.sin(m) * 125, 44, '#fff', 'center', false);
      }
      ctx.fillStyle = '#ffd166'; ellipse(0, 0, 28, 28); ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#ffd166'; dreieck(W / 2 - 20, 105, W / 2 + 20, 105, W / 2, 140);   // Zeiger
    } },
    { dauer: 2.6, harterSchnitt: true, untertitel: 'Richtig? HAPS!', malen(s) {
      trRaum('#04140a', '#0a2a14');
      text('✔ RICHTIG!', W / 2, 150, 60 * (1 + Math.max(0, 0.25 - s) * 2), '#4ade80');
      if (s < 1.1) trSchaf(W / 2, 400, '#8fd3ff', 2.2);
      if (s > 0.7 && s < 1.7) zeichneMaul(W / 2, 380, 320, 280, Math.min(1, (s - 0.7) / 0.25));
      if (s > 1.1) text('👻', W / 2, 380, 90, '#fff', 'center', false);
    } },
    { dauer: 2.8, harterSchnitt: true, untertitel: 'Falsch? Dann frisst er ... SICH SELBST.', malen(s) {
      trRaum('#1a0404', '#300808');
      text('✖ FALSCH!', W / 2, 150, 60 * (1 + Math.max(0, 0.25 - s) * 2), '#ff4d4d');
      if (s < 1.6) { trSchaf(W / 2, 400, '#c9a0ff', 2.2); text('🔪', W / 2 + 90, 360, 50, '#fff', 'center', false); if (s > 0.5) text('Ups ... 😳', W / 2, 290, 28, '#fff'); }
      if (s > 1.2 && s < 2.2) zeichneMaul(W / 2, 380, 320, 280, Math.min(1, (s - 1.2) / 0.25));
      if (s > 1.6) text('👻', W / 2, 380, 90, '#fff', 'center', false);
    } },
    trLogo('🔪 DER SCHLACHTER', '#ff4d4d', 'Neue Wolf-Rolle'),
  ],
};

// ----- 🤠 DAS LASSOSCHAF -----
const WESTERN = [392, 523, 392, 523, 392, 0, 311, 349, 392, 0, 0, 0];   // Wiu-wiu ... (eigene kleine Pfeif-Melodie)
VIDEOS.lassoTrailer = {
  titel: '🤠 Das Lassoschaf – Trailer', trailer: true,
  musik: [
    ...melodie(0.3, WESTERN, 0.26, 'sine', 0.09), ...melodie(3.6, WESTERN.map(h => h && h * 1.5), 0.26, 'sine', 0.07),
    [6.8, () => DROHN(3)], [7.0, () => sound.trippel()],
    ...[10.2, 10.7, 11.2, 11.7].map(z => [z, HERZ]),
    [12.4, () => sound.lasso()], [13.2, () => sound.boing()], [13.4, WUSCH],
    [15.4, () => { BUMM(); fressTon.knurren(); }],
    [17.8, TRAILER_FINALE(131)], ...melodie(18.2, [523, 659, 784, 1046], 0.18, 'square', 0.06),
  ],
  szenen: [
    { dauer: 3.3, untertitel: 'Auf der Weide gibt es ein Gesetz ...', malen(s) {   // Sonnenuntergang, Steppenläufer rollt
      trRaum('#ff8a3d', '#5a1f3a');
      ctx.save(); trailerKamera(s, 3.3, 1.0, 1.1, W / 2, 400);
      ctx.fillStyle = '#ffd36b'; ellipse(W / 2, 360, 90, 90); ctx.fill();
      ctx.fillStyle = '#3a1a14'; ctx.fillRect(-300, 360, W + 600, 400);
      ctx.fillStyle = '#2a120e'; for (const x of [150, 760]) { ctx.fillRect(x, 230, 26, 140); ctx.fillRect(x - 40, 270, 40, 18); ctx.fillRect(x - 40, 240, 18, 40); ctx.fillRect(x + 26, 290, 40, 18); ctx.fillRect(x + 48, 250, 18, 50); }   // Kakteen
      const rx = -60 + s * 330;   // Steppenläufer
      ctx.save(); ctx.translate(rx, 380 - Math.abs(Math.sin(s * 5)) * 30); ctx.rotate(s * 6);
      ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 3; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(0, 0, 22, i, i + 2.5); ctx.stroke(); }
      ctx.restore(); ctx.restore();
    } },
    { dauer: 3.4, untertitel: '... wer rausgewählt wird, muss gehen.', malen(s) {   // Silhouetten: einer geht zum Tor
      trRaum('#ff8a3d', '#5a1f3a');
      ctx.fillStyle = '#ffd36b'; ellipse(W / 2, 360, 90, 90); ctx.fill();
      ctx.fillStyle = '#3a1a14'; ctx.fillRect(0, 360, W, 300);
      for (let i = 0; i < 4; i++) trSchaf(120 + i * 70, 400 + (i % 2) * 14, '#1a0a08', 1.3);
      ctx.fillStyle = '#1a0a08'; ctx.fillRect(820, 260, 14, 120); ctx.fillRect(880, 260, 14, 120); ctx.fillRect(820, 260, 74, 10);   // Tor
      trSchaf(400 + s * 110, 400, '#1a0a08', 1.4, 1, true);
    } },
    { dauer: 3.4, untertitel: 'Außer ... ER ist in der Stadt.', malen(s) {   // Großaufnahme mit Hut, Augen zusammenkneifen
      trRaum('#c25a2a', '#3a1420');
      ctx.save(); trailerKamera(s, 3.4, 1.6, 1.9, 520, 300);
      trSchaf(470, 380, '#ffffff', 2.4);
      const k = trKopf(470, 380, 2.4); trHut(k.x, k.y - 6, 2.0, 'cowboy');
      ctx.fillStyle = '#2b2b2b'; ctx.fillRect(k.x - 4, k.y + 24, 28, 6 * (1 - Math.min(1, s / 1.5)) + 3);   // Augen werden schmal
      ctx.restore();
      if (s > 1.6) trailerTitel('„Moment mal, Partner.“', 160, s - 1.6, 30, '#ffd166');
    } },
    { dauer: 3.0, untertitel: '🤠 Vote stoppen!', malen(s) {   // Lasso in Zeitlupe
      trRaum('#ff8a3d', '#5a1f3a');
      ctx.fillStyle = '#3a1a14'; ctx.fillRect(0, 380, W, 300);
      trSchaf(180, 420, '#ffffff', 1.8); const k = trKopf(180, 420, 1.8); trHut(k.x, k.y - 4, 1.5, 'cowboy');
      const zx = 760 - Math.max(0, s - 1.6) * 300, flug = Math.min(1, s / 1.4);
      trSchaf(zx, 420, '#8fd3ff', 1.7, s > 1.6 ? -1 : 1);
      const lx = 220 + (zx - 220) * flug, ly = 330 - Math.sin(flug * Math.PI) * 140;
      ctx.strokeStyle = '#d9a066'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(220, 390); ctx.quadraticCurveTo((220 + lx) / 2, ly - 80, lx, flug < 1 ? ly : 400); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(lx, flug < 1 ? ly : 400, 40, 16, 0, 0, Math.PI * 2); ctx.stroke();
      if (s > 1.4 && s < 2.4) text('YEE-HAW!', W / 2, 170, 50, '#ffd166');
    } },
    { dauer: 2.8, harterSchnitt: true, untertitel: 'Und jetzt sehen ALLE die Wahrheit.', malen(s) {   // Rot markiert!
      trRaum('#2a0606', '#000');
      const puls = 1 + Math.sin(zeit * 8) * 0.04;
      trSchaf(W / 2, 400, '#8fd3ff', 2.6);
      ctx.strokeStyle = '#ff2a2a'; ctx.lineWidth = 8; ellipse(W / 2, 390, 130 * puls, 90 * puls); ctx.stroke();
      text('🐺 WOLF!', W / 2, 180, 70 * (1 + Math.max(0, 0.3 - s) * 2), '#ff4d4d');
    } },
    trLogo('🤠 DAS LASSOSCHAF', '#ff9f43', 'Neue Schaf-Rolle'),
  ],
};

// ----- 📦 DER BEWEISER -----
VIDEOS.beweiserTrailer = {
  titel: '📦 Der Beweiser – Trailer', trailer: true,
  musik: [
    [0.1, () => DROHN(6.5)], ...melodie(0.5, [659, 0, 587, 0, 523, 0, 494, 0], 0.4, 'triangle', 0.05),
    [5.6, () => { sound.haps(); fressTon.krunsch(); }],
    [6.6, () => sound.huuu()], ...melodie(7.0, [784, 0, 740, 0, 698, 659], 0.35, 'sine', 0.05),
    [9.8, WUSCH], [10.4, WUSCH], [11.0, WUSCH],
    [12.6, () => sound.beweis()], [13.4, () => sound.beweis()], [14.2, () => sound.beweis()],
    [15.6, () => DROHN(3)], [17.0, () => { BUMM(); fressTon.knurren(); }],
    [18.6, TRAILER_FINALE(110)],
  ],
  szenen: [
    trSchwarz('Manche Schafe verschwinden spurlos ...'),
    { dauer: 2.6, untertitel: '... im Nebel.', malen(s) {
      nachtWiese(0.1);
      trSchaf(470, 420, '#ffffff', 2.0); text('📦', 470, 330, 30, '#fff', 'center', false);
      ctx.fillStyle = 'rgba(30,30,40,0.9)'; trSchaf(200 + s * 140, 425, '#15151c', 2.0);   // Schatten kommt
      for (let i = 0; i < 6; i++) { ctx.fillStyle = 'rgba(200,210,230,0.12)'; ellipse(((i * 210 + zeit * 30) % (W + 300)) - 150, 430 + (i % 3) * 30, 220, 40); ctx.fill(); }   // Nebel
      if (s > 2.4) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); }
    } },
    { dauer: 1.2, harterSchnitt: true, malen(s) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); text('HAPS!', W / 2, 300, 70 * (1 + Math.max(0, 0.2 - s) * 3), '#ff4d4d'); } },
    { dauer: 3.2, untertitel: 'Aber dieses Schaf ... gibt nicht auf.', malen(s) {   // Der Geist steigt auf
      trRaum('#050a1a', '#0d1a3a');
      const y = 460 - Math.min(1, s / 2) * 160 + Math.sin(zeit * 2) * 8;
      const g = ctx.createRadialGradient(W / 2, y, 10, W / 2, y, 200); g.addColorStop(0, 'rgba(140,190,255,0.5)'); g.addColorStop(1, 'rgba(140,190,255,0)');
      ctx.fillStyle = g; ellipse(W / 2, y, 200, 200); ctx.fill();
      ctx.globalAlpha = 0.8; trSchaf(W / 2, y, '#e8ecff', 2.4, 1, false, true); ctx.globalAlpha = 1;
      text('👻📦', W / 2, y - 110, 40, '#fff', 'center', false);
    } },
    { dauer: 2.4, untertitel: 'Durch Wände ...', malen(s) {   // Wände fliegen vorbei
      trRaum('#050a1a', '#0d1a3a');
      for (let i = 0; i < 4; i++) {
        const x = ((i * 300 - s * 900) % 1200 + 1200) % 1200 - 150;
        ctx.fillStyle = '#4a5262'; ctx.fillRect(x, 80, 60, 460);
        ctx.strokeStyle = '#3a4150'; ctx.lineWidth = 3; for (let y = 100; y < 540; y += 30) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 60, y); ctx.stroke(); }
      }
      ctx.globalAlpha = 0.8; trSchaf(W / 2, 320 + Math.sin(zeit * 3) * 15, '#e8ecff', 2.0, 1, false, true); ctx.globalAlpha = 1;
      ctx.strokeStyle = 'rgba(200,220,255,0.5)'; ctx.lineWidth = 3; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(W / 2 - 90 - i * 30, 280 + i * 15); ctx.lineTo(W / 2 - 200 - i * 30, 280 + i * 15); ctx.stroke(); }
    } },
    { dauer: 3.0, untertitel: '... mit einem geheimen Beweis.', malen(s) {   // Die 3 Beweise leuchten auf
      trRaum('#0a0a1a', '#1a1030');
      [['🧶', 'Halbe Wolle'], ['🪶', 'Feder & Tinte'], ['🐾', 'Pfotenspur']].forEach(([e, n], i) => {
        const a = s - 0.2 - i * 0.8; if (a < 0) return;
        const x = 200 + i * 280, k = Math.min(1, a / 0.25);
        const g = ctx.createRadialGradient(x, 290, 5, x, 290, 110); g.addColorStop(0, 'rgba(255,240,150,0.55)'); g.addColorStop(1, 'rgba(255,240,150,0)'); ctx.fillStyle = g; ellipse(x, 290, 110, 110); ctx.fill();
        text(e, x, 290, 80 * (1 + (1 - k)), '#fff', 'center', false);
        text(n, x, 380, 22, '#ffe9a0');
      });
    } },
    { dauer: 3.0, untertitel: 'Die Spur führt ... zu DIR.', malen(s) {   // Pfotenspur zu roten Augen
      nachtWiese(0.5);
      for (let i = 0; i < 8; i++) if (s > i * 0.2) text('🐾', 120 + i * 85, 460 - (i % 2) * 20, 26, '#fff', 'center', false);
      if (s > 1.8) { ctx.save(); ctx.shadowColor = '#ff2a2a'; ctx.shadowBlur = 25; ctx.fillStyle = '#ff2a2a'; for (const x of [830, 875]) { ellipse(x, 400, 12, 6); ctx.fill(); } ctx.restore(); }
    } },
    trLogo('📦 DER BEWEISER', '#d9b38c', 'Neue Schaf-Rolle'),
  ],
};

// ----- 🤥 DER LÜGENBARON -----
const WALZER = [262, 330, 392, 330, 294, 349, 440, 349, 262, 330, 392, 523];
VIDEOS.luegnerTrailer = {
  titel: '🤥 Der Lügenbaron – Trailer', trailer: true,
  musik: [
    [0.1, () => DROHN(3)],
    ...melodie(3.3, WALZER, 0.3, 'triangle', 0.07), ...melodie(6.9, WALZER.map(h => h * 1.25), 0.3, 'triangle', 0.06),
    [7.6, () => sound.hmm()], [9.0, () => ton(300, 0, 0.6, 'sine', 0.1, 900)], [9.8, () => ton(300, 0, 0.8, 'sine', 0.1, 1200)],
    [11.0, () => sound.klack()], [11.4, () => sound.klack()], [11.8, () => sound.klack()],
    [13.4, () => { rauschen(0.4, 4000, 300, 0.4); ton(600, 0, 0.3, 'sawtooth', 0.1, 100); }],   // Plattenkratzer!
    [14.0, () => { BUMM(); sound.fehler(); }],
    [16.4, TRAILER_FINALE(117)],
  ],
  szenen: [
    trSchwarz('Die Wahrheit ... ist sooo langweilig.'),
    { dauer: 3.6, untertitel: 'Meine Damen und Herren ... Schafe!', malen(s) {   // Vorhang auf!
      trRaum('#1a0a14', '#2a1020');
      const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(255,240,200,0.05)'); g.addColorStop(1, 'rgba(255,240,200,0.3)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(W / 2 - 50, 0); ctx.lineTo(W / 2 + 50, 0); ctx.lineTo(W / 2 + 230, 520); ctx.lineTo(W / 2 - 230, 520); ctx.fill();
      trSchaf(W / 2, 430, '#c9a0ff', 2.4); const k = trKopf(W / 2, 430, 2.4); trHut(k.x, k.y - 8, 1.6, 'zylinder');
      const auf = Math.min(1, s / 1.4) * 380;   // Vorhang geht auf
      ctx.fillStyle = '#9b1b2a';
      ctx.fillRect(-10, 0, W / 2 - auf + 10, H); ctx.fillRect(W / 2 + auf, 0, W / 2, H);
      ctx.fillStyle = '#7a1420'; for (let i = 0; i < 8; i++) { ctx.fillRect(W / 2 - auf - 30 - i * 60, 0, 10, H); ctx.fillRect(W / 2 + auf + 20 + i * 60, 0, 10, H); }
    } },
    { dauer: 3.6, untertitel: 'Er lügt ... und lügt ... und LÜGT.', malen(s) {   // Die Nase wächst!
      trRaum('#1a0a14', '#2a1020');
      ctx.save(); trailerKamera(s, 3.6, 1.3, 1.45, 420, 330);
      trSchaf(380, 420, '#c9a0ff', 2.4); const k = trKopf(380, 420, 2.4); trHut(k.x, k.y - 8, 1.6, 'zylinder');
      vNase(k.x + 30, k.y + 30, 10 + Math.min(1, s / 3) * 260);
      ctx.restore();
      if (s > 0.3) vBlase(300, 230, s < 1.7 ? 'ICH war es nicht! 😇' : 'Ich hab gesehen, wie LOTTE ...!', 20);
    } },
    { dauer: 2.8, untertitel: '... und alle glauben ihm.', malen(s) {   // Alle zeigen auf Lotte
      trRaum('#140a14', '#241020');
      trSchaf(W / 2, 420, '#ff9ecf', 2.2); text('Lotte', W / 2, 300, 24, '#fff');
      for (let i = 0; i < 6; i++) { const x = i < 3 ? 90 + i * 90 : 600 + (i - 3) * 90; trSchaf(x, 470, '#3a2a40', 1.2, i < 3 ? 1 : -1); if (s > 0.4 + i * 0.25) text('✔', x, 400, 30, '#4ade80'); }
      if (s > 1.8) text('😨', W / 2 + 80, 330, 40, '#fff', 'center', false);
    } },
    { dauer: 3.0, harterSchnitt: true, untertitel: '„Quatsch! Lotte hat geleuchtet ✨ – ER LÜGT!“', malen(s) {   // ENTLARVT!
      trRaum('#2a0404', '#000');
      trSchaf(W / 2, 430, '#c9a0ff', 2.4); const k = trKopf(W / 2, 430, 2.4); trHut(k.x, k.y - 8, 1.6, 'zylinder');
      vNase(k.x + 30, k.y + 30, 270);
      ctx.strokeStyle = '#ff2a2a'; ctx.lineWidth = 8; ellipse(W / 2, 420, 140, 95); ctx.stroke();
      if (s > 0.5) text('ENTLARVT! 🤥', W / 2, 170, 64 * (1 + Math.max(0, 0.75 - s) * 2), '#ff4d4d');
    } },
    trLogo('🤥 DER LÜGENBARON', '#ff8a5c', 'Neue Wolf-Rolle'),
  ],
};

// ----- 🪛 DER MÄH-GENIEUR -----
const AGENT = [330, 0, 330, 392, 0, 330, 0, 294, 330, 0, 0, 0];
VIDEOS.maehneurTrailer = {
  titel: '🪛 Der Mäh-genieur – Trailer', trailer: true,
  musik: [
    [0.1, () => DROHN(3)], [3.4, () => sound.plumps()], [4.0, () => sound.plumps()],
    [5.6, () => BUMM()], ...melodie(6.0, AGENT, 0.2, 'square', 0.06), ...melodie(8.4, AGENT, 0.2, 'square', 0.06),
    [9.6, WUSCH], [10.0, WUSCH], [10.4, WUSCH], [10.8, WUSCH], [11.6, () => sound.boing()],
    [12.6, () => sound.angst()],
    ...Array.from({ length: 10 }, (_, i) => [15.0 + i * 0.25, TICK]),
    [17.8, TRAILER_FINALE(147)],
  ],
  szenen: [
    trSchwarz('Die Gruben ... gehören den Wölfen.'),
    { dauer: 2.6, untertitel: 'Dachten sie.', malen(s) {   // Wölfe springen in Gruben
      nachtWiese(0.3);
      for (const [x, t0] of [[300, 0.2], [620, 0.8]]) {
        ctx.fillStyle = '#6b4f3a'; ellipse(x, 470, 70, 24); ctx.fill(); ctx.fillStyle = '#140c06'; ellipse(x, 471, 56, 16); ctx.fill();
        const k = (s - t0) / 0.6; if (k < 1) { ctx.save(); ctx.translate(x, 450 - (k > 0 ? Math.sin(k * Math.PI) * 80 : 0) + (k > 0.7 ? (k - 0.7) * 120 : 0)); ctx.rotate(Math.max(0, k) * 4); text('🐺', 0, 0, 60, '#fff', 'center', false); ctx.restore(); }
      }
    } },
    { dauer: 3.4, untertitel: 'Zeit für eine Abkürzung.', malen(s) {   // Agent mit Helm und Schraubenzieher
      trRaum('#0a1420', '#14283a');
      ctx.save(); trailerKamera(s, 3.4, 1.3, 1.5, 480, 330);
      trSchaf(460, 420, '#ffffff', 2.4); const k = trKopf(460, 420, 2.4); trHut(k.x, k.y - 4, 1.8, 'helm');
      ctx.save(); ctx.translate(560, 420); ctx.rotate(-0.6 + Math.sin(zeit * 3) * 0.1); text('🪛', 0, 0, 60, '#fff', 'center', false); ctx.restore();
      ctx.restore();
      ctx.strokeStyle = 'rgba(125,249,255,0.25)'; ctx.lineWidth = 1; for (let y = 70; y < 540; y += 6) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }   // Agenten-Bildschirm
      text('MISSION: GRUBE', 160, 110, 22, '#7df9ff', 'center', false);
    } },
    { dauer: 2.6, untertitel: 'Rein ... und WUSCH!', malen(s) {   // Unterirdisch durch die Röhre
      trRaum('#2a1a10', '#140c06');
      ctx.fillStyle = '#3a2618'; ctx.fillRect(0, 230, W, 200);
      ctx.strokeStyle = '#5a3c26'; ctx.lineWidth = 6; ctx.strokeRect(-10, 230, W + 20, 200);
      for (let i = 0; i < 10; i++) { const x = ((i * 120 - s * 1400) % 1200 + 1200) % 1200 - 120; ctx.strokeStyle = 'rgba(255,220,160,0.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, 260 + (i * 37) % 140); ctx.lineTo(x + 80, 260 + (i * 37) % 140); ctx.stroke(); }
      ctx.save(); ctx.translate(W / 2 + Math.sin(zeit * 20) * 4, 330); ctx.rotate(-0.15); trSchaf(0, 0, '#ffffff', 1.8); const k = trKopf(0, 0, 1.8); trHut(k.x, k.y - 4, 1.4, 'helm'); ctx.restore();
      if (s > 1.9) text('HOPP!', W / 2, 160, 50, '#ffd166');
    } },
    { dauer: 2.8, untertitel: 'Aber Vorsicht: Wer dich sieht, hält DICH für den Wolf!', malen(s) {
      nachtWiese(0.2);
      ctx.fillStyle = '#6b4f3a'; ellipse(320, 470, 70, 24); ctx.fill(); ctx.fillStyle = '#140c06'; ellipse(320, 471, 56, 16); ctx.fill();
      trSchaf(320, 440, '#ffffff', 1.8); const k = trKopf(320, 440, 1.8); trHut(k.x, k.y - 4, 1.4, 'helm');
      trSchaf(700, 450, '#ffe066', 1.8, -1);
      if (s > 0.4) vBlase(700, 380, 'WOLF!!! 😱', 26);
    } },
    { dauer: 2.6, untertitel: 'Nur 10 Sekunden. Dann musst du raus.', malen(s) {
      trRaum('#140606', '#000');
      text('⏱️ ' + Math.max(0, 10 - Math.floor(s * 4)), W / 2, 300, 110, s > 1.8 ? '#ff4d4d' : '#fff');
    } },
    trLogo('🪛 DER MÄH-GENIEUR', '#f1c40f', 'Neue Schaf-Rolle'),
  ],
};


// ===== 🔨 Hammerschwinger (Idee von Tobias, wie der Richter bei Among Us) =====
function vHammer(x, y, winkel, gr = 1) { zeichneHammerDing(x, y, winkel, gr); }
VIDEOS.hammer = {
  titel: '🔨 Der Hammerschwinger',
  szenen: [
    { dauer: 4.5, text: 'Der Hammerschwinger ist ein Schaf 🐑 – mit einem RIESEN-Hammer! 🔨',
      toene: [[1.2, () => sound.klack()]],
      malen(s) {
        vWiese();
        vSchaf(420, 270, '#ffffff', 2.4);
        vHammer(500, 300, -0.4 + Math.sin(zeit * 3) * 0.15, 1.0);
        if (s > 1.5) vBlase(330, 200, 'Ich warte auf meinen Moment ... 😎');
      } },
    { dauer: 4.5, text: 'Aber zuerst muss er 1 AUFGABE schaffen. Dann ist der Hammer bereit!',
      toene: [[2.6, () => sound.geschafft()], [3.2, () => sound.beweis()]],
      malen(s) {
        vWiese();
        ctx.fillStyle = '#8d6e4c'; ctx.fillRect(560, 200, 140, 16); ctx.fillRect(570, 216, 10, 50); ctx.fillRect(680, 216, 10, 50);   // Zaun reparieren
        vSchaf(vMisch(250, 520, vPhase(s, 0, 1.6)), 260, '#ffffff', 1.6, 1, s < 1.6);
        if (s > 1.6 && s < 2.6) text('🔧 klopf klopf', 620, 170, 20, '#fff');
        if (s > 2.6) { text('✅ Aufgabe geschafft!', 420, 90, 28, '#4ade80'); }
        if (s > 3.2) { const k = vPhase(s, 3.2, 3.6); ctx.globalAlpha = k; text('🔨 HAMMER BEREIT!', 420, 140, 30 * (1 + (1 - k)), '#ffb347'); ctx.globalAlpha = 1; }
      } },
    { dauer: 5.5, text: 'Beim Herden-Treffen drückt er „🔨 Hammer!“ und haut auf ein Schaf. Ist es ein WOLF? BONK – der Wolf fliegt raus!',
      toene: [[1.0, () => sound.klack()], [2.2, () => sound.trommel()], [3.3, () => { ton(90, 0, 0.35, 'square', 0.25, 40); rauschen(0.25, 200, 1500, 0.4); }], [3.7, () => sound.boing()]],
      malen(s) {
        vTreffen();
        const flieg = vPhase(s, 3.6, 5.0);
        for (let i = 0; i < 5; i++) if (i !== 1 || flieg === 0) vKarte(i, { leuchten: i === 1 && s > 1.8 && s < 3.3, rot: i === 1 && s > 3.3, extra: i === 4 ? ' 🔨' : '' });
        if (flieg > 0) {   // Bolle fliegt raus!
          const m = vMitte(1);
          ctx.save(); ctx.translate(m.x + flieg * 700, m.y + 40 - Math.sin(flieg * Math.PI) * 50); ctx.rotate(flieg * 8);
          vSchaf(0, 0, VFARBEN.bolle, 1.0); text('🐺', 0, -40, 30, '#fff', 'center', false); ctx.restore();
        }
        const m = vMitte(1);
        let w = -1.4; if (s > 2.2) w = -1.4 + vPhase(s, 2.9, 3.3) * 2.8;
        if (s > 2.2) vHammer(m.x - 120, m.y + 60, w, 0.8);
        if (s > 3.3 && s < 4.3) text('BONK! 🐺 WOLF!', 420, 220, 36, '#4ade80');
        const k = { x: 40, y: 300, w: 170, h: 44 };
        ctx.fillStyle = s > 1.0 && s < 1.4 ? '#fff' : '#ffb347'; rundesRechteck(k.x, k.y, k.w, k.h, 12); ctx.fill();
        text('🔨 Hammer!', k.x + k.w / 2, k.y + k.h / 2, 18, '#1b1f3a', 'center', false);
        const mz = vMausWeg(s, [[0, 420, 200], [0.9, 120, 320], [1.6, 120, 320], [2.1, m.x, m.y], [9, m.x, m.y]]);
        vMaus(mz.x, mz.y, (s > 1.0 && s < 1.4) || (s > 2.0 && s < 2.3));
      } },
    { dauer: 6, text: 'Aber Vorsicht! Haust du ein SCHAF oder die ZIEGE, dann fliegst DU selbst raus! Und du hast nur 1 Schlag pro Spiel.',
      toene: [[1.2, () => sound.trommel()], [2.2, () => { ton(90, 0, 0.35, 'square', 0.25, 40); rauschen(0.25, 200, 1500, 0.4); }], [2.6, () => sound.traurig()], [3.2, () => sound.boing()]],
      malen(s) {
        vTreffen();
        const flieg = vPhase(s, 3.2, 4.6);
        for (let i = 0; i < 5; i++) if (i !== 4 || flieg === 0) vKarte(i, { leuchten: i === 2 && s < 2.2, extra: i === 4 ? ' 🔨' : '' });
        const m = vMitte(2), ich = vMitte(4);
        if (s > 2.2) { ctx.fillStyle = 'rgba(74,222,128,0.35)'; const k = vKartenPos(2); rundesRechteck(k.x, k.y, k.w, k.h, 12); ctx.fill(); text('🐑 Kein Wolf!', m.x, m.y + 70, 18, '#4ade80'); }
        vHammer(m.x - 120, m.y + 60, s < 1.8 ? -1.4 : -1.4 + vPhase(s, 1.8, 2.2) * 2.8, 0.8);
        if (flieg > 0) {
          ctx.save(); ctx.translate(ich.x - flieg * 900, ich.y + 60 - Math.sin(flieg * Math.PI) * 50); ctx.rotate(-flieg * 8);
          vSchaf(0, 0, VFARBEN.socke, 1.0); ctx.restore();
        }
        if (s > 2.4) text('UPS! 😵 DU fliegst raus!', 420, 230, 30, '#ff6b6b');
      } },
  ],
};

// ----- 🎬 Trailer: DER HAMMERSCHWINGER (Gerichts-Film) -----
const BONK = () => { ton(80, 0, 0.5, 'square', 0.3, 35); ton(160, 0, 0.2, 'sawtooth', 0.15, 60); rauschen(0.3, 150, 1200, 0.5); };
VIDEOS.hammerTrailer = {
  titel: '🔨 Der Hammerschwinger – Trailer', trailer: true,
  musik: [
    [0.1, () => DROHN(6.5)],
    ...[3.4, 4.2, 5.0].map(z => [z, () => sound.klack()]),
    BUMMS(6.6), [7.0, () => DROHN(3.5)],
    [9.8, () => sound.geschafft()], [10.4, BONK],
    ...[11.6, 12.1, 12.6, 13.0, 13.3, 13.55].map(z => [z, HERZ]),
    [14.0, BONK], [14.5, () => sound.boing()], [14.6, () => fressTon.knurren()],
    [16.7, BONK], [17.0, () => sound.traurig()], [17.6, () => sound.boing()],
    [19.6, TRAILER_FINALE(110)], [19.8, BONK],
  ],
  szenen: [
    trSchwarz('Auf dem Bauernhof gibt es kein Gericht ...'),
    { dauer: 3.4, untertitel: '... nur die Herde. Und die irrt sich.', malen(s) {   // Die Herde zeigt auf ein falsches Schaf
      trRaum('#1a1424', '#2a1e34');
      for (let i = 0; i < 5; i++) trSchaf(140 + i * 90, 470 + (i % 2) * 14, '#3a3050', 1.2);
      trSchaf(720, 440, '#ff9ecf', 1.9, -1);
      if (s > 0.4) for (let i = 0; i < 3; i++) if (s > 0.4 + i * 0.8) text('👉', 330 + i * 40, 400 - i * 16, 30, '#fff', 'center', false);
      if (s > 2.2) vBlase(720, 360, 'Aber ich war es nicht! 😢', 20);
    } },
    { dauer: 3.3, untertitel: 'Zeit für ... GERECHTIGKEIT.', malen(s) {   // Hammer wird aus dem Schatten gezogen
      trRaum('#060408', '#140c10');
      const g = ctx.createRadialGradient(W / 2, 320, 10, W / 2, 320, 260); g.addColorStop(0, 'rgba(255,200,120,0.35)'); g.addColorStop(1, 'rgba(255,200,120,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.save(); trailerKamera(s, 3.3, 1.0, 1.4, W / 2, 330);
      zeichneHammerDing(W / 2, 500 - Math.min(1, s / 1.6) * 60, Math.sin(zeit * 1.5) * 0.05, 2.0);
      ctx.restore();
      if (s > 2.4) { ctx.fillStyle = `rgba(255,255,255,${Math.max(0, 1 - (s - 2.4) * 4)})`; ctx.fillRect(0, 0, W, H); }
    } },
    { dauer: 3.4, untertitel: 'Erst die Arbeit ... dann der Hammer.', malen(s) {
      nachtWiese(0.4);
      trSchaf(380, 440, '#ffffff', 2.0); const k = trKopf(380, 440, 2.0);
      zeichneHammerDing(470, 470, -0.5 + (s > 2.6 ? Math.min(1, (s - 2.6) * 6) * 1.6 : 0), 0.9);
      ctx.fillStyle = '#8d6e4c'; ctx.fillRect(560, 420, 220, 18); ctx.fillRect(580, 438, 12, 60); ctx.fillRect(760, 438, 12, 60);
      if (s > 2.7) text('✅ AUFGABE GESCHAFFT', W / 2, 200, 40, '#4ade80');
      if (s > 0.3 && s < 2.5) text('🔧', k.x + 120, k.y, 30, '#fff', 'center', false);
    } },
    { dauer: 3.6, harterSchnitt: true, untertitel: 'Ein Schlag. Auf den WOLF ...', malen(s) {   // Treffer!
      trRaum('#0a1a10', '#04140a');
      if (s < 1.0) trSchaf(W / 2 + 60, 430, '#9be89b', 2.2);
      const w = s < 0.7 ? -1.5 + Math.sin(zeit * 20) * 0.05 : -1.5 + Math.min(1, (s - 0.7) / 0.18) * 2.9;
      zeichneHammerDing(W / 2 - 200, 480, w, 1.6);
      if (s > 0.9) {
        const p = Math.min(1, (s - 0.9) / 1.6);
        ctx.save(); ctx.translate(W / 2 + 60 + p * 600, 430 - Math.sin(p * Math.PI) * 300); ctx.rotate(p * 10);
        trSchaf(0, 0, '#9be89b', 2.2 * (1 - p * 0.5)); text('🐺', 0, -60, 50, '#fff', 'center', false); ctx.restore();
        text('BONK!', W / 2, 180, 80 * (1 + Math.max(0, 0.25 - (s - 0.9)) * 3), '#ffd166');
      }
      if (s > 2.0) text('🐺 WOLF – RAUS!', W / 2, 270, 40, '#4ade80');
    } },
    { dauer: 3.2, harterSchnitt: true, untertitel: '... aber triffst du ein Schaf, fliegst DU.', malen(s) {
      trRaum('#1a0606', '#300808');
      trSchaf(W / 2 + 80, 430, '#ff9ecf', 2.2, -1);
      const w = s < 0.4 ? -1.5 : -1.5 + Math.min(1, (s - 0.4) / 0.18) * 2.9;
      if (s < 1.4) { trSchaf(W / 2 - 220, 430, '#ffffff', 2.0); zeichneHammerDing(W / 2 - 120, 480, w, 1.4); }
      if (s > 0.6) text('🐑 KEIN WOLF!', W / 2, 180, 50, '#ff6b6b');
      if (s > 1.4) {
        const p = Math.min(1, (s - 1.4) / 1.4);
        ctx.save(); ctx.translate(W / 2 - 220 - p * 500, 430 - Math.sin(p * Math.PI) * 280); ctx.rotate(-p * 10);
        trSchaf(0, 0, '#ffffff', 2.0 * (1 - p * 0.5)); ctx.restore();
        text('UPS! 😵', W / 2 - 200, 280, 40, '#fff');
      }
    } },
    trLogo('🔨 DER HAMMERSCHWINGER', '#ffb347', 'Neue Schaf-Rolle'),
  ],
};


// ===== 🦅 Geier (Idee von Tobias): neutral wie die Ziege =====
function vGeierSchatten(x, y, gr = 1) {   // Ein Geier kreist (nur als Schatten am Himmel)
  ctx.save(); ctx.translate(x, y); ctx.scale(gr, gr);
  ctx.fillStyle = '#2a1c14';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-30, -18 - Math.sin(zeit * 6) * 8, -60, 4); ctx.quadraticCurveTo(-30, -4, 0, 6);
  ctx.quadraticCurveTo(30, -4, 60, 4); ctx.quadraticCurveTo(30, -18 - Math.sin(zeit * 6) * 8, 0, 0); ctx.fill();
  ellipse(0, 3, 8, 6); ctx.fill();
  ctx.restore();
}
function vWolleHaufen(x, y, farbe, gr = 1) {
  ctx.fillStyle = farbe;
  for (const [dx, dy, r] of [[-14, 0, 11], [0, -6, 13], [14, 0, 11], [0, 6, 10]]) { ellipse(x + dx * gr, y + dy * gr, r * gr, r * gr * 0.8); ctx.fill(); }
}
VIDEOS.geier = {
  titel: '🦅 Der Geier',
  szenen: [
    { dauer: 4.5, text: 'Der Geier sieht aus wie ein Schaf 🐑 – aber er gehört zu NIEMANDEM. Nicht zu den Schafen, nicht zu den Wölfen!',
      malen(s) {
        vWiese();
        vSchaf(220, 280, VFARBEN.lotte, 1.3); vSchaf(320, 290, VFARBEN.bolle, 1.3);
        vSchaf(620, 280, VFARBEN.kruemel, 1.3); text('🐺', 620, 220, 26, '#fff', 'center', false);
        vSchaf(450, 250, '#ffffff', 2.0); text('🦅', 450, 160, 40, '#fff', 'center', false);
        if (s > 1.5) vBlase(450, 140, 'Ich spiel für mich allein! 😎');
        vGeierSchatten(150 + s * 120, 70, 0.8);
      } },
    { dauer: 5, text: 'Wenn ein Wolf ein Tier frisst, bleibt Wolle liegen. Der Geier läuft hin und drückt E: MAMPF – die Wolle ist weg!',
      toene: [[2.6, () => fressTon.mampf()], [2.9, () => fressTon.mampf()]],
      malen(s) {
        vWiese();
        const weg = s > 2.6;
        if (!weg) vWolleHaufen(560, 290, VFARBEN.wolke, 1.4);
        vSchaf(vMisch(200, 500, vPhase(s, 0.3, 2.2)), 280, '#ffffff', 1.6, 1, s > 0.3 && s < 2.2);
        if (s > 2.3 && s < 2.6) text('[E]', 560, 230, 26, '#ffd166');
        if (weg && s < 4) text('MAMPF! 🦅', 560, 200, 34, '#ffb347');
        if (weg) { text('🧶 1 / 3', 420, 80, 30, '#fff'); }
      } },
    { dauer: 5, text: 'Hat er 3 Wolle gefressen, gewinnt der GEIER – ganz allein! Schafe UND Wölfe haben verloren.',
      toene: [[1.0, () => fressTon.mampf()], [2.0, () => fressTon.mampf()], [3.0, () => sound.siegZiege(0)]],
      malen(s) {
        vWiese();
        const n = s < 1.0 ? 1 : s < 2.0 ? 2 : 3;
        text(['🧶', '🧶', '🧶'].map((e, i) => i < n ? e : '⬜').join(' '), 420, 90, 40, '#fff');
        vSchaf(420, 270, '#ffffff', 2.0);
        if (s > 3) { text('🦅 DER GEIER GEWINNT! 🦅', 420, 170, 34, '#4ade80'); vGeierSchatten(420, 40 + Math.sin(zeit * 2) * 6, 1.2); }
      } },
    { dauer: 5.5, text: 'Aber Vorsicht: Wer ihn beim Fressen sieht, denkt, ER ist der Wolf! Dann wird er beim Treffen vielleicht rausgeworfen ...',
      toene: [[1.4, () => fressTon.mampf()], [2.0, () => sound.angst()]],
      malen(s) {
        vWiese();
        if (s < 1.4) vWolleHaufen(470, 290, VFARBEN.socke, 1.3);
        vSchaf(420, 280, '#ffffff', 1.6);
        vSchaf(700, 280, VFARBEN.lotte, 1.4, -1);
        if (s > 1.4 && s < 2.4) text('MAMPF!', 450, 200, 26, '#ffb347');
        if (s > 2.0) vBlase(700, 220, 'Er frisst Wolle?! WOLF!!! 😱');
        if (s > 3.2) { ctx.strokeStyle = '#ff4d4d'; ctx.lineWidth = 5; ellipse(420, 270, 70, 55); ctx.stroke(); }
      } },
  ],
};

// ----- 🎬 Trailer: DER GEIER (Wüsten-Western, Geier kreisen) -----
VIDEOS.geierTrailer = {
  titel: '🦅 Der Geier – Trailer', trailer: true,
  musik: [
    [0.1, () => DROHN(7)], ...melodie(0.6, [220, 0, 262, 247, 0, 220, 0, 0, 196, 0, 220, 0], 0.32, 'triangle', 0.06),
    [3.6, () => ton(1800, 0, 0.9, 'sine', 0.06, 900)], [4.6, () => ton(1700, 0, 0.9, 'sine', 0.06, 800)],   // Geier-Schrei
    BUMMS(7.2), [7.4, () => fressTon.knurren()],
    ...[9.6, 10.3, 11.0].map(z => [z, HERZ]), [11.6, () => fressTon.mampf()], [11.9, () => fressTon.mampf()],
    [13.2, () => { fressTon.mampf(); TICK(); }], [14.0, () => { fressTon.mampf(); TICK(); }], [14.8, () => { fressTon.mampf(); TICK(); BUMM(); }],
    [16.4, () => sound.angst()],
    [18.6, TRAILER_FINALE(104)], [18.8, () => ton(1800, 0.3, 1.0, 'sine', 0.07, 800)],
  ],
  szenen: [
    trSchwarz('Es gibt Schafe. Es gibt Wölfe ...'),
    { dauer: 4.0, untertitel: '... und es gibt einen, der einfach nur WARTET.', malen(s) {   // Geier kreisen über der Weide
      trRaum('#e8a25a', '#8a4a2a');
      ctx.fillStyle = '#5a3020'; ctx.fillRect(-300, 420, W + 600, 400);
      for (let i = 0; i < 3; i++) { const a = zeit * 0.8 + i * 2.1; vGeierSchatten(W / 2 + Math.cos(a) * 220, 200 + Math.sin(a) * 60, 1.2 - i * 0.2); }
      for (let i = 0; i < 4; i++) trSchaf(200 + i * 170, 470 + (i % 2) * 10, '#3a2018', 1.2);
    } },
    { dauer: 3.0, harterSchnitt: true, untertitel: 'Der Wolf hat gefressen ...', malen(s) {
      trRaum('#1a0606', '#2a0808');
      ctx.save(); trailerKamera(s, 3, 1.0, 1.25, W / 2, 380);
      vWolleHaufen(W / 2, 420, '#ff9ecf', 2.6);
      ctx.restore();
      if (s > 0.6) text('🐺💨', W / 2 + 260 + s * 60, 380, 50, '#fff', 'center', false);
    } },
    { dauer: 3.2, untertitel: '... aber die Reste? Die gehören IHM.', malen(s) {   // Augen im Dunkeln, dann Schaf mit Geier-Blick
      trRaum('#0a0604', '#1a100a');
      vWolleHaufen(560, 440, '#ff9ecf', 1.8);
      const x = 200 + Math.min(1, s / 2) * 220;
      trSchaf(x, 440, '#ffffff', 2.0, 1, s < 2);
      ctx.save(); ctx.shadowColor = '#ffb347'; ctx.shadowBlur = 20; text('🦅', x, 330, 40, '#fff', 'center', false); ctx.restore();
    } },
    { dauer: 3.4, harterSchnitt: true, untertitel: 'MAMPF. MAMPF. MAMPF.', malen(s) {   // 3 schnelle Schnitte, Zähler
      trRaum('#2a1408', '#140804');
      const n = s < 0.8 ? 0 : s < 1.6 ? 1 : s < 2.4 ? 2 : 3;
      text(['🧶', '🧶', '🧶'].map((e, i) => i < n ? e : '⬜').join('  '), W / 2, 200, 70, '#fff');
      if (n > 0) text(`${n} / 3`, W / 2, 330, 60 * (1 + Math.max(0, 0.2 - ((s - 0.8) % 0.8)) * 3), n === 3 ? '#4ade80' : '#ffd166');
    } },
    { dauer: 3.0, untertitel: 'Nur ... lass dich nicht erwischen.', malen(s) {
      nachtWiese(0.3);
      trSchaf(380, 450, '#ffffff', 1.9);
      trSchaf(720, 450, '#ffe066', 1.8, -1);
      if (s > 0.5) vBlase(720, 380, 'DU FRISST WOLLE?! 😱', 24);
      if (s > 1.6) { ctx.strokeStyle = '#ff4d4d'; ctx.lineWidth = 6; ellipse(380, 440, 90, 70); ctx.stroke(); }
    } },
    trLogo('🦅 DER GEIER', '#e0a060', 'Neue NEUTRALE Rolle – kein Team, nur Hunger'),
  ],
};


// ===== 📸 Fotograf (Idee von Tobias) =====
function vKamera(x, y, gr = 1) {   // Eine kleine Fotokamera
  ctx.save(); ctx.translate(x, y); ctx.scale(gr, gr);
  ctx.fillStyle = '#2b2b33'; rundesRechteck(-26, -16, 52, 34, 6); ctx.fill();
  ctx.fillRect(-10, -22, 20, 8);
  ctx.fillStyle = '#9aa4b5'; ellipse(0, 1, 12, 12); ctx.fill();
  ctx.fillStyle = '#1b1f3a'; ellipse(0, 1, 7, 7); ctx.fill();
  ctx.fillStyle = '#ffd166'; ellipse(18, -10, 3, 3); ctx.fill();
  ctx.restore();
}
function vPolaroid(x, y, b, h, dreh, inhalt) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(dreh);
  ctx.fillStyle = '#fbf8ee'; rundesRechteck(-b / 2 - 10, -h / 2 - 10, b + 20, h + 46, 4); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.rect(-b / 2, -h / 2, b, h); ctx.clip(); inhalt(-b / 2, -h / 2); ctx.restore();
  ctx.restore();
}
VIDEOS.fotograf = {
  titel: '📸 Der Fotograf',
  szenen: [
    { dauer: 4.5, text: 'Der Fotograf ist ein Schaf 🐑 mit einer Kamera! 📸',
      malen(s) {
        vWiese();
        vSchaf(420, 270, '#ffffff', 2.2);
        vKamera(500, 260 + Math.sin(zeit * 3) * 3, 1.3);
        if (s > 1.5) vBlase(380, 190, 'Bitte lächeln! 😁');
      } },
    { dauer: 5, text: 'Drück Q – KLICK! Er macht ein echtes Foto von allem, was er gerade sieht.',
      toene: [[1.8, () => sound.foto()]],
      malen(s) {
        vWiese();
        vSchaf(200, 280, '#ffffff', 1.6); vKamera(255, 270, 1);
        vSchaf(600, 270, VFARBEN.lotte, 1.4, -1); vSchaf(680, 290, VFARBEN.bolle, 1.4, -1);
        if (s > 1.8) {
          const k = vPhase(s, 1.8, 2.1);
          if (k < 1) { ctx.fillStyle = `rgba(255,255,255,${1 - k})`; ctx.fillRect(0, 0, VB, VH); }
          vPolaroid(420, 120, 130, 80, -0.08, (x, y) => { ctx.fillStyle = '#6abf4b'; ctx.fillRect(x, y, 130, 80); vSchaf(x + 50, y + 55, VFARBEN.lotte, 0.6, -1); vSchaf(x + 85, y + 60, VFARBEN.bolle, 0.6, -1); });
          text('KLICK! 📸', 420, 50, 24, '#ffd166');
        }
      } },
    { dauer: 5.5, text: 'Frisst auf dem Foto gerade ein Wolf? Dann ist er ERWISCHT! Beim Herden-Treffen drückst du „📸 Foto zeigen“.',
      toene: [[1.0, () => sound.foto()], [2.2, () => sound.klack()]],
      malen(s) {
        vTreffen();
        for (let i = 0; i < 5; i++) vKarte(i, { extra: i === 4 ? ' 📸' : '', rot: i === 1 && s > 3 });
        const k = { x: 40, y: 300, w: 200, h: 44 };
        ctx.fillStyle = s > 2.2 && s < 2.6 ? '#fff' : '#e9e4c8'; rundesRechteck(k.x, k.y, k.w, k.h, 12); ctx.fill();
        text('📸 Foto zeigen!', k.x + k.w / 2, k.y + k.h / 2, 18, '#1b1f3a', 'center', false);
        const m = vMausWeg(s, [[0, 420, 200], [1.6, 140, 320], [9, 140, 320]]); vMaus(m.x, m.y, s > 2.2 && s < 2.6);
        if (s > 2.6) vPolaroid(560, 230, 180, 100, -0.05, (x, y) => {
          ctx.fillStyle = '#5a9a40'; ctx.fillRect(x, y, 180, 100);
          vSchaf(x + 70, y + 70, VFARBEN.bolle, 0.8); vSchaf(x + 125, y + 75, '#ddd', 0.6, -1);
          text('HAPS!', x + 95, y + 25, 20, '#ff4d4d');
        });
        if (s > 3) text('🐺 ERWISCHT: Bolle!', 560, 345, 18, '#ff6b6b');
      } },
    { dauer: 5, text: 'Aber Achtung: Ein verkleideter Wolf 🎭 sieht auf dem Foto aus wie ein anderes Schaf … und Unsichtbare 👻 sind gar nicht drauf!',
      malen(s) {
        vWiese();
        vPolaroid(420, 170, 260, 150, 0.04, (x, y) => {
          ctx.fillStyle = '#6abf4b'; ctx.fillRect(x, y, 260, 150);
          vSchaf(x + 110, y + 105, VFARBEN.wolke, 1.0); text('🎭', x + 110, y + 45, 26, '#fff', 'center', false);
          vSchaf(x + 190, y + 112, '#ddd', 0.8, -1);
        });
        if (s > 1.5) text('Wolke?! Aber Wolke war doch bei mir … 🤔', 420, 340, 18, '#fff');
      } },
  ],
};

// ----- 🎬 Trailer: DER FOTOGRAF (Paparazzi-Krimi) -----
const KLICK = () => sound.foto();
VIDEOS.fotografTrailer = {
  titel: '📸 Der Fotograf – Trailer', trailer: true,
  musik: [
    [0.1, () => DROHN(6)], ...melodie(0.4, [330, 0, 311, 0, 294, 0, 277, 0], 0.4, 'triangle', 0.05),
    [3.6, KLICK], [4.1, KLICK], [4.5, KLICK],
    BUMMS(6.6), [7.0, () => DROHN(4)], ...[8.0, 8.6, 9.2, 9.7, 10.1].map(z => [z, HERZ]),
    [10.6, KLICK], [10.7, () => BUMM()],
    [12.6, () => sound.klack()], [13.6, KLICK], [14.0, () => fressTon.knurren()],
    [16.0, () => sound.trommel()], [17.4, () => BUMM()],
    [19.0, TRAILER_FINALE(117)], [19.2, KLICK], [19.4, KLICK],
  ],
  szenen: [
    trSchwarz('Ein Bild sagt mehr als tausend Mähs ...'),
    { dauer: 3.4, untertitel: 'Er sieht alles.', malen(s) {   // Blitzlichter in der Nacht
      nachtWiese(0.2);
      trSchaf(W / 2, 450, '#ffffff', 2.0); vKamera(W / 2 + 70, 430, 1.4);
      for (const z of [0.4, 0.9, 1.3]) { const k = (s - z) / 0.25; if (k > 0 && k < 1) { ctx.fillStyle = `rgba(255,255,255,${0.9 * (1 - k)})`; ctx.fillRect(0, 0, W, H); } }
    } },
    { dauer: 4.0, untertitel: 'Auch das, was er NICHT sehen sollte.', malen(s) {   // Schatten pirscht sich an
      nachtWiese(0.4);
      trSchaf(700, 460, '#ff9ecf', 1.6, -1);
      trSchaf(200 + Math.min(1, s / 3) * 400, 470, '#20202a', 1.7, 1, s < 3);
      if (s > 2.6) { ctx.save(); ctx.shadowColor = '#ff2a2a'; ctx.shadowBlur = 20; ctx.fillStyle = '#ff2a2a'; ellipse(640, 440, 6, 4); ctx.fill(); ctx.restore(); }
      if (s > 3.6) { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); }
    } },
    { dauer: 3.0, harterSchnitt: true, untertitel: 'KLICK.', malen(s) {   // Das Foto fällt
      trRaum('#140c08', '#000');
      const y = -200 + Math.min(1, s / 0.8) * 520;
      vPolaroid(W / 2, y, 360, 220, -0.08 + Math.min(1, s / 0.8) * 0.05, (x, yy) => {
        ctx.fillStyle = '#1a2a1a'; ctx.fillRect(x, yy, 360, 220);
        trSchaf(x + 150, yy + 160, '#9be89b', 1.6); trSchaf(x + 260, yy + 170, '#ff9ecf', 1.2, -1);
        text('HAPS!', x + 200, yy + 50, 40, '#ff4d4d');
      });
    } },
    { dauer: 3.2, untertitel: 'Beim Herden-Treffen ... kommt alles ans Licht.', malen(s) {
      trRaum('#2a1c40', '#140c24');
      for (let i = 0; i < 5; i++) trSchaf(160 + i * 160, 470, ['#ffe066', '#8fd3ff', '#9be89b', '#c9a0ff', '#ffffff'][i], 1.3);
      vPolaroid(W / 2, 250, 260, 150, 0.03, (x, yy) => { ctx.fillStyle = '#1a2a1a'; ctx.fillRect(x, yy, 260, 150); trSchaf(x + 120, yy + 110, '#9be89b', 1.1); text('HAPS!', x + 140, yy + 35, 28, '#ff4d4d'); });
      if (s > 1.2) for (let i = 0; i < 4; i++) text('😱', 160 + (i < 2 ? i : i + 1) * 160, 400, 30, '#fff', 'center', false);
    } },
    { dauer: 2.8, harterSchnitt: true, untertitel: 'ERWISCHT.', malen(s) {
      trRaum('#2a0404', '#000');
      trSchaf(W / 2, 430, '#9be89b', 2.6);
      ctx.strokeStyle = '#ff2a2a'; ctx.lineWidth = 8; ellipse(W / 2, 420, 140, 95); ctx.stroke();
      text('🐺 WOLF!', W / 2, 180, 70 * (1 + Math.max(0, 0.3 - s) * 2), '#ff4d4d');
    } },
    trLogo('📸 DER FOTOGRAF', '#e9e4c8', 'Neue Schaf-Rolle'),
  ],
};


// ===== 🩺 Tierarzt, 🍀 Glücksschaf, 🚨 Alarm-Schaf (Ideen von Tobias) =====
function vKreuz(x, y, gr = 1) { ctx.fillStyle = '#ff4d6d'; ctx.fillRect(x - 6 * gr, y - 18 * gr, 12 * gr, 36 * gr); ctx.fillRect(x - 18 * gr, y - 6 * gr, 36 * gr, 12 * gr); }
function vKlee(x, y, gr = 1) {
  ctx.fillStyle = '#3fbf5f';
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + zeit * 0.5; ellipse(x + Math.cos(a) * 12 * gr, y + Math.sin(a) * 12 * gr, 11 * gr, 11 * gr); ctx.fill(); }
  ctx.fillStyle = '#2a8a40'; ctx.fillRect(x - 2 * gr, y, 4 * gr, 26 * gr);
}
function vAlarmGlocke(x, y, gr = 1, schrillt = false) {
  const w = schrillt ? Math.sin(zeit * 40) * 0.3 : 0;
  ctx.save(); ctx.translate(x, y); ctx.rotate(w); ctx.scale(gr, gr);
  ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.moveTo(-18, 10); ctx.quadraticCurveTo(-16, -22, 0, -22); ctx.quadraticCurveTo(16, -22, 18, 10); ctx.fill();
  ctx.fillStyle = '#c99a2e'; ctx.fillRect(-20, 8, 40, 5); ellipse(0, 16, 5, 5); ctx.fill();
  ctx.restore();
  if (schrillt) { ctx.strokeStyle = 'rgba(255,60,60,0.8)'; ctx.lineWidth = 3; for (let i = 1; i <= 3; i++) { ctx.beginPath(); ctx.arc(x, y, 20 * gr + i * 12 + (zeit * 40) % 12, -0.8, 0.8); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, 20 * gr + i * 12 + (zeit * 40) % 12, Math.PI - 0.8, Math.PI + 0.8); ctx.stroke(); } }
}
VIDEOS.tierarzt = {
  titel: '🩺 Der Tierarzt',
  szenen: [
    { dauer: 4.5, text: 'Der Tierarzt ist ein Schaf 🐑 – und kann Tiere RETTEN! 🩺',
      malen(s) { vWiese(); vSchaf(420, 270, '#ffffff', 2.2); vKreuz(470, 180, 1.2); if (s > 1.5) vBlase(380, 170, 'Keine Sorge, ich helfe! 💪'); } },
    { dauer: 5.5, text: 'Liegt irgendwo Wolle von einem gefressenen Tier? Geh hin und drück Q – es lebt WIEDER! 💖',
      toene: [[2.4, () => sound.geschafft()]],
      malen(s) {
        vWiese();
        const lebt = s > 2.4;
        if (!lebt) vWolleHaufen(560, 290, VFARBEN.lotte, 1.4); else vSchaf(560, 280, VFARBEN.lotte, 1.5, -1);
        if (lebt && s < 4) text('💖', 560, 200 - (s - 2.4) * 20, 36, '#fff', 'center', false);
        vSchaf(vMisch(200, 470, vPhase(s, 0.2, 1.8)), 280, '#ffffff', 1.5, 1, s > 0.2 && s < 1.8);
        if (s > 1.9 && s < 2.4) text('[Q]', 560, 220, 26, '#ffd166');
      } },
    { dauer: 5, text: 'Und das gerettete Tier weiß, WER es gefressen hat! Aber Achtung: Nur 1-mal pro Spiel.',
      malen(s) { vWiese(); vSchaf(300, 280, VFARBEN.lotte, 1.6); vSchaf(620, 280, VFARBEN.bolle, 1.6, -1); if (s > 1) vBlase(300, 210, 'BOLLE hat mich gefressen! 😤🐺'); if (s > 2.2) { ctx.strokeStyle = '#ff4d4d'; ctx.lineWidth = 5; ellipse(620, 270, 70, 55); ctx.stroke(); } } },
  ],
};
VIDEOS.gluecksschaf = {
  titel: '🍀 Das Glücksschaf',
  szenen: [
    { dauer: 4.5, text: 'Das Glücksschaf ist ein Schaf 🐑 mit ganz viel GLÜCK! 🍀',
      malen(s) { vWiese(); vSchaf(420, 270, '#ffffff', 2.2); vKlee(480, 170, 1.3); } },
    { dauer: 5.5, text: 'Will ein Wolf es fressen, beißt er beim ersten Mal DANEBEN! Das Glücksschaf springt weg.',
      toene: [[2.0, () => sound.boing()]],
      malen(s) {
        vWiese();
        const sprung = vPhase(s, 2.0, 2.6);
        vSchaf(vMisch(460, 680, sprung), 280 - Math.sin(sprung * Math.PI) * 70, '#ffffff', 1.5);
        vSchaf(vMisch(150, 400, vPhase(s, 0, 1.9)), 285, VFARBEN.bolle, 1.5, 1, s < 1.9);
        if (s > 1.9 && s < 2.6) text('HAPS ... ?!', 420, 180, 28, '#ff6b6b');
        if (s > 2.6) { text('DANEBEN! 🍀', 560, 120, 34, '#4ade80'); }
      } },
    { dauer: 5, text: 'Jetzt weiß das Glücksschaf, wer der Wolf ist! Aber das Glück gibt es nur 1-mal …',
      malen(s) { vWiese(); vSchaf(620, 280, '#ffffff', 1.6, -1); vSchaf(300, 285, VFARBEN.bolle, 1.6); if (s > 0.8) { text('🐺❗', 300, 190, 30, '#fff', 'center', false); vBlase(620, 210, 'Bolle ist der WOLF! 🍀'); } } },
  ],
};
VIDEOS.alarm = {
  titel: '🚨 Das Alarm-Schaf',
  szenen: [
    { dauer: 5, text: 'Das Alarm-Schaf versteckt mit Q eine Alarm-Glocke 🔔 – zum Beispiel bei der Scheune.',
      toene: [[1.8, () => sound.klack()]],
      malen(s) { vWiese(); ctx.fillStyle = '#a33'; ctx.fillRect(560, 140, 160, 110); ctx.fillStyle = '#7a2222'; ctx.beginPath(); ctx.moveTo(550, 140); ctx.lineTo(640, 90); ctx.lineTo(730, 140); ctx.fill();
        vSchaf(vMisch(200, 460, vPhase(s, 0, 1.6)), 290, '#ffffff', 1.5, 1, s < 1.6);
        if (s > 1.8) { vAlarmGlocke(520, 300, 0.8); text('versteckt! 🤫', 520, 340, 16, '#fff'); } } },
    { dauer: 5.5, text: 'Frisst ein Wolf in der Nähe … RIIING! Die Glocke schrillt – und ALLE sehen, wo es war!',
      toene: [[1.6, () => sound.haps()], [1.9, () => sound.alarm()]],
      malen(s) { vWiese(); vAlarmGlocke(300, 290, 0.9, s > 1.9);
        vSchaf(560, 285, VFARBEN.bolle, 1.5, -1); if (s < 1.6) vSchaf(620, 285, VFARBEN.lotte, 1.3, -1);
        if (s > 1.6 && s < 2.4) text('HAPS!', 600, 210, 30, '#ff4d4d');
        if (s > 1.9) { const b = 0.5 + Math.sin(zeit * 10) * 0.5; ctx.strokeStyle = `rgba(255,40,40,${b})`; ctx.lineWidth = 6; ellipse(590, 280, 90, 70); ctx.stroke(); text('🚨 ALARM!', 420, 80, 40, '#ff4d4d'); } } },
    { dauer: 5, text: 'Alle Schafe rennen hin und finden die Wolle sofort! Danach kannst du die Glocke neu verstecken.',
      malen(s) { vWiese(); vWolleHaufen(600, 290, VFARBEN.lotte, 1.2); text('🚨', 600, 220, 34, '#fff', 'center', false);
        [VFARBEN.wolke, VFARBEN.kruemel, VFARBEN.socke, '#ffffff'].forEach((f, i) => vSchaf(vMisch(80 + i * 60, 460 + (i % 2) * 60, vPhase(s, 0.2, 3)), 250 + i * 25, f, 1.1, 1, s < 3)); } },
  ],
};

// ----- 🎬 Trailer -----
VIDEOS.tierarztTrailer = {
  titel: '🩺 Der Tierarzt – Trailer', trailer: true,
  musik: [
    [0.1, () => DROHN(6)], ...melodie(0.4, [262, 0, 247, 0, 220, 0, 196, 0], 0.4, 'triangle', 0.05),
    ...[3.6, 4.6, 5.6].map(z => [z, () => ton(880, 0, 0.12, 'sine', 0.07)]),   // Piep ... Piep ...
    [6.6, () => ton(880, 0, 1.6, 'sine', 0.07)],   // Piiiiiep
    [8.4, () => BUMM()], [8.6, () => sound.geschafft()],
    ...melodie(9.0, [523, 659, 784, 1046, 0, 784, 1046], 0.2, 'sine', 0.06),
    [12.4, () => fressTon.knurren()], [14.6, () => BUMM()],
    [16.2, TRAILER_FINALE(131)],
  ],
  szenen: [
    trSchwarz('Manche Geschichten enden mit HAPS ...'),
    { dauer: 4.4, untertitel: '... aber nicht heute.', malen(s) {   // Herzlinie
      trRaum('#050a10', '#0a1420');
      vWolleHaufen(W / 2, 430, '#ff9ecf', 2.4);
      ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 3; ctx.beginPath();
      for (let x = 0; x < W; x += 4) { const t = x / 160 - s * 2, p = t % 1, y = 220 + (s < 3.2 && p > 0.45 && p < 0.55 ? -Math.sin((p - 0.45) * 31) * 60 : 0); if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
      ctx.stroke();
    } },
    { dauer: 3.4, untertitel: 'Hier kommt ... der TIERARZT.', malen(s) {
      nachtWiese(0.3);
      vWolleHaufen(600, 460, '#ff9ecf', 1.6);
      trSchaf(200 + Math.min(1, s / 1.8) * 280, 450, '#ffffff', 1.9, 1, s < 1.8);
      vKreuz(200 + Math.min(1, s / 1.8) * 280, 330, 1.2);
    } },
    { dauer: 3.6, harterSchnitt: true, untertitel: 'Steh auf!', malen(s) {   // Wiederbelebung
      trRaum('#1a1030', '#2a1a40');
      const k = Math.min(1, s / 1.2);
      const g = ctx.createRadialGradient(W / 2, 400, 10, W / 2, 400, 300); g.addColorStop(0, `rgba(255,200,220,${0.6 * k})`); g.addColorStop(1, 'rgba(255,200,220,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      if (s < 1.2) vWolleHaufen(W / 2, 440, '#ff9ecf', 2.2); else trSchaf(W / 2, 430 - Math.sin(Math.min(1, (s - 1.2) / 0.5) * Math.PI) * 60, '#ff9ecf', 2.4);
      if (s > 1.4) text('💖', W / 2, 260, 60, '#fff', 'center', false);
    } },
    { dauer: 3.0, untertitel: '„Ich weiß, wer es war.“', malen(s) {
      trRaum('#140606', '#000');
      trSchaf(300, 450, '#ff9ecf', 2.0);
      trSchaf(680, 450, '#9be89b', 2.0, -1);
      if (s > 0.8) { ctx.strokeStyle = '#ff2a2a'; ctx.lineWidth = 6; ellipse(680, 440, 90, 70); ctx.stroke(); text('🐺', 680, 330, 50, '#fff', 'center', false); }
    } },
    trLogo('🩺 DER TIERARZT', '#ff8fa3', 'Neue Schaf-Rolle'),
  ],
};
VIDEOS.gluecksschafTrailer = {
  titel: '🍀 Das Glücksschaf – Trailer', trailer: true,
  musik: [
    [0.1, () => DROHN(5)], ...[3.4, 4.0, 4.5, 4.9, 5.2].map(z => [z, HERZ]),
    [5.6, () => fressTon.knurren()], [6.4, () => BUMM()],
    [6.9, () => sound.boing()], ...melodie(7.2, [784, 988, 1175, 1568], 0.12, 'square', 0.05),
    ...melodie(9.0, [392, 494, 587, 494, 392, 0, 523, 0], 0.22, 'triangle', 0.06),
    [12.2, () => sound.trommel()], [13.6, () => BUMM()],
    [15.6, TRAILER_FINALE(147)],
  ],
  szenen: [
    trSchwarz('Jeder hat mal Pech ...'),
    { dauer: 3.4, untertitel: 'Ein dunkler Wald. Ein einsames Schaf.', malen(s) {
      nachtWiese(0.5);
      trSchaf(560, 460, '#ffffff', 1.8, -1);
      trSchaf(150 + Math.min(1, s / 3) * 300, 470, '#20202a', 1.8, 1, true);
      ctx.save(); ctx.shadowColor = '#ff2a2a'; ctx.shadowBlur = 15; ctx.fillStyle = '#ff2a2a'; ellipse(150 + Math.min(1, s / 3) * 300 + 40, 440, 5, 4); ctx.fill(); ctx.restore();
    } },
    { dauer: 2.8, harterSchnitt: true, untertitel: 'HAPS ...', malen(s) {
      trRaum('#1a0404', '#000');
      zeichneMaul(W / 2, 330, 420, 320, Math.min(1, s / 0.5));
      if (s > 0.6) { text('... DANEBEN?!', W / 2, 140, 54, '#4ade80'); vKlee(W / 2, 470, 2); }
    } },
    { dauer: 3.4, untertitel: '... aber DIESES Schaf hat GLÜCK.', malen(s) {   // Kleeblätter regnen
      trRaum('#0a2a14', '#04140a');
      for (let i = 0; i < 14; i++) vKlee((i * 137) % W, ((s * 160 + i * 90) % (H + 100)) - 50, 0.7);
      trSchaf(W / 2, 430 - Math.abs(Math.sin(s * 4)) * 40, '#ffffff', 2.2);
    } },
    { dauer: 3.0, untertitel: 'Und jetzt weiß es, wer du bist.', malen(s) {
      trRaum('#140606', '#000');
      trSchaf(W / 2, 440, '#20202a', 2.4);
      if (s > 0.5) { text('🐺❗', W / 2, 270, 70 * (1 + Math.max(0, 0.8 - s)), '#fff', 'center', false); }
    } },
    trLogo('🍀 DAS GLÜCKSSCHAF', '#4ade80', 'Neue Schaf-Rolle'),
  ],
};
VIDEOS.alarmTrailer = {
  titel: '🚨 Das Alarm-Schaf – Trailer', trailer: true,
  musik: [
    [0.1, () => DROHN(6)], ...Array.from({ length: 12 }, (_, i) => [3.4 + i * 0.3, TICK]),
    [7.2, () => fressTon.knurren()], [7.8, () => sound.haps()],
    [8.0, () => sound.alarm()], [9.2, () => sound.alarm()], [8.0, () => BUMM()],
    [11.0, () => sound.trippel()], [12.4, () => sound.trippel()],
    [14.0, () => BUMM()], [15.6, TRAILER_FINALE(110)], [15.8, () => sound.alarm()],
  ],
  szenen: [
    trSchwarz('Die Wölfe dachten, keiner passt auf ...'),
    { dauer: 3.8, untertitel: 'Falsch gedacht.', malen(s) {   // Glocke wird versteckt, Uhr tickt
      nachtWiese(0.3);
      ctx.fillStyle = '#2a5a2a'; for (let i = 0; i < 5; i++) { ellipse(380 + i * 50, 470, 40, 30); ctx.fill(); }
      vAlarmGlocke(480, 460, 0.8);
      trSchaf(260, 460, '#ffffff', 1.7);
      if (s > 1) text('🤫', 300, 360, 40, '#fff', 'center', false);
    } },
    { dauer: 3.2, untertitel: 'Ein Wolf schleicht sich an ...', malen(s) {
      nachtWiese(0.5);
      vAlarmGlocke(300, 470, 0.7);
      trSchaf(700, 460, '#8fd3ff', 1.6, -1);
      trSchaf(900 - Math.min(1, s / 2.4) * 140, 470, '#20202a', 1.7, -1, s < 2.4);
    } },
    { dauer: 3.4, harterSchnitt: true, untertitel: 'RIIIIIIING!', malen(s) {   // ALARM!
      const b = 0.5 + Math.sin(zeit * 14) * 0.5;
      trRaum(`rgb(${120 + b * 100},10,10)`, '#000');
      vAlarmGlocke(W / 2, 330, 3, true);
      text('🚨 ALARM! 🚨', W / 2, 140, 64 * (1 + b * 0.08), '#fff');
    } },
    { dauer: 3.0, untertitel: 'Und ALLE wissen, wo du bist.', malen(s) {
      nachtWiese(0.2);
      trSchaf(W / 2, 450, '#20202a', 2.0);
      const b = 0.5 + Math.sin(zeit * 10) * 0.5; ctx.strokeStyle = `rgba(255,40,40,${b})`; ctx.lineWidth = 6; ellipse(W / 2, 440, 120, 90); ctx.stroke();
      ['#ff9ecf', '#ffe066', '#9be89b', '#c9a0ff'].forEach((f, i) => trSchaf(i < 2 ? 80 + i * 90 + s * 80 : 880 - (i - 2) * 90 - s * 80, 470, f, 1.3, i < 2 ? 1 : -1, true));
    } },
    trLogo('🚨 DAS ALARM-SCHAF', '#ff5a5a', 'Neue Schaf-Rolle'),
  ],
};


// ===== 🔍 Snitch (Idee von Tobias) =====
function vAufgabenZettel(x, y, fertig, gesamt = 4) {   // Zettel mit Häkchen
  ctx.fillStyle = '#fdf6e3'; ctx.fillRect(x, y, 150, 30 + gesamt * 26); ctx.strokeStyle = '#c9b58a'; ctx.lineWidth = 2; ctx.strokeRect(x, y, 150, 30 + gesamt * 26);
  text('📋 Aufgaben', x + 75, y + 18, 15, '#5a4a2a');
  for (let i = 0; i < gesamt; i++) {
    ctx.strokeStyle = '#5a4a2a'; ctx.strokeRect(x + 14, y + 34 + i * 26, 16, 16);
    if (i < fertig) text('✅', x + 22, y + 43 + i * 26, 16, '#fff', 'center', false);
    ctx.fillStyle = i < fertig ? '#aaa' : '#5a4a2a'; ctx.fillRect(x + 40, y + 40 + i * 26, 90, 4);
  }
}
VIDEOS.snitch = {
  titel: '🔍 Der Snitch',
  szenen: [
    { dauer: 5, text: 'Der Snitch ist ein Schaf. Er macht seine Aufgaben – eine nach der anderen.',
      toene: [[1.2, () => sound.geschafft()], [2.6, () => sound.geschafft()], [4.0, () => sound.geschafft()]],
      malen(s) { vWiese(); vAufgabenZettel(620, 120, Math.min(3, Math.floor(s / 1.4)));
        vSchaf(vMisch(160, 420, vPhase(s, 0, 1)), 300, '#ffffff', 1.5, 1, s < 1); text('🔍', vMisch(160, 420, vPhase(s, 0, 1)), 220, 30, '#fff', 'center', false); } },
    { dauer: 5.5, text: 'Achtung: Hat er nur noch 1 Aufgabe übrig, SEHEN die Wölfe, wer der Snitch ist! Jetzt jagen sie ihn!',
      toene: [[0.8, () => sound.alarm()]],
      malen(s) { vWiese(); vAufgabenZettel(40, 100, 3);
        vSchaf(vMisch(420, 700, vPhase(s, 1.5, 5)), 300, '#ffffff', 1.4, 1, s > 1.5); text('🔍', vMisch(420, 700, vPhase(s, 1.5, 5)), 225, 30, '#fff', 'center', false);
        vSchaf(vMisch(240, 600, vPhase(s, 1.5, 5)), 320, '#20202a', 1.5, 1, s > 1.5);
        if (s > 0.8) text('😈 DA ist der Snitch!', 330, 150, 22, '#ff6b6b'); } },
    { dauer: 6, text: 'Schafft er ALLE Aufgaben, sieht JEDER, wer die Wölfe sind – sie leuchten ROT! Ab zum Herden-Treffen! 🐺🔴',
      toene: [[0.8, () => sound.geschafft()], [1.0, () => sound.alarm()]],
      malen(s) { vWiese(); vAufgabenZettel(40, 100, s > 0.8 ? 4 : 3);
        const b = 0.5 + Math.sin(zeit * 8) * 0.5;
        if (s > 1) { ctx.strokeStyle = `rgba(255,60,60,${0.5 + b * 0.5})`; ctx.lineWidth = 5; ellipse(600, 330, 60, 18); ctx.stroke(); text('🐺', 600, 220, 30, '#fff', 'center', false); }
        vSchaf(600, 300, '#20202a', 1.5, -1);
        [VFARBEN.lotte, VFARBEN.bolle, VFARBEN.wolke].forEach((f, i) => vSchaf(vMisch(260 + i * 50, 430 + i * 30, vPhase(s, 1.2, 4)), 260 + i * 40, f, 1.1, 1, s > 1.2 && s < 4));
        if (s > 1) text('DER IST ES! 😠', 380, 200, 22, '#fff'); } },
  ],
};
VIDEOS.snitchTrailer = {
  titel: '🔍 Der Snitch – Trailer', trailer: true,
  musik: [
    [0.1, () => DROHN(6)], ...Array.from({ length: 10 }, (_, i) => [3.4 + i * 0.35, TICK]),
    [7.2, () => sound.alarm()], [7.3, () => BUMM()], [8.0, () => fressTon.knurren()],
    [10.6, () => sound.geschafft()], [10.8, () => BUMM()],
    [14.0, TRAILER_FINALE(123)],
  ],
  szenen: [
    trSchwarz('Die Wölfe haben ein Geheimnis ...'),
    { dauer: 3.8, untertitel: 'Ein Schaf will es verraten.', malen(s) {
      nachtWiese(0.3);
      trSchaf(260 + Math.min(1, s / 2) * 200, 460, '#ffffff', 1.8, 1, s < 2);
      text('🔍', 260 + Math.min(1, s / 2) * 200, 330, 40, '#fff', 'center', false);
      ctx.fillStyle = '#fdf6e3'; ctx.fillRect(650, 330, 110, 130); for (let i = 0; i < 4; i++) text(i < 1 + Math.floor(s) ? '✅' : '⬜', 680, 360 + i * 28, 18, '#fff', 'center', false);
    } },
    { dauer: 3.4, harterSchnitt: true, untertitel: 'Nur noch EINE Aufgabe ...', malen(s) {
      trRaum('#1a0808', '#000');
      trSchaf(W / 2, 450, '#ffffff', 2.2);
      const b = 0.5 + Math.sin(zeit * 10) * 0.5;
      ctx.strokeStyle = `rgba(255,224,102,${b})`; ctx.lineWidth = 5; ellipse(W / 2, 430, 130, 100); ctx.stroke();
      for (const x of [120, W - 120]) { trSchaf(x, 470, '#20202a', 1.7, x < W / 2 ? 1 : -1); text('👀', x, 360, 30, '#fff', 'center', false); }
    } },
    { dauer: 3.2, untertitel: '... und die Wölfe WISSEN es.', malen(s) {
      nachtWiese(0.5);
      trSchaf(620 + s * 60, 460, '#ffffff', 1.6, 1, true);
      trSchaf(260 + s * 110, 470, '#20202a', 1.8, 1, true);
      trSchaf(80 + s * 120, 480, '#20202a', 1.6, 1, true);
    } },
    { dauer: 3.4, harterSchnitt: true, untertitel: 'Geschafft. Jetzt sieht JEDER, wer ihr seid.', malen(s) {
      const b = 0.5 + Math.sin(zeit * 8) * 0.5;
      nachtWiese(0.2);
      for (const x of [W / 2 - 150, W / 2 + 150]) { ctx.strokeStyle = `rgba(255,50,50,${0.5 + b * 0.5})`; ctx.lineWidth = 6; ellipse(x, 470, 80, 22); ctx.stroke(); trSchaf(x, 450, '#20202a', 1.9); text('🐺', x, 330, 40, '#fff', 'center', false); }
    } },
    trLogo('🔍 DER SNITCH', '#ffe066', 'Neue Schaf-Rolle'),
  ],
};

// ===== 🕵️ Mordschaf (Idee von Tobias) =====
function vLupe(x, y, gr = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(gr, gr); ctx.rotate(0.6);
  ctx.fillStyle = '#7a4a22'; ctx.fillRect(-5, 22, 10, 34);
  ctx.strokeStyle = '#c9a24a'; ctx.lineWidth = 6; ellipse(0, 0, 22, 22); ctx.stroke();
  ctx.fillStyle = 'rgba(180,220,255,0.35)'; ellipse(0, 0, 19, 19); ctx.fill();
  ctx.restore();
}
function vDetektivHut(x, y, gr = 1) {
  ctx.fillStyle = '#6b5a3a'; ctx.beginPath(); ctx.ellipse(x, y, 30 * gr, 8 * gr, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x, y - 9 * gr, 18 * gr, 14 * gr, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#3a2f1e'; ctx.fillRect(x - 18 * gr, y - 6 * gr, 36 * gr, 4 * gr);
}
function vMiniKarte(x, y, b, h, tat, p, name, nah) {
  ctx.fillStyle = '#5a9a40'; ctx.fillRect(x, y, b, h);
  ctx.strokeStyle = '#c8a46a'; ctx.lineWidth = 3;
  for (const [ax, ay] of [[0.15, 0.2], [0.85, 0.2], [0.15, 0.8], [0.85, 0.8]]) { ctx.beginPath(); ctx.moveTo(x + b / 2, y + h / 2); ctx.lineTo(x + ax * b, y + ay * h); ctx.stroke(); }
  ctx.strokeStyle = '#ff4d4d'; ctx.lineWidth = 3; const tx = x + tat[0] * b, ty = y + tat[1] * h;
  ctx.beginPath(); ctx.moveTo(tx - 7, ty - 7); ctx.lineTo(tx + 7, ty + 7); ctx.moveTo(tx + 7, ty - 7); ctx.lineTo(tx - 7, ty + 7); ctx.stroke();
  if (p) { ctx.fillStyle = nah ? '#ff4d4d' : '#4ade80'; ellipse(x + p[0] * b, y + p[1] * h, 7, 7); ctx.fill(); text(name, x + p[0] * b, y + p[1] * h - 15, 12, '#fff', 'center', false); }
}
VIDEOS.mordschaf = {
  titel: '🕵️ Das Mordschaf',
  szenen: [
    { dauer: 4.5, text: 'Das Mordschaf ist ein Schaf-Detektiv 🕵️ – es findet heraus, WER gefressen hat!',
      malen(s) { vWiese(); vSchaf(420, 270, '#ffffff', 2.2); vDetektivHut(450, 200, 1.1); vLupe(520, 250 + Math.sin(zeit * 3) * 4, 1.2); } },
    { dauer: 5, text: 'Schritt 1: Geh zur Wolle von einem gefressenen Tier und drück Q. Du nimmst die SPUR auf 🔎',
      toene: [[2.2, () => sound.schnuppern()]],
      malen(s) { vWiese(); vWolleHaufen(560, 290, VFARBEN.lotte, 1.4);
        vSchaf(vMisch(180, 440, vPhase(s, 0.2, 1.8)), 280, '#ffffff', 1.5, 1, s > 0.2 && s < 1.8);
        if (s > 2.2) { vLupe(540, 240, 1); text('🔎 Spur: Lotte', 560, 170, 22, '#ffd166'); } } },
    { dauer: 5.5, text: 'Schritt 2: Geh zu einem Schaf und drück Q: VERHÖR! „Wo warst du, als Lotte gefressen wurde?“',
      toene: [[1.4, () => sound.klack()], [3.2, () => sound.pling()]],
      malen(s) { vWiese(); vSchaf(250, 290, '#ffffff', 1.5); vSchaf(420, 290, VFARBEN.wolke, 1.5, -1);
        if (s > 1.4) { vBlase(250, 220, 'Wo warst du?! 🕵️'); }
        if (s > 2) { ctx.fillStyle = 'rgba(20,16,36,0.92)'; rundesRechteck(520, 70, 300, 230, 12); ctx.fill();
          text('VERHÖR: Wolke', 670, 95, 18, '#ffd166');
          vMiniKarte(540, 115, 260, 130, [0.8, 0.75], s > 3.2 ? [0.2, 0.25] : null, 'Wolke', false);
          if (s > 3.2) text('✅ Weit weg – Alibi!', 670, 275, 16, '#4ade80'); } } },
    { dauer: 5.5, text: 'War das Schaf GENAU am Tatort? Dann ist es verdächtig – bestimmt der Wolf! 🐺',
      toene: [[2.4, () => sound.alarm()]],
      malen(s) { vWiese(); vSchaf(250, 290, '#ffffff', 1.5); vSchaf(420, 290, VFARBEN.bolle, 1.5, -1);
        ctx.fillStyle = 'rgba(20,16,36,0.92)'; rundesRechteck(520, 70, 300, 230, 12); ctx.fill();
        if (s > 2.4) { ctx.strokeStyle = '#ff4d4d'; ctx.lineWidth = 3; ctx.stroke(); }
        text('VERHÖR: Bolle', 670, 95, 18, '#ffd166');
        const k = vPhase(s, 0.8, 2.4);
        vMiniKarte(540, 115, 260, 130, [0.8, 0.75], s > 0.8 ? [0.5 + 0.3 * k, 0.5 + 0.25 * k] : null, 'Bolle', s > 2.4);
        if (s > 2.4) { text('😱 GENAU AM TATORT!', 670, 275, 16, '#ff6b6b'); ctx.strokeStyle = '#ff4d4d'; ctx.lineWidth = 5; ellipse(420, 280, 70, 55); ctx.stroke(); } } },
  ],
};
VIDEOS.mordschafTrailer = {
  titel: '🕵️ Das Mordschaf – Trailer', trailer: true,
  musik: [
    [0.1, () => DROHN(7)], ...melodie(0.4, [220, 0, 262, 0, 247, 0, 196, 0, 220, 0, 0, 0], 0.35, 'triangle', 0.05),
    [3.6, () => sound.schnuppern()], [5.0, () => sound.schnuppern()],
    [7.0, () => BUMM()], ...[7.6, 8.2, 8.8, 9.4].map(z => [z, TICK]),
    [10.4, () => sound.klack()], ...[11.0, 11.5, 11.9, 12.2, 12.5].map(z => [z, HERZ]),
    [13.2, () => BUMM()], [13.3, () => sound.alarm()],
    [15.6, TRAILER_FINALE(98)],
  ],
  szenen: [
    trSchwarz('Ein Schaf wurde gefressen. Keiner hat etwas gesehen ...'),
    { dauer: 3.6, untertitel: 'Aber jede Wolle erzählt eine Geschichte.', malen(s) {   // Lupe über Wolle im Lichtkegel
      nachtWiese(0.6);
      const g = ctx.createRadialGradient(W / 2, 450, 10, W / 2, 450, 220); g.addColorStop(0, 'rgba(255,240,180,0.35)'); g.addColorStop(1, 'rgba(255,240,180,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      vWolleHaufen(W / 2, 460, '#ff9ecf', 2.2);
      vLupe(W / 2 - 120 + Math.min(1, s / 2.5) * 160, 400, 2.2);
    } },
    { dauer: 3.4, untertitel: 'Hier kommt ... das MORDSCHAF.', malen(s) {
      trRaum('#1a1424', '#0a0810');
      trSchaf(W / 2, 450, '#ffffff', 2.4);
      vDetektivHut(W / 2 + 40, 345 - Math.max(0, 1 - s * 2) * 200, 1.8);
    } },
    { dauer: 3.2, harterSchnitt: true, untertitel: '„Wo warst du ... als es passiert ist?“', malen(s) {   // Verhörraum mit Lampe
      trRaum('#0c0a08', '#000');
      ctx.fillStyle = 'rgba(255,230,150,0.25)'; ctx.beginPath(); ctx.moveTo(W / 2 - 20, 60); ctx.lineTo(W / 2 + 20, 60); ctx.lineTo(W / 2 + 220, 520); ctx.lineTo(W / 2 - 220, 520); ctx.fill();
      ctx.fillStyle = '#ffe9a0'; ellipse(W / 2, 64, 26, 10); ctx.fill();
      trSchaf(W / 2, 470, '#9be89b', 2.2);
      if (s > 1.2) text('💧', W / 2 + 70, 360 + (s - 1.2) * 30, 30, '#fff', 'center', false);
    } },
    { dauer: 3.0, untertitel: 'GENAU AM TATORT.', malen(s) {
      trRaum('#2a0404', '#000');
      ctx.fillStyle = 'rgba(20,16,36,0.9)'; rundesRechteck(W / 2 - 220, 120, 440, 260, 14); ctx.fill();
      ctx.strokeStyle = '#ff4d4d'; ctx.lineWidth = 4; ctx.stroke();
      const k = Math.min(1, s / 1.2);
      vMiniKarte(W / 2 - 200, 140, 400, 220, [0.7, 0.6], [0.25 + 0.45 * k, 0.3 + 0.3 * k], '???', k >= 1);
      if (s > 1.3) text('🐺 ERWISCHT!', W / 2, 450, 56 * (1 + Math.max(0, 1.6 - s) * 0.6), '#ff4d4d');
    } },
    trLogo('🕵️ DAS MORDSCHAF', '#8a7bd8', 'Neue Schaf-Rolle'),
  ],
};


// ===== 🎭 SNS – Shift and Seek (Fan-Modus, Idee von Tobias) =====
VIDEOS.sns = {
  titel: '🎭 SNS – Shift & Seek',
  szenen: [
    { dauer: 5, text: 'SNS ist ein normales Spiel – aber alle Wölfe sind GESTALTWANDLER! 🎭',
      malen(s) { vWiese(); vSchaf(420, 280, '#4b4453', 1.9); ctx.fillStyle = '#ff2a2a'; ellipse(455, 262, 5, 4); ctx.fill(); if (s > 1.2) vBlase(420, 200, 'Ich kann aussehen wie JEDER! 😈'); } },
    { dauer: 5.5, text: 'Der Wolf drückt Q und verwandelt sich in ein Schaf – zum Beispiel in Lotte. PUFF! 💨',
      toene: [[1.4, () => sound.plopp()]],
      malen(s) { vWiese(); const k = s > 1.4;
        vSchaf(260, 280, VFARBEN.lotte, 1.5); text('Lotte', 260, 200, 18, '#fff');
        vSchaf(580, 280, k ? VFARBEN.lotte : '#4b4453', 1.5, -1); text(k ? 'Lotte' : 'Wolf', 580, 200, 18, '#fff');
        if (s > 1.4 && s < 2.4) { ctx.fillStyle = 'rgba(200,200,210,0.8)'; for (let i = 0; i < 8; i++) { ellipse(580 + Math.cos(i) * 50 * (s - 1.4 + 0.4), 270 + Math.sin(i * 2) * 30, 22, 18); ctx.fill(); } }
        if (s > 2.6) text('ZWEI Lottes?! 😱', 420, 110, 30, '#ffd166'); } },
    { dauer: 6, text: 'Jetzt darf er NUR Lotte fressen – genau das Schaf, das er spielt! Alle anderen sind sicher vor ihm.',
      toene: [[3.2, () => sound.haps()]],
      malen(s) { vWiese();
        vSchaf(200, 290, VFARBEN.wolke, 1.3); text('🛡️ sicher', 200, 220, 16, '#4ade80');
        if (s < 3.2) vSchaf(560, 290, VFARBEN.lotte, 1.4, -1); else { vWolleHaufen(560, 300, VFARBEN.lotte, 1.3); text('HAPS!', 560, 210, 30, '#ff4d4d'); }
        vSchaf(vMisch(360, 520, vPhase(s, 0.5, 3.1)), 290, VFARBEN.lotte, 1.4, 1, s > 0.5 && s < 3.1); } },
    { dauer: 6.5, text: 'Eine Verwandlung hält nur 20 Sekunden! Alle Schafe sind Mäh-genieure 🪛 (Gruben!), der Wolf nicht. Kein Melden, keine Sabotage, KEINE Glocke!',
      toene: [[1.5, () => sound.glocke()]],
      malen(s) { vWiese(); vWolleHaufen(300, 300, VFARBEN.socke, 1.2); text('📢 ❌', 300, 220, 34, '#fff', 'center', false); text('🛠️ ❌', 300, 120, 26, '#fff', 'center', false);
        ctx.fillStyle = '#7a4a22'; ctx.fillRect(600, 160, 8, 140); ctx.fillStyle = '#f1c40f'; ctx.beginPath(); ctx.arc(604, 160, 30, Math.PI, 0); ctx.fill(); ctx.fillRect(574, 158, 60, 12);
        if (s > 1.5) text('🔔 ❌', 604, 100, 34, '#fff', 'center', false); } },
  ],
};
VIDEOS.snsTrailer2 = {
  titel: '🎭 SNS – Trailer', trailer: true,
  musik: [
    [0.1, () => DROHN(8)], ...melodie(0.5, [196, 0, 0, 208, 0, 0, 196, 0, 185, 0, 0, 0], 0.3, 'triangle', 0.05),
    [4.2, () => sound.plopp()], [4.3, () => BUMM()],
    ...[5.4, 6.0, 6.6, 7.2].map(z => [z, TICK]),
    [7.9, () => sound.haps()], [8.0, () => BUMM()],
    [9.4, () => sound.plopp()], [9.9, () => sound.plopp()], [10.3, () => sound.plopp()], [10.6, () => sound.plopp()],
    [12.0, () => sound.glocke()], [12.7, () => BUMM()],
    ...[13.8, 14.3, 14.7, 15.0, 15.3, 15.5].map(z => [z, HERZ]),
    [16.0, () => sound.boing()], [16.6, () => fressTon.knurren()],
    [18.6, TRAILER_FINALE(100)], [18.8, () => sound.plopp()],
  ],
  szenen: [
    trSchwarz('Auf dem Hof gibt es ein Monster, das aussehen kann wie ... DU.'),
    { dauer: 3.6, harterSchnitt: true, untertitel: 'PUFF.', malen(s) {   // Der Wolf verwandelt sich in Lotte
      trRaum('#1a0a20', '#070a14');
      const k = s > 0.7;
      trSchaf(300, 450, '#ff9ecf', 1.9);
      trSchaf(660, 450, k ? '#ff9ecf' : '#4b4453', 1.9, -1);
      if (!k) { ctx.save(); ctx.shadowColor = '#ff2a2a'; ctx.shadowBlur = 15; ctx.fillStyle = '#ff2a2a'; ellipse(612, 432, 6, 5); ctx.fill(); ctx.restore(); }
      if (s > 0.7 && s < 1.6) { ctx.fillStyle = `rgba(220,220,230,${0.9 - (s - 0.7)})`; for (let i = 0; i < 10; i++) { ellipse(660 + Math.cos(i) * 80 * (s - 0.5), 430 + Math.sin(i * 2) * 50, 34, 30); ctx.fill(); } }
      if (s > 1.8) { text('Lotte', 300, 340, 24, '#fff'); text('Lotte', 660, 340, 24, '#fff'); }
    } },
    { dauer: 3.8, untertitel: 'Er will nur EINE ... die, die er spielt.', malen(s) {   // Er schleicht zur echten Lotte
      nachtWiese(0.4);
      const k = Math.min(1, s / 3.2);
      trSchaf(700, 460, '#ff9ecf', 1.7, -1);
      trSchaf(160 + k * 430, 470, '#ff9ecf', 1.7, 1, s < 3.2);
      text('🎯', 700, 350, 34, '#fff', 'center', false);
    } },
    { dauer: 1.6, harterSchnitt: true, untertitel: 'HAPS.', malen(s) {
      trRaum('#3a0404', '#000');
      zeichneMaul(W / 2, 330, 460, 340, Math.min(1, s / 0.3));
    } },
    { dauer: 2.6, untertitel: 'Und dann ist er jemand anderes.', malen(s) {   // Gestalt wechselt immer schneller
      trRaum('#141a2a', '#070a14');
      const farben = ['#8fd3ff', '#ffe066', '#9be89b', '#c9a0ff', '#ffffff'];
      trSchaf(W / 2, 450, farben[Math.floor(s * (1 + s * 2.5)) % farben.length], 2.6);
      ctx.save(); ctx.globalAlpha = 0.2; trSchaf(W / 2 + 6, 454, '#4b4453', 2.6); ctx.restore();
    } },
    { dauer: 2.6, harterSchnitt: true, untertitel: 'Keine Glocke. Keine Treffen. Keine Hilfe.', malen(s) {   // Glocke durchgestrichen
      trRaum('#0c0c14', '#000');
      ctx.fillStyle = '#5a3a1a'; ctx.fillRect(W / 2 - 5, 260, 10, 190);
      ctx.fillStyle = '#8a8a7a'; ctx.beginPath(); ctx.arc(W / 2, 260, 50, Math.PI, 0); ctx.fill(); ctx.fillRect(W / 2 - 55, 256, 110, 16);
      if (s > 0.6) { ctx.strokeStyle = '#ff2a2a'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(W / 2 - 110, 160); ctx.lineTo(W / 2 + 110, 380); ctx.stroke(); }
    } },
    { dauer: 3.4, untertitel: 'Nur die Gruben können dich retten.', malen(s) {   // Schaf springt in die Grube, Wolf kommt nicht rein
      nachtWiese(0.3);
      ctx.fillStyle = '#140c06'; ctx.beginPath(); ctx.ellipse(560, 490, 80, 26, 0, 0, 7); ctx.fill();
      const sprung = Math.min(1, s / 1.2);
      if (s < 1.4) trSchaf(320 + sprung * 240, 470 - Math.sin(sprung * Math.PI) * 90 + (s > 1.2 ? (s - 1.2) * 200 : 0), '#ffffff', 1.6);
      else text('👀', 560, 482, 26, '#fff', 'center', false);
      trSchaf(Math.min(400, 120 + s * 160), 470, '#ffe066', 1.8, 1, true);
      if (s > 2.2) text('🚫🕳️', 330, 360, 34, '#fff', 'center', false);
    } },
    trLogo('🎭 SNS: SHIFT & SEEK', '#c98bff', 'Wer bist DU wirklich?'),
  ],
};
VIDEOS.snsTrailer = VIDEOS.snsTrailer2;   // (Alte Teilen-Links gehen weiter)


// ===== 👥 Doppelwolf (Idee von Tobias) =====
VIDEOS.doppelwolf = {
  titel: '👥 Der Doppelwolf',
  szenen: [
    { dauer: 5, text: 'Der Doppelwolf ist ein Wolf 🐺, der sich VERDOPPELN kann! Drück Q – PUFF! 👥',
      toene: [[1.6, () => sound.plopp()]],
      malen(s) { vWiese(); vSchaf(380, 280, VFARBEN.bolle, 1.7);
        if (s > 1.6) { vSchaf(vMisch(380, 520, vPhase(s, 1.6, 2.4)), 285, VFARBEN.bolle, 1.7, 1, s < 2.4); text('👥', 450, 170, 40, '#fff', 'center', false); } } },
    { dauer: 6, text: 'Die Kopie läuft zu den anderen Schafen und tut so, als ob sie arbeitet. Der echte Wolf schleicht woanders hin …',
      malen(s) { vWiese();
        [VFARBEN.lotte, VFARBEN.wolke, VFARBEN.kruemel].forEach((f, i) => vSchaf(560 + i * 80, 250 + (i % 2) * 50, f, 1.1, -1));
        vSchaf(vMisch(300, 520, vPhase(s, 0, 2.5)), 290, VFARBEN.bolle, 1.2, 1, s < 2.5); text('Kopie', vMisch(300, 520, vPhase(s, 0, 2.5)), 230, 14, '#c9a0ff');
        vSchaf(vMisch(300, 100, vPhase(s, 0.5, 3)), 330, VFARBEN.bolle, 1.2, -1, s > 0.5 && s < 3); text('echt 😈', vMisch(300, 100, vPhase(s, 0.5, 3)), 270, 14, '#ff6b6b'); } },
    { dauer: 6, text: 'Beim Treffen sagen die Schafe: „Bolle war die ganze Zeit bei uns!“ 🛡️ – das ist sein ALIBI! Du kannst auch einen anderen Wolf kopieren.',
      malen(s) { vTreffen(); for (let i = 0; i < 5; i++) vKarte(i, {});
        if (s > 0.8) { ctx.fillStyle = 'rgba(20,16,36,0.92)'; rundesRechteck(120, 250, 600, 70, 12); ctx.fill(); text('„Bolle war die ganze Zeit bei mir an der Mühle! 🛡️“', 420, 285, 18, '#9be89b'); } } },
    { dauer: 5.5, text: 'Aber Vorsicht! Wer sieht, wie du dich verdoppelst – oder dich ZWEIMAL gleichzeitig sieht –, weiß sofort: WOLF! 😳',
      malen(s) { vWiese(); vSchaf(300, 290, VFARBEN.bolle, 1.4); vSchaf(560, 290, VFARBEN.bolle, 1.4, -1); vSchaf(430, 200, VFARBEN.socke, 1.1);
        if (s > 1.2) vBlase(430, 130, 'ZWEI Bolles?! 😳👥'); } },
  ],
};
VIDEOS.doppelwolfTrailer = {
  titel: '👥 Der Doppelwolf – Trailer', trailer: true,
  musik: [
    [0.1, () => DROHN(7)], ...melodie(0.4, [247, 0, 262, 0, 247, 0, 233, 0], 0.4, 'triangle', 0.05),
    [3.8, () => sound.plopp()], [3.9, () => BUMM()],
    ...melodie(4.6, [523, 0, 523, 0], 0.25, 'sine', 0.05),
    [7.6, () => sound.haps()], [7.7, () => BUMM()],
    ...melodie(9.0, [392, 440, 494, 440], 0.3, 'triangle', 0.05),
    [11.4, () => BUMM()], ...[12.0, 12.5, 12.9, 13.2].map(z => [z, HERZ]),
    [13.8, () => fressTon.knurren()],
    [15.8, TRAILER_FINALE(108)],
  ],
  szenen: [
    trSchwarz('Ein Wolf kann nicht an zwei Orten gleichzeitig sein ...'),
    { dauer: 3.4, harterSchnitt: true, untertitel: '... oder?', malen(s) {   // PUFF – zwei!
      trRaum('#1a0a20', '#070a14');
      const k = Math.min(1, Math.max(0, s - 0.3) / 0.8);
      trSchaf(W / 2 - k * 150, 450, '#9be89b', 2.2); trSchaf(W / 2 + k * 150, 450, '#9be89b', 2.2, -1);
      if (s > 0.3 && s < 1.1) { ctx.fillStyle = `rgba(200,180,255,${0.9 - (s - 0.3)})`; for (let i = 0; i < 10; i++) { ellipse(W / 2 + Math.cos(i) * 100 * (s - 0.1), 430 + Math.sin(i * 2) * 50, 34, 30); ctx.fill(); } }
    } },
    { dauer: 3.6, untertitel: 'Einer arbeitet brav mit den anderen ...', malen(s) {
      trRaum('#1a2a1a', '#0a140a');
      ['#ff9ecf', '#8fd3ff', '#ffe066'].forEach((f, i) => trSchaf(200 + i * 180, 460, f, 1.4));
      trSchaf(740, 460, '#9be89b', 1.5, -1);
      text('🛠️', 740, 340, 34 + Math.sin(zeit * 8) * 3, '#fff', 'center', false);
    } },
    { dauer: 2.6, harterSchnitt: true, untertitel: '... der andere geht auf die Jagd.', malen(s) {
      trRaum('#2a0404', '#000');
      trSchaf(200 + Math.min(1, s / 1.8) * 360, 470, '#9be89b', 2.0, 1, s < 1.8);
      trSchaf(700, 470, '#c9a0ff', 1.6, -1);
      if (s > 1.8) text('HAPS!', 640, 300, 60, '#ff4d4d');
    } },
    { dauer: 3.4, untertitel: '„Er war doch die ganze Zeit bei uns!“', malen(s) {   // Das Alibi
      trRaum('#2a1c40', '#140c24');
      ['#ff9ecf', '#8fd3ff', '#ffe066'].forEach((f, i) => trSchaf(180 + i * 160, 470, f, 1.3));
      trSchaf(720, 460, '#9be89b', 1.9, -1);
      if (s > 0.8) { ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 6; ellipse(720, 450, 100, 80); ctx.stroke(); text('🛡️ ALIBI', 720, 330, 34, '#4ade80'); }
      if (s > 2.2) text('😏', 760, 400, 34, '#fff', 'center', false);
    } },
    trLogo('👥 DER DOPPELWOLF', '#b48cff', 'Neue Wolf-Rolle'),
  ],
};

// ===== 🧶 Totenträger (Idee von Tobias) =====
function vWolleRuecken(x, y, farbe, gr = 1, laeuft = false) {   // Wolle auf dem Rücken, wackelt beim Laufen
  vWolleHaufen(x, y - 34 * gr + (laeuft ? Math.sin(zeit * 12) * 2 : 0), farbe, gr * 0.8);
}
VIDEOS.traeger = {
  titel: '🧶 Der Totenträger',
  szenen: [
    { dauer: 5, text: 'Der Totenträger ist ein Wolf 🐺. Nach dem HAPS bleibt Wolle liegen – und wer die findet, ruft ein Treffen ein!',
      toene: [[1.0, () => sound.haps()]],
      malen(s) { vWiese(); vSchaf(330, 290, VFARBEN.bolle, 1.6); text('🐺', 330, 200, 30, '#fff', 'center', false);
        if (s < 1) vSchaf(500, 290, VFARBEN.lotte, 1.4, -1); else vWolleHaufen(500, 300, VFARBEN.lotte, 1.4); } },
    { dauer: 5.5, text: 'Also drück Q bei der Wolle: Du TRÄGST sie weg! 🧶 Mit Wolle auf dem Rücken bist du etwas langsamer.',
      toene: [[1.2, () => sound.plopp()]],
      malen(s) { vWiese(); const x = vMisch(420, 760, vPhase(s, 1.6, 5.2));
        if (s < 1.2) vWolleHaufen(500, 300, VFARBEN.lotte, 1.4);
        vSchaf(s < 1.2 ? vMisch(330, 420, vPhase(s, 0, 1)) : x, 290, VFARBEN.bolle, 1.6, 1, s < 1 || s > 1.6);
        if (s >= 1.2) vWolleRuecken(x, 290, VFARBEN.lotte, 1.3, s > 1.6); } },
    { dauer: 5.5, text: 'Q nochmal = ablegen. Versteck sie in einer einsamen Ecke, wo so schnell keiner hinkommt! 😈',
      toene: [[2.4, () => sound.plopp()]],
      malen(s) { vWiese(); const x = vMisch(240, 640, vPhase(s, 0, 2));
        if (s < 2.4) vWolleRuecken(x, 290, VFARBEN.lotte, 1.3, s < 2); else vWolleHaufen(700, 310, VFARBEN.lotte, 1.3);
        vSchaf(s < 2.4 ? x : vMisch(640, 400, vPhase(s, 2.6, 4.5)), 290, VFARBEN.bolle, 1.6, s < 2.4 ? 1 : -1, s < 2 || (s > 2.6 && s < 4.5));
        if (s > 2.6) text('😈', vMisch(640, 400, vPhase(s, 2.6, 4.5)), 190, 36, '#fff', 'center', false); } },
    { dauer: 5.5, text: 'Aber VORSICHT: Wer dich mit der Wolle sieht, verpetzt dich beim Herden-Treffen! 😱',
      malen(s) { vWiese(); vSchaf(vMisch(200, 420, vPhase(s, 0, 3)), 300, VFARBEN.bolle, 1.5, 1, s < 3); vWolleRuecken(vMisch(200, 420, vPhase(s, 0, 3)), 300, VFARBEN.lotte, 1.2, s < 3);
        vSchaf(640, 280, VFARBEN.wolke, 1.4, -1);
        if (s > 1.2) vBlase(640, 200, 'Was trägst DU denn da?! 😱🧶'); } },
  ],
};
VIDEOS.traegerTrailer = {
  titel: '🧶 Der Totenträger – Trailer', trailer: true,
  musik: [
    [0.1, () => DROHN(7)], ...melodie(0.5, [196, 0, 208, 0, 196, 0, 185, 0], 0.4, 'triangle', 0.05),
    [3.6, () => sound.haps()], [3.7, () => BUMM()],
    ...[4.6, 5.4, 6.2, 7.0, 7.8].map(z => [z, () => ton(90, 0, 0.18, 'sine', 0.18, 60)]),   // schwere Schritte
    [9.6, () => sound.plopp()], [9.7, () => BUMM()],
    [11.8, () => sound.glocke()], [12.6, () => BUMM()],
    [14.4, TRAILER_FINALE(98)],
  ],
  szenen: [
    trSchwarz('Keine Wolle ... kein Treffen.'),
    { dauer: 1.6, harterSchnitt: true, untertitel: 'HAPS.', malen(s) {
      trRaum('#2a0404', '#000');
      trSchaf(W / 2 - 80, 470, '#20202a', 2.2); vWolleHaufen(W / 2 + 120, 480, '#ffe066', 2.2);
    } },
    { dauer: 4.4, untertitel: 'Er räumt auf.', malen(s) {
      nachtWiese(0.3);
      const x = 160 + s * 140;
      trSchaf(x, 470, '#20202a', 2.0, 1, true); vWolleHaufen(x - 6, 395 + Math.sin(zeit * 12) * 3, '#ffe066', 1.7);
    } },
    { dauer: 2.4, harterSchnitt: true, untertitel: 'Weit weg vom Tatort.', malen(s) {
      nachtWiese(0.5);
      vWolleHaufen(W / 2 + 160, 480, '#ffe066', 1.8);
      trSchaf(W / 2 - 60 - s * 120, 470, '#20202a', 2.0, -1, true);
    } },
    { dauer: 3.2, untertitel: 'Es sei denn ... jemand hat zugesehen.', malen(s) {
      trRaum('#101828', '#05070d');
      trSchaf(W / 2, 470, '#ffffff', 2.4, -1);
      const b = 0.5 + Math.sin(zeit * 9) * 0.5;
      text('👀', W / 2 - 40, 330, 50 + b * 4, '#fff', 'center', false);
    } },
    trLogo('🧶 DER TOTENTRÄGER', '#c9b8a0', 'Neue Wolf-Rolle'),
  ],
};

// ===== 🎬 ROLLEN-TRAILER IM GLEICHEN STIL (Idee von Tobias – aufgebaut wie die Rollen-Trailer bei Among Us) =====
// Jede Rolle läuft gleich ab:
//   1) eine kleine Geschichte (die erste eigene Szene)
//   2) großes schräges NAMENS-BANNER mit der Figur
//   3) der „Deine Rolle ist …“-Bildschirm – wie im echten Spiel
//   4) der Rest der Geschichte
//   5) ein Stück „echtes Spiel“ von oben, mit Fähigkeits-Knopf
//   6) End-Karte: NEUE ROLLE – JETZT SPIELEN!
// Neuer Trailer? Einfach VIDEOS.<rolle>Trailer anlegen (mit Geschichte) – der Rest kommt automatisch.
// Rollen OHNE eigenen Trailer bekommen automatisch einen.
function rollenTeam(r) {
  if (r === 'ziege' || r === 'geier') return 'neutral';
  if (r === 'wolf' || r === 'werwolf' || WOLF_ROLLEN.includes(r)) return 'wolf';
  return 'schaf';
}
const TEAM_STIL = {
  schaf:   { name: 'Team Schaf 🐑', farbe: '#6fe3ff', dunkel: '#0b2347', fell: '#ffffff' },
  wolf:    { name: 'Team Wolf 🐺',  farbe: '#ff4d4d', dunkel: '#3d0808', fell: '#20202a' },
  neutral: { name: 'Kein Team ⚖️',  farbe: '#ffb347', dunkel: '#3d2405', fell: '#d8c8a8' },
};
// Ein kurzer Satz pro Rolle (wie „Turn invisible“ bei Among Us)
const ROLLEN_KURZ = {
  normal: 'Erledige deine Aufgaben!', wolf: 'Friss die Schafe!', spuernase: 'Schnupper, wer nach Wolf riecht',
  flitzer: 'Renn kurz superschnell', beschuetzer: 'Beschütze ein Schaf vor dem Wolf', bastler: 'Repariere Sabotagen von überall',
  schleicher: 'Werde unsichtbar', verkleider: 'Verkleide dich als anderes Schaf', maehneur: 'Schleich durch die Gruben',
  beweiser: 'Schick als Geist Beweise', lasso: 'Angel Rausgeworfene zurück', angsthase: 'Mäh ganz laut, wenn du gefressen wirst',
  schaefer: 'Hau den Wolf mit dem Hirtenstab raus', ziege: 'Lass dich verjagen, dann gewinnst DU', schlange: 'Lös die Wolle mit Säure auf',
  turbo: 'Friss viel öfter', luegner: 'Lüg beim Treffen', traeger: 'Trag die Wolle vom Tatort weg', doppelwolf: 'Mach eine Kopie als Alibi',
  schlachter: 'Rate Rollen beim Treffen', hammer: 'Hau beim Treffen mit dem Hammer zu', fotograf: 'Mach Fotos als Beweis',
  tierarzt: 'Beleb ein Tier wieder', gluecksschaf: 'Der erste Biss geht daneben', alarm: 'Versteck eine Alarm-Glocke',
  snitch: 'Mach alle Aufgaben – dann sieht jeder die Wölfe', mordschaf: 'Finde den Täter wie ein Detektiv', geier: 'Friss 3 Wolle und gewinn allein',
  werwolf: 'Zähl bis 15 – dann jag alle!',
};
function rollenFarbe(r) { return ROLLEN_FARBE[r] || TEAM_STIL[rollenTeam(r)].farbe; }
function rollenFell(r) { return r === 'geier' ? '#c08457' : TEAM_STIL[rollenTeam(r)].fell; }
function rollenTrailerName(r) { return VIDEOS[r + 'Trailer'] ? r + 'Trailer' : (VIDEOS[r] && VIDEOS[r].trailer ? r : null); }
const huepfRein = k => k >= 1 ? 1 : 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2);   // „Plopp“ mit kleinem Überschwingen
function rollenSchaf(r, x, y, gr, richtung = 1, laeuft = false, farbe = null) {   // Die Figur der Rolle
  trSchaf(x, y, farbe || rollenFell(r), gr, richtung, laeuft);
}

// 2) Das NAMENS-BANNER: schräger Streifen, riesiger Name, Figur ganz nah
const BANNER_DAUER = 2.6;
function trBanner(r, farbe = null) {
  const T = TEAM_STIL[rollenTeam(r)], R = ROLLEN[r], f = rollenFarbe(r);
  return { dauer: BANNER_DAUER, harterSchnitt: true, malen(s) {
    trRaum(mischFarbe(f, '#000000', 0.25), mischFarbe(f, '#000000', 0.7));
    // Hintergrund-Muster: schnelle Streifen
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(-0.35);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    for (let i = 0; i < 14; i++) { const lx = ((i * 173 + s * 1400) % (2 * W)) - W; ctx.fillRect(lx, -300 + i * 45, 160, 10); }
    ctx.restore();
    // Die Figur ganz groß (fährt langsam ran)
    const k = huepfRein(vPhase(s, 0, 0.35));
    const glow = ctx.createRadialGradient(280, 300, 20, 280, 300, 260);   // Heller Schein hinter der Figur (auch dunkle Wölfe sieht man)
    glow.addColorStop(0, 'rgba(255,255,255,0.55)'); glow.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(280, 330); ctx.scale(k * (1 + s * 0.04), k * (1 + s * 0.04)); ctx.translate(-280, -330);
    rollenSchaf(r, 280, 330, 4.0, 1, false, farbe);
    ctx.restore();
    text(R.emoji, 420, 150 + Math.sin(zeit * 5) * 6, 80 * k, '#fff', 'center', false);
    // Der schräge Namens-Streifen fliegt von rechts rein
    const b = vPhase(s, 0.15, 0.45), x = vMisch(W + 500, W - 60, 1 - Math.pow(1 - b, 3));
    ctx.save(); ctx.translate(x, 415); ctx.rotate(-0.12);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(-900, -70, 1000, 140);
    ctx.fillStyle = T.farbe === '#6fe3ff' ? '#1b4f8a' : mischFarbe(T.farbe, '#000000', 0.35); ctx.fillRect(-900, -60, 1000, 120);
    ctx.transform(1, 0, -0.25, 1, 0, 0);   // schräge Buchstaben
    ctx.shadowColor = '#000'; ctx.shadowBlur = 0; ctx.shadowOffsetX = 5; ctx.shadowOffsetY = 5;
    const name = R.name.toUpperCase();
    text(name, -40, 4, name.length > 14 ? 54 : name.length > 10 ? 66 : 82, '#ffffff', 'right', false);
    ctx.restore();
    if (s < 0.12) { ctx.fillStyle = `rgba(255,255,255,${1 - s / 0.12})`; ctx.fillRect(0, 0, W, H); }
  } };
}
// 3) „Deine Rolle ist …“ – genau wie am Spielanfang
const ROLLE_DAUER = 3.8;
function trDeineRolle(r, farbe = null, dauer = ROLLE_DAUER) {
  const T = TEAM_STIL[rollenTeam(r)], R = ROLLEN[r], f = rollenFarbe(r);
  return { dauer, harterSchnitt: true, malen(s) {
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    const bg = ctx.createRadialGradient(W / 2, 300, 50, W / 2, 300, 600);
    bg.addColorStop(0, `rgba(${hexRgb(f)},0.18)`); bg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    introLicht(W / 2, 450, f, Math.min(1, s / 0.4));
    if (s > 0.1) { ctx.globalAlpha = Math.min(1, s / 0.4); text('Deine Rolle ist', W / 2, 115, 26, '#dddddd', 'center', false); ctx.globalAlpha = 1; }
    const k = begrenzt((s - 0.3) / 0.35, 0, 1);
    if (k > 0) { const gr = 1 + (1 - k) * 2.2; ctx.save(); ctx.globalAlpha = k; ctx.translate(W / 2, 175); ctx.scale(gr, gr); text(R.name, 0, 0, 64, T.farbe); ctx.restore(); }
    const hopp = Math.abs(Math.sin(zeit * 4)) * 6;
    rollenSchaf(r, W / 2, 400 - hopp, 2.4, 1, false, farbe);
    if (s > 0.6) text(R.emoji, W / 2 + 75, 262 + Math.sin(zeit * 2.5) * 8, 44, '#fff', 'center', false);
    if (s > 1.0) { ctx.globalAlpha = Math.min(1, (s - 1.0) / 0.4); text(ROLLEN_KURZ[r] || '', W / 2, 500, 24, T.farbe, 'center', false); ctx.globalAlpha = 1; }
  } };
}
// 5) Ein Stück „echtes Spiel“ von oben
const SPIEL_DAUER = 4.2;
function trSpielSzene(r) {
  const T = TEAM_STIL[rollenTeam(r)], R = ROLLEN[r], f = rollenFarbe(r);
  const andere = [['Lotte', VFARBEN.lotte], ['Bolle', VFARBEN.bolle], ['Wolke', VFARBEN.wolke], ['Krümel', VFARBEN.kruemel]];
  return { dauer: SPIEL_DAUER, harterSchnitt: true, malen(s) {
    // Wiese mit Kacheln, Zaun und einer Aufgabe – so wie im Spiel
    ctx.fillStyle = '#5a9a40'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#62a548'; for (let x = 0; x < W; x += 80) for (let y = 0; y < H; y += 80) if ((x + y) % 160 === 0) ctx.fillRect(x, y, 80, 80);
    ctx.fillStyle = '#c8a46a'; ctx.fillRect(0, 150, W, 34); ctx.fillRect(420, 150, 40, H);   // Wege
    ctx.fillStyle = '#7a4a22'; for (let x = 20; x < W; x += 60) ctx.fillRect(x, 96, 8, 40); ctx.fillRect(0, 104, W, 6);   // Zaun
    text('❗', 720, 260 + Math.sin(zeit * 5) * 4, 30, '#ffd166', 'center', false);
    // Die anderen laufen herum
    andere.forEach(([n, a], j) => {
      const x = 150 + j * 190 + Math.sin(zeit * 0.8 + j * 2) * 50, y = 300 + (j % 2) * 140;
      trSchaf(x, y, a, 0.9, Math.cos(zeit * 0.8 + j * 2) > 0 ? 1 : -1, true);
      text(n, x, y - 42, 13, '#fff', 'center', true);
    });
    // DU – mit deinem Rollen-Namen drüber (in der Rollenfarbe)
    const x = vMisch(260, 470, vPhase(s, 0, 1.6)), y = 250;
    trSchaf(x, y, rollenFell(r), 1.0, 1, s < 1.6);
    text(R.name, x, y - 46, 14, f, 'center', true);
    // Die Aufgabenleiste oben links
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(16, 74, 300, 26);
    ctx.fillStyle = '#4ade80'; ctx.fillRect(19, 77, 294 * Math.min(1, 0.35 + s * 0.04), 20);
    text('AUFGABEN GESCHAFFT', 166, 88, 12, '#fff', 'center', false);
    // Der Fähigkeits-Knopf unten rechts – wird gedrückt!
    const bx = W - 90, by = H - TRAILER_BALKEN - 70, druck = s > 1.7 && s < 1.95;
    ctx.fillStyle = druck ? '#ffffff' : 'rgba(20,20,40,0.75)'; ellipse(bx, by, druck ? 44 : 48, druck ? 44 : 48); ctx.fill();
    ctx.strokeStyle = f; ctx.lineWidth = 4; ellipse(bx, by, 48, 48); ctx.stroke();
    text(R.emoji, bx, by - 6, 34, '#fff', 'center', false);
    text(R.knopf || (rollenTeam(r) === 'wolf' ? 'Fressen' : 'Benutzen'), bx, by + 28, 12, '#fff', 'center', true);
    if (s > 1.7) {   // Die Fähigkeit wirkt: Ring breitet sich aus
      const w = (s - 1.7) / 1.2;
      if (w < 1) { ctx.strokeStyle = `rgba(${hexRgb(f)},${1 - w})`; ctx.lineWidth = 6; ellipse(x, y, 40 + w * 220, 20 + w * 110); ctx.stroke(); }
      text(R.emoji, x + 40, y - 70 - Math.min(1, (s - 1.7)) * 20, 36, '#fff', 'center', false);
    }
    if (s > 2.2) { ctx.globalAlpha = Math.min(1, (s - 2.2) / 0.4); ctx.fillStyle = 'rgba(0,0,0,0.6)'; rundesRechteck(W / 2 - 280, 470, 560, 44, 12); ctx.fill(); text(ROLLEN_KURZ[r] || '', W / 2, 492, 20, '#fff', 'center', false); ctx.globalAlpha = 1; }
  } };
}
// 6) End-Karte
function trEndKarte(r) {
  const T = TEAM_STIL[rollenTeam(r)], R = ROLLEN[r], f = rollenFarbe(r);
  return { dauer: 4.8, logo: true, malen(s) {
    trRaum(mischFarbe(f, '#2a1040', 0.45), '#120820');
    ctx.fillStyle = 'rgba(255,255,255,0.08)'; for (let i = 0; i < 12; i++) { ellipse((i * 211 + zeit * 30) % (W + 100) - 50, 120 + (i * 97) % 380, 60, 60); ctx.fill(); }
    if (s < 0.3) { ctx.fillStyle = `rgba(255,255,255,${0.8 * (1 - s / 0.3)})`; ctx.fillRect(0, 0, W, H); }
    const k = huepfRein(Math.min(1, s / 0.4));
    ctx.save(); ctx.translate(W / 2, 150); ctx.scale(k, k);
    ctx.shadowColor = '#000'; ctx.shadowOffsetY = 5;
    text('🐺 WOLF IM SCHAFSPELZ 🐑', 0, 0, 44, '#ffd166');
    ctx.restore();
    if (s > 0.5) {
      const k2 = huepfRein(Math.min(1, (s - 0.5) / 0.4));
      ctx.save(); ctx.translate(W / 2, 245); ctx.rotate(-0.04); ctx.scale(k2, k2);
      text('NEUE ROLLE:', 0, -30, 26, '#ffffff');
      ctx.shadowColor = f; ctx.shadowBlur = 20;
      text(`${R.emoji} ${R.name.toUpperCase()}`, 0, 25, R.name.length > 12 ? 50 : 60, f);
      ctx.restore();
    }
    rollenSchaf(r, 190, 470, 1.8, 1);
    [VFARBEN.lotte, VFARBEN.bolle].forEach((a, j) => trSchaf(W - 200 + j * 90, 470 + j * 10, a, 1.3, -1));
    if (s > 1.3) { ctx.save(); ctx.translate(W / 2, 400); ctx.rotate(-0.05); const p = 1 + Math.sin(zeit * 6) * 0.04; ctx.scale(p, p); text('JETZT SPIELEN!', 0, 0, 48, '#ffffff'); ctx.restore(); }
  } };
}

// Für Rollen ohne eigenen Trailer: eine kleine Geschichte aus dem Rollen-Text
function trGenerischSzenen(r) {
  const R = ROLLEN[r], f = rollenFarbe(r), fell = rollenFell(r), wolf = rollenTeam(r) === 'wolf';
  const saetze = R.text.split(/(?<=[.!?…])\s+/).map(x => x.trim()).filter(Boolean).slice(0, 2);
  const andere = ['#ff9ecf', '#8fd3ff', '#ffe066', '#9be89b'];
  const satzZeigen = (satz, s) => {
    ctx.globalAlpha = Math.min(1, s / 0.4);
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, H - TRAILER_BALKEN - 92, W, 92);
    umbrechenMitte(satz, W / 2, H - TRAILER_BALKEN - 76, W - 120, 28, 22, '#ffffff');
    ctx.globalAlpha = 1;
  };
  const szenen = [
    { dauer: 3.4, malen(s) {   // Ein ganz normaler Tag auf der Wiese ...
      nachtWiese(0);
      andere.forEach((a, j) => trSchaf(140 + j * 210 + Math.sin(zeit + j) * 8, 330 + (j % 2) * 30, a, 1.1, j % 2 ? -1 : 1, true));
      const x = vMisch(-100, W / 2, vPhase(s, 0, 1.8));
      trSchaf(x, 430, fell, 1.9, 1, s < 1.8);
      if (s > 2.0) { const k = huepfRein(vPhase(s, 2.0, 2.4)); ctx.save(); ctx.translate(W / 2, 300); ctx.scale(k, k); text(R.emoji, 0, 0, 56, '#fff', 'center', false); ctx.restore(); }
    } },
  ];
  saetze.forEach((satz, i) => szenen.push({ dauer: Math.max(3.2, Math.min(4.8, 1.6 + satz.length * 0.045)), harterSchnitt: true, malen(s) {
    if (i === 0) {   // Nah dran: leuchtender Ring – und die Taste Q
      trRaum(mischFarbe(f, '#000000', 0.7), '#000');
      ctx.save(); trailerKamera(s, 4, 1, 1.12, W / 2, 380);
      const b = 0.5 + Math.sin(zeit * 6) * 0.5;
      ctx.strokeStyle = f; ctx.globalAlpha = 0.5 + b * 0.5; ctx.lineWidth = 8; ellipse(W / 2, 420, 170, 46); ctx.stroke(); ctx.globalAlpha = 1;
      trSchaf(W / 2, 400, fell, 2.8, wolf ? -1 : 1);
      ctx.restore();
      text(R.emoji, W / 2 + 230, 210, 70 + b * 6, '#fff', 'center', false);
      if (R.knopf && s > 0.6) {
        const k = huepfRein(vPhase(s, 0.6, 1.0));
        ctx.save(); ctx.translate(200, 220); ctx.scale(k, k);
        ctx.fillStyle = '#eeeeee'; rundesRechteck(-38, -38, 76, 76, 14); ctx.fill();
        ctx.fillStyle = '#bbbbbb'; ctx.fillRect(-38, 26, 76, 12);
        text('Q', 0, -2, 44, '#1b1f3a', 'center', false);
        ctx.restore();
        text(R.knopf + '!', 200, 300, 22, f);
      }
    } else {   // Die anderen staunen …
      nachtWiese(0.35);
      trSchaf(W / 2 - 120, 420, fell, 2.0, 1);
      text(R.emoji, W / 2 - 120, 300, 40, '#fff', 'center', false);
      andere.slice(0, 3).forEach((a, j) => { trSchaf(W / 2 + 120 + j * 110, 400 + (j % 2) * 30, a, 1.3, -1); if (s > 0.6 + j * 0.3) text(wolf ? '😨' : '😮', W / 2 + 120 + j * 110, 320 + (j % 2) * 30, 30, '#fff', 'center', false); });
    }
    satzZeigen(satz, s);
  } }));
  return szenen;
}
function trGenerischMusik(r, szenen) {
  const wolf = rollenTeam(r) === 'wolf', lang = szenen.reduce((a, s) => a + s.dauer, 0);
  const noten = wolf ? [220, 0, 233, 0, 220, 0, 196, 0] : [262, 0, 330, 0, 392, 0, 330, 0];
  const m = [[0.05, () => DROHN(lang)]];
  for (let t = 0.3; t < lang - 0.5; t += 8 * 0.38) m.push(...melodie(t, noten, 0.38, 'triangle', 0.045));
  let t = 0; szenen.forEach((sz, i) => { if (i > 0) m.push([t, () => BUMM()]); t += sz.dauer; });
  return m;
}
// Die Töne der gleichen Teile (Banner, Rolle, Spiel, Ende) – bei jeder Rolle gleich
function bannerMusik(t) { return [[t, () => { rauschen(0.3, 400, 3500, 0.3); }], [t + 0.2, () => BUMM()], ...melodie(t + 0.35, [523, 659, 784], 0.1, 'square', 0.05)]; }
function rolleMusik(t, r) { const wolf = rollenTeam(r) === 'wolf'; return [[t + 0.3, () => { BUMM(); ton(wolf ? 110 : 262, 0.02, 1.6, 'sawtooth', 0.06); ton(wolf ? 165 : 392, 0.02, 1.6, 'triangle', 0.06); }], [t + 1.0, () => sound.pling()]]; }
function spielMusik(t) { return [...melodie(t + 0.1, [392, 0, 440, 0, 494, 0, 523, 0], 0.22, 'triangle', 0.04), [t + 1.7, () => sound.plopp()], [t + 1.75, () => ton(880, 0, 0.4, 'sine', 0.1, 1320)]]; }
function endeMusik(t, r) { return [[t, TRAILER_FINALE(rollenTeam(r) === 'wolf' ? 98 : 131)], ...melodie(t + 1.3, [523, 659, 784, 1047], 0.12, 'square', 0.05)]; }

// Alles zusammenbauen
function rollenTrailerFormat(v, r) {
  if (!v || v.rollenFormat) return;
  v.rollenFormat = r;
  const eigene = v.szenen.slice();
  if (eigene.length && eigene[eigene.length - 1].logo) eigene.pop();   // (Das alte Logo-Ende ersetzt die End-Karte)
  const geschichte = eigene.reduce((a, s) => a + s.dauer, 0);
  const erste = eigene.length > 1 ? eigene[0].dauer : 0;   // Nach der ersten Szene kommen Banner + „Deine Rolle“
  const extra = BANNER_DAUER + ROLLE_DAUER;
  v.szenen = [...eigene.slice(0, erste ? 1 : 0), trBanner(r), trDeineRolle(r), ...eigene.slice(erste ? 1 : 0), trSpielSzene(r), trEndKarte(r)];
  const alt = (v.musik || []).filter(([z]) => z < geschichte - 0.05)   // (Die alte Logo-Musik fliegt raus)
    .map(([z, f]) => [z < erste ? z : z + extra, f])
    .filter(([z]) => z < erste || z >= erste + extra);   // (Nichts in Banner + Rolle reinspielen)
  const tSpiel = geschichte + extra;
  v.musik = [...alt, ...bannerMusik(erste), ...rolleMusik(erste + BANNER_DAUER, r), ...spielMusik(tSpiel), ...endeMusik(tSpiel + SPIEL_DAUER, r)];
  v.musik.sort((a, b) => a[0] - b[0]);
}
for (const r of Object.keys(ROLLEN)) {
  if (!rollenTrailerName(r)) {   // Noch kein Trailer? Dann bekommt die Rolle jetzt einen!
    const szenen = trGenerischSzenen(r);
    VIDEOS[r + 'Trailer'] = { titel: `${ROLLEN[r].emoji} ${ROLLEN[r].name} – Trailer`, trailer: true, szenen, musik: trGenerischMusik(r, szenen) };
  }
  rollenTrailerFormat(VIDEOS[rollenTrailerName(r)], r);
}

// ===== 🎥 GROSSER TRAILER: 3 Rollen auf einmal (Idee von Tobias – so aufgebaut wie der „New Roles“-Trailer bei Among Us) =====
// Fest am Lagerfeuer → 😱 Angsthase → 🎭 Verkleidungs-Wolf → 📸 Fotograf → alle zusammen → End-Karte
function trBaue(teile) {   // [{ szene, toene: [[zeit in der Szene, fn]] }] → { szenen, musik }
  const szenen = [], musik = []; let t = 0;
  for (const { szene, toene } of teile) { szenen.push(szene); for (const [z, f] of toene || []) musik.push([t + z, f]); t += szene.dauer; }
  musik.sort((a, b) => a[0] - b[0]);
  return { szenen, musik };
}
function vFeuer(x, y, gr = 1) {   // 🔥 Lagerfeuer mit flackernden Flammen
  ctx.fillStyle = '#5a3a1e';
  ctx.save(); ctx.translate(x, y); ctx.rotate(0.3); ctx.fillRect(-50 * gr, -7 * gr, 100 * gr, 14 * gr); ctx.rotate(-0.6); ctx.fillRect(-50 * gr, -7 * gr, 100 * gr, 14 * gr); ctx.restore();
  const g = ctx.createRadialGradient(x, y - 30 * gr, 5, x, y - 30 * gr, 220 * gr);
  g.addColorStop(0, 'rgba(255,170,60,0.35)'); g.addColorStop(1, 'rgba(255,120,0,0)');
  ctx.fillStyle = g; ctx.fillRect(x - 240 * gr, y - 260 * gr, 480 * gr, 400 * gr);
  for (const [f, b, h, o] of [['#ff5a1f', 34, 70, 0], ['#ffb02e', 24, 52, 1.7], ['#fff2a8', 12, 30, 3.1]]) {
    const fl = Math.sin(zeit * 13 + o) * 5 * gr;
    ctx.fillStyle = f; ctx.beginPath(); ctx.moveTo(x - b * gr, y); ctx.quadraticCurveTo(x - b * gr, y - h * 0.6 * gr, x + fl, y - h * gr); ctx.quadraticCurveTo(x + b * gr, y - h * 0.6 * gr, x + b * gr, y); ctx.fill();
  }
}
function vLichterkette(y) {   // Bunte Lämpchen über dem Fest
  ctx.strokeStyle = '#333'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, y); for (let x = 0; x <= W; x += 40) ctx.lineTo(x, y + Math.sin(x / 120) * 18); ctx.stroke();
  const farben = ['#ff6b6b', '#ffd166', '#4ade80', '#6fe3ff', '#c9a0ff'];
  for (let i = 0, x = 20; x < W; x += 60, i++) { const an = Math.sin(zeit * 4 + i) > -0.3; ctx.fillStyle = an ? farben[i % 5] : '#333'; ellipse(x, y + Math.sin(x / 120) * 18 + 10, 7, 9); ctx.fill(); }
}
function vRauchWolke(x, y, k, farbe = '220,200,255') {   // 💨 PUFF!
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, d = 30 + k * 90; ctx.fillStyle = `rgba(${farbe},${Math.max(0, 0.9 - k * 0.8)})`; ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.6, 50 + k * 30, 40 + k * 25); ctx.fill(); }
}
const FEST_MUSIK = (t0, dauer) => { const m = []; for (let t = t0; t < t0 + dauer - 0.2; t += 0.3) { const i = Math.round((t - t0) / 0.3); m.push([t, () => { ton([262, 330, 392, 330, 294, 349, 440, 349][i % 8], 0, 0.2, 'square', 0.04); if (i % 2 === 0) ton(70, 0, 0.12, 'sine', 0.2, 45); }]); } return m; };
const MAEH_SCHREI = () => { ton(620, 0, 0.5, 'sawtooth', 0.12, 420); ton(640, 0.05, 0.45, 'square', 0.05, 430); };

// ----- Gemeinsame Bausteine für die Match-Trailer (auch für trailer/*.js) -----
// trZaun(y) · trHeu(x, y, gr) · trGlockenPfahl(x, y, schwingt) · trName(text, x, y) · trAugeRot(x, y, gr, richtung)
// trBlitz(s, [zeiten]) = Foto-Blitz · trKarte(x, y, name, farbe, {rot, tot, leuchten, stimmen}) = Karte beim Herden-Treffen
const trZaun = y => { ctx.fillStyle = '#8a5a2b'; for (let x = 10; x < W; x += 55) ctx.fillRect(x, y - 40, 9, 46); ctx.fillRect(0, y - 32, W, 6); ctx.fillRect(0, y - 14, W, 6); };
const trHeu = (x, y, gr = 1) => { ctx.fillStyle = '#e8c45a'; rundesRechteck(x - 100 * gr, y - 140 * gr, 200 * gr, 140 * gr, 28 * gr); ctx.fill(); ctx.strokeStyle = '#c9a23e'; ctx.lineWidth = 3; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x - 88 * gr, y - 112 * gr + i * 28 * gr); ctx.lineTo(x + 88 * gr, y - 112 * gr + i * 28 * gr); ctx.stroke(); } };
const trGlockenPfahl = (x, y, schwing) => { ctx.fillStyle = '#7a4a22'; ctx.fillRect(x - 6, y - 150, 12, 150); ctx.fillRect(x - 40, y - 150, 80, 10); vAlarmGlocke(x, y - 112, 1.6, schwing); };
const trName = (n, x, y) => text(n, x, y, 15, '#ffffff');
const trAugeRot = (x, y, gr, richtung = 1) => { const k = trKopf(x, y, gr, richtung); ctx.save(); ctx.shadowColor = '#ff2a2a'; ctx.shadowBlur = 14; ctx.fillStyle = '#ff2a2a'; ellipse(k.x + 6 * gr * richtung, k.y - 2 * gr, 3 * gr, 2 * gr); ctx.fill(); ctx.restore(); };
const trBlitz = (s, wann) => { for (const z of wann) { const k = (s - z) / 0.25; if (k > 0 && k < 1) { ctx.fillStyle = `rgba(255,255,255,${0.85 * (1 - k)})`; ctx.fillRect(0, 0, W, H); } } };
const trKarte = (x, y, n, f, opt = {}) => {   // Eine Karte beim Herden-Treffen
  ctx.fillStyle = opt.rot ? 'rgba(255,60,60,0.35)' : opt.tot ? 'rgba(80,80,90,0.6)' : 'rgba(255,255,255,0.14)'; rundesRechteck(x, y, 170, 120, 14); ctx.fill();
  if (opt.leuchten) { ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4; rundesRechteck(x, y, 170, 120, 14); ctx.stroke(); }
  ctx.globalAlpha = opt.tot ? 0.4 : 1; trSchaf(x + 60, y + 78, f, 0.9); ctx.globalAlpha = 1;
  text(n, x + 125, y + 30, 16, '#fff'); if (opt.tot) text('👻', x + 125, y + 70, 30, '#fff', 'center', false);
  for (let i = 0; i < (opt.stimmen || 0); i++) { ctx.fillStyle = ['#ff9ecf', '#c9a0ff', '#8fd3ff', '#9be89b'][i % 4]; ellipse(x + 112 + i * 16, y + 100, 7, 7); ctx.fill(); }
};
function trTreffenRaum(titel = 'Wer ist der Wolf?') { trRaum('#2a1c40', '#140c24'); text(titel, W / 2, 84, 26, '#ffd166'); }
// End-Karte für 3 Rollen: hintergrund(s) malt das Bild dahinter
function trEndKarte3(rollen, hintergrund, dauer = 5.2) {
  return { dauer, logo: true, malen(s) {
    hintergrund(s);
    ctx.fillStyle = 'rgba(20,8,40,0.5)'; ctx.fillRect(0, 0, W, H);
    if (s < 0.3) { ctx.fillStyle = `rgba(255,255,255,${0.8 * (1 - s / 0.3)})`; ctx.fillRect(0, 0, W, H); }
    const k = huepfRein(Math.min(1, s / 0.4));
    ctx.save(); ctx.translate(W / 2, 135); ctx.scale(k, k); ctx.shadowColor = '#000'; ctx.shadowOffsetY = 5; text('🐺 WOLF IM SCHAFSPELZ 🐑', 0, 0, 46, '#ffd166'); ctx.restore();
    if (s > 0.5) { const k2 = huepfRein(Math.min(1, (s - 0.5) / 0.4)); ctx.save(); ctx.translate(W / 2, 220); ctx.rotate(-0.04); ctx.scale(k2, k2); text('NEUE ROLLEN', 0, 0, 58, '#ffffff'); ctx.restore(); }
    rollen.forEach((r, i) => {
      const k3 = huepfRein(vPhase(s, 1.0 + i * 0.25, 1.4 + i * 0.25)); if (k3 <= 0) return;
      ctx.save(); ctx.translate(W / 2 - 230 + i * 230, 330); ctx.scale(k3, k3);
      ctx.fillStyle = rollenFarbe(r); ellipse(0, 0, 48, 48); ctx.fill(); text(ROLLEN[r].emoji, 0, 4, 48, '#fff', 'center', false);
      text(ROLLEN[r].name, 0, 70, 20, '#ffffff'); ctx.restore();
    });
    if (s > 2.0) { ctx.save(); ctx.translate(W / 2, 470); ctx.rotate(-0.05); const p = 1 + Math.sin(zeit * 6) * 0.04; ctx.scale(p, p); text('JETZT SPIELEN!', 0, 0, 48, '#ffd166'); ctx.restore(); }
  } };
}
const ENDE_MUSIK = [[0, TRAILER_FINALE(131)], ...melodie(1.0, [523, 659, 784], 0.25, 'square', 0.05), ...melodie(2.0, [523, 659, 784, 1047], 0.12, 'square', 0.05)];

// 🎬 Ein ganzes MATCH als Zeichentrick (Idee von Tobias: „das Ganze soll wie ein animiertes Match sein“)
// Mitspieler: 📸 Bolle (Fotograf, blau) · 😱 Wolke (Angsthase, gelb) · 🎭 Krümel (Verkleidungs-Wolf, grün)
//             Lotte (pink) · Socke (lila)
(function () {
  const F = { lotte: VFARBEN.lotte, bolle: VFARBEN.bolle, wolke: VFARBEN.wolke, kruemel: VFARBEN.kruemel, socke: VFARBEN.socke };
  const himmel = (abend = 0) => {   // Der Hof am Tag (abend = 0 … 1 wird es dunkler)
    const g = ctx.createLinearGradient(0, 0, 0, 330);
    g.addColorStop(0, mischFarbe('#7cc8f5', '#3a2a6a', abend)); g.addColorStop(1, mischFarbe('#d8f1ff', '#ff9a6a', abend));
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = mischFarbe('#ffe066', '#ff7a3a', abend); ellipse(820, 130 + abend * 120, 40, 40); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (const [x, y, gr] of [[140, 110, 1], [520, 90, 1.3], [760, 150, 0.8]]) { const xx = (x + zeit * 8) % (W + 120) - 60; ellipse(xx, y, 40 * gr, 16 * gr); ctx.fill(); ellipse(xx + 28 * gr, y - 9 * gr, 26 * gr, 15 * gr); ctx.fill(); }
    ctx.fillStyle = mischFarbe('#6abf4b', '#3d6a30', abend); ctx.fillRect(0, 330, W, H - 330);
    ctx.fillStyle = mischFarbe('#ffe066', '#c9a23e', abend); for (let i = 0; i < 40; i++) ctx.fillRect((i * 97) % W, 345 + (i * 53) % 180, 4, 4);
  };
  const zaun = trZaun;
  const heu = trHeu;
  const glocke = trGlockenPfahl;
  const name = trName;
  const augeRot = trAugeRot;
  const gruenerZipfel = (x, y, gr, richtung = 1) => { ctx.fillStyle = F.kruemel; ellipse(x - 24 * gr * richtung, y - 10 * gr, 7 * gr, 6 * gr); ctx.fill(); };   // 🎭 Verräterisch!
  const blitzFoto = trBlitz;
  const karte = trKarte;

  const teile = [
    // ---------- 1. Das Match beginnt ----------
    { szene: { dauer: 3.4, malen(s) {
      himmel(); zaun(360); glocke(W / 2, 470, s < 1.4);
      [['Lotte', F.lotte, 250], ['Bolle', F.bolle, 360], ['Wolke', F.wolke, 600], ['Krümel', F.kruemel, 710], ['Socke', F.socke, 160]].forEach(([n, f, x], j) => {
        const y = 480 + (j % 2) * 20 - Math.abs(Math.sin(zeit * 5 + j)) * 6; trSchaf(x, y, f, 1.2, x < W / 2 ? 1 : -1); name(n, x, y - 70);
      });
      if (s > 0.8) { const k = huepfRein(vPhase(s, 0.8, 1.2)); ctx.save(); ctx.translate(W / 2, 150); ctx.scale(k, k); text('🐑 NEUES SPIEL! 🐑', 0, 0, 50, '#ffd166'); ctx.restore(); }
    } }, toene: [[0.1, () => sound.glocke()], ...FEST_MUSIK(0.6, 2.8)] },
    { szene: { dauer: 3.0, harterSchnitt: true, malen(s) {   // Pssst …
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
      trailerTitel('Pssst …', 150, s, 30, '#bbbbbb');
      if (s > 0.8) trailerTitel('Einer von euch ist ein WOLF 🐺', 210, s - 0.8, 32, '#ff6b6b');
      [F.lotte, F.bolle, F.wolke, F.kruemel, F.socke].forEach((f, i) => { const x = 180 + i * 150; trSchaf(x, 450, '#15151c', 1.4); if (i === 3 && s > 1.8) augeRot(x, 450, 1.4); });
    } }, toene: [[0.1, () => DROHN(2.9)], [1.8, () => fressTon.knurren()]] },

    // ---------- 2. Aufgaben – Bolle knipst ----------
    { szene: { dauer: 3.6, harterSchnitt: true, malen(s) {
      himmel(); zaun(360); heu(820, 470, 0.8);
      ctx.fillStyle = '#6b8fb5'; rundesRechteck(120, 440, 150, 40, 10); ctx.fill(); ctx.fillStyle = '#8fd3ff'; ctx.fillRect(130, 446, 130, 12);   // Wassertrog
      trSchaf(200, 440, F.lotte, 1.3, 1); name('Lotte', 200, 370); if (s > 1.0) text('✌️', 250, 380, 30, '#fff', 'center', false);
      const bx = vMisch(-60, 470, vPhase(s, 0, 1.0)); trSchaf(bx, 480, F.bolle, 1.4, -1, s < 1.0); vKamera(bx - 55, 460, 1.0); name('Bolle', bx, 405);
      text('❗', 200, 300, 26, '#ffd166', 'center', false);
      blitzFoto(s, [1.4, 2.2, 2.9]);
    } }, toene: [[1.4, KLICK], [2.2, KLICK], [2.9, KLICK], ...melodie(0.2, [392, 0, 494, 0, 587, 0, 494, 0], 0.35, 'triangle', 0.045)] },
    { szene: trBanner('fotograf', F.bolle), toene: bannerMusik(0) },
    { szene: trDeineRolle('fotograf', F.bolle, 2.8), toene: rolleMusik(0, 'fotograf') },

    // ---------- 3. Krümel hat einen Plan … ----------
    { szene: { dauer: 3.6, harterSchnitt: true, malen(s) {
      himmel(0.15); zaun(360);
      const zitter = Math.sin(zeit * 45) * 2;
      trSchaf(260 + zitter, 480, F.wolke, 1.4, 1); name('Wolke', 260, 405);
      if (s > 0.5) vBlase(260, 390, 'Hier ist es so einsam … 😰', 15);
      const guck = vPhase(s, 1.6, 2.2);
      trSchaf(760 - guck * 70, 460, F.kruemel, 1.5, -1); if (guck > 0.5) augeRot(760 - guck * 70, 460, 1.5, -1);
      heu(800, 490, 0.9);
      if (guck > 0.6) text('😈', 670, 330, 40, '#fff', 'center', false);
    } }, toene: [[0.1, () => DROHN(3.5)], [1.0, () => sound.angst()], [2.2, () => HERZ()], [2.7, () => HERZ()]] },
    { szene: { dauer: 2.6, harterSchnitt: true, malen(s) {   // PUFF – Krümel wird zu „Lotte“
      trRaum('#1d0a28', '#05030a');
      if (s < 0.5) trSchaf(W / 2, 450, F.kruemel, 2.4); else { trSchaf(W / 2, 450, F.lotte, 2.4); gruenerZipfel(W / 2, 450, 2.4); }
      if (s > 0.3) vRauchWolke(W / 2, 400, vPhase(s, 0.3, 1.6));
      if (s > 1.6) augeRot(W / 2, 450, 2.4);
      if (s > 1.4) { const k = huepfRein(vPhase(s, 1.4, 1.8)); ctx.save(); ctx.translate(W / 2 + 160, 250); ctx.scale(k, k); text('🎭', 0, 0, 70, '#fff', 'center', false); ctx.restore(); }
    } }, toene: [[0.3, () => { sound.plopp(); rauschen(0.6, 2000, 300, 0.3); }], [1.4, () => BUMM()]] },
    { szene: trBanner('verkleider', F.kruemel), toene: bannerMusik(0) },
    { szene: trDeineRolle('verkleider', F.kruemel, 2.8), toene: rolleMusik(0, 'verkleider') },

    // ---------- 4. HAPS – und Wolke schreit ----------
    { szene: { dauer: 3.8, harterSchnitt: true, malen(s) {
      himmel(0.2); zaun(360);
      ctx.globalAlpha = 0.9; trSchaf(880, 360, F.bolle, 0.7, -1); vKamera(855, 352, 0.5); ctx.globalAlpha = 1;   // Bolle ganz hinten auf dem Hügel …
      trSchaf(330, 480, F.wolke, 1.4, 1); name('Wolke', 330, 405);
      const lx = vMisch(820, 470, vPhase(s, 0, 1.6)); trSchaf(lx, 480, F.lotte, 1.4, -1, s < 1.6); gruenerZipfel(lx, 480, 1.4, -1); name('Lotte', lx, 405);
      if (s > 1.0 && s < 2.4) vBlase(lx, 390, 'Hallo Wolke! Ich bin\'s, Lotte 😇', 15);
      if (s > 2.4) vBlase(330, 390, 'Puh, zum Glück! 😅', 15);
    } }, toene: [[1.0, () => sound.pling()], [2.4, () => sound.pling()]] },
    { szene: { dauer: 1.6, harterSchnitt: true, malen(s) {
      trRaum('#2a0404', '#000');
      trSchaf(vMisch(-100, W / 2, vPhase(s, 0, 0.35)), 460, F.lotte, 2.6, 1, true);
      if (s > 0.35) { ctx.fillStyle = `rgba(255,40,40,${Math.max(0, 0.6 - (s - 0.35))})`; ctx.fillRect(0, 0, W, H); text('HAPS!', W / 2, 220, 90, '#ff4d4d'); }
    } }, toene: [[0.35, () => { sound.haps(); BUMM(); }]] },
    { szene: { dauer: 3.4, harterSchnitt: true, malen(s) {   // MÄÄÄH!! – und KLICK!
      himmel(0.25);
      for (let i = 0; i < 4; i++) { const w = ((s * 1.6 + i * 0.25) % 1); ctx.strokeStyle = `rgba(255,224,102,${1 - w})`; ctx.lineWidth = 8; ellipse(W / 2, 450, 60 + w * 420, 25 + w * 170); ctx.stroke(); }
      vWolleHaufen(W / 2, 460, F.wolke, 2.0);
      ctx.save(); ctx.translate(W / 2 + Math.sin(zeit * 50) * 4, 250); ctx.rotate(Math.sin(zeit * 30) * 0.05); text('MÄÄÄÄÄH!!', 0, 0, 78, '#ffe066'); ctx.restore();
      [[110, F.socke], [800, F.bolle]].forEach(([x, f], j) => { trSchaf(x, 490, f, 1.1, x < W / 2 ? 1 : -1); if (s > 0.7 + j * 0.3) text('❗', x, 420, 34, '#ffd166', 'center', false); });
      vKamera(760, 470, 0.8); blitzFoto(s, [2.4]);
    } }, toene: [[0.1, MAEH_SCHREI], [0.9, MAEH_SCHREI], [1.7, MAEH_SCHREI], [2.4, KLICK]] },
    { szene: trBanner('angsthase', F.wolke), toene: bannerMusik(0) },
    { szene: trDeineRolle('angsthase', F.wolke, 2.8), toene: rolleMusik(0, 'angsthase') },

    // ---------- 5. Herden-Treffen ----------
    { szene: { dauer: 2.6, harterSchnitt: true, malen(s) {
      himmel(0.3); zaun(360); glocke(W / 2, 480, true);
      const k = huepfRein(vPhase(s, 0.2, 0.6)); ctx.save(); ctx.translate(W / 2, 170); ctx.scale(k, k); text('🔔 HERDEN-TREFFEN!', 0, 0, 56, '#ffd166'); ctx.restore();
    } }, toene: [[0.1, () => sound.glocke()], [0.2, () => BUMM()], [1.1, () => sound.glocke()]] },
    { szene: { dauer: 4.2, harterSchnitt: true, malen(s) {   // Alle verdächtigen die ECHTE Lotte
      trRaum('#2a1c40', '#140c24');
      text('Wer ist der Wolf?', W / 2, 84, 26, '#ffd166');
      const st = Math.floor(vPhase(s, 1.8, 3.0) * 3);
      karte(70, 150, 'Lotte', F.lotte, { stimmen: st, leuchten: st > 0 }); karte(270, 150, 'Bolle', F.bolle); karte(470, 150, 'Krümel', F.kruemel);
      karte(670, 150, 'Socke', F.socke); karte(370, 300, 'Wolke', F.wolke, { tot: true });
      if (s > 0.5) vBlase(755, 150, 'Ich hab LOTTE gesehen! 😠', 15);
      if (s > 2.6) vBlase(155, 150, 'Ich war\'s NICHT! 😭', 15);
    } }, toene: [[0.5, () => sound.klack()], [1.8, () => sound.klack()], [2.2, () => sound.klack()], [2.6, () => sound.klack()]] },
    { szene: { dauer: 4.4, harterSchnitt: true, malen(s) {   // Bolle zeigt das FOTO
      trRaum('#1a1230', '#08050f');
      if (s < 1.2) { trSchaf(W / 2, 460, F.bolle, 2.0); vBlase(W / 2, 330, 'WARTET! Ich hab ein FOTO! 📸', 18); return; }
      const z = Math.min(1, (s - 1.2) / 0.6);
      vPolaroid(W / 2, 140 + z * 140, 420, 250, 0.03, (x, yy) => {
        ctx.fillStyle = '#4a7a3a'; ctx.fillRect(x, yy, 420, 250);
        trSchaf(x + 170, yy + 180, F.lotte, 1.7); gruenerZipfel(x + 170, yy + 180, 1.7);
        vWolleHaufen(x + 310, yy + 195, F.wolke, 1.0); text('HAPS!', x + 230, yy + 50, 36, '#ff4d4d');
        if (s > 2.4) { ctx.strokeStyle = '#ff2a2a'; ctx.lineWidth = 5; ellipse(x + 170 - 41, yy + 180 - 17, 24, 22); ctx.stroke(); }
      });
      if (s > 2.6) text('Da guckt GRÜNE Wolle raus! 😳', W / 2, 105, 30, F.kruemel);
    } }, toene: [[0.2, () => sound.pling()], [1.2, KLICK], [2.4, () => BUMM()]] },
    { szene: { dauer: 3.0, harterSchnitt: true, malen(s) {   // Alle stimmen für Krümel
      trRaum('#2a1c40', '#140c24');
      text('Wer ist der Wolf?', W / 2, 84, 26, '#ffd166');
      const st = Math.floor(vPhase(s, 0.2, 1.4) * 4.99);
      karte(70, 150, 'Lotte', F.lotte); karte(270, 150, 'Bolle', F.bolle); karte(470, 150, 'Krümel', F.kruemel, { stimmen: st, rot: s > 1.6, leuchten: true });
      karte(670, 150, 'Socke', F.socke); karte(370, 300, 'Wolke', F.wolke, { tot: true });
      if (s > 1.6) text('😳', 640, 230, 40, '#fff', 'center', false);
    } }, toene: [[0.3, () => sound.klack()], [0.6, () => sound.klack()], [0.9, () => sound.klack()], [1.2, () => sound.klack()], [1.6, () => BUMM()]] },
    { szene: { dauer: 4.2, harterSchnitt: true, malen(s) {   // Krümel fliegt vom Hof!
      himmel(0.75); zaun(400);
      const k = vPhase(s, 0.6, 2.6), x = vMisch(250, 900, k), y = 470 - Math.sin(k * Math.PI) * 330;
      ctx.save(); ctx.translate(x, y); ctx.rotate(k * 12); trSchaf(0, 0, F.kruemel, 1.4 * (1 - k * 0.6)); ctx.restore();
      [F.lotte, F.bolle, F.socke].forEach((f, j) => trSchaf(120 + j * 90, 500, f, 1.1, 1));
      if (s > 2.8) trailerTitel('Krümel war der VERKLEIDUNGS-WOLF 🎭🐺', 170, s - 2.8, 30, '#ffffff');
    } }, toene: [[0.6, () => rauschen(1.5, 300, 2500, 0.3)], [2.6, () => ton(900, 0, 0.6, 'sine', 0.12, 200)], [2.8, () => BUMM()]] },
    { szene: { dauer: 3.2, harterSchnitt: true, malen(s) {   // Die Schafe gewinnen!
      himmel(0.6);
      for (let i = 0; i < 40; i++) { ctx.fillStyle = ['#ff6b6b', '#ffd166', '#4ade80', '#6fe3ff', '#c9a0ff'][i % 5]; ctx.fillRect((i * 131 + Math.sin(zeit + i) * 30) % W, ((zeit * 140 + i * 47) % (H + 40)) - 20, 8, 12); }
      [[F.lotte, 260], [F.bolle, 420], [F.socke, 580]].forEach(([f, x], j) => trSchaf(x, 470 - Math.abs(Math.sin(zeit * 7 + j)) * 30, f, 1.5, 1));
      ctx.globalAlpha = 0.5; trSchaf(740, 400 + Math.sin(zeit * 3) * 10, F.wolke, 1.3, -1, false, true); ctx.globalAlpha = 1;   // Wolke jubelt als Geist mit
      vKamera(470, 440, 1.0);
      const k = huepfRein(vPhase(s, 0.1, 0.5)); ctx.save(); ctx.translate(W / 2, 170); ctx.scale(k, k); text('🐑 SCHAFE GEWINNEN! 🎉', 0, 0, 54, '#4ade80'); ctx.restore();
    } }, toene: [[0.1, () => sound.geschafft()], ...melodie(0.4, [523, 659, 784, 1047, 784, 1047], 0.18, 'square', 0.05)] },

    // ---------- Ende ----------
    { szene: { dauer: 5.2, logo: true, malen(s) {
      nachtWiese(0.1); vLichterkette(140); vFeuer(W / 2, 470, 1.0);
      ctx.fillStyle = 'rgba(20,8,40,0.5)'; ctx.fillRect(0, 0, W, H);
      if (s < 0.3) { ctx.fillStyle = `rgba(255,255,255,${0.8 * (1 - s / 0.3)})`; ctx.fillRect(0, 0, W, H); }
      const k = huepfRein(Math.min(1, s / 0.4));
      ctx.save(); ctx.translate(W / 2, 135); ctx.scale(k, k); ctx.shadowColor = '#000'; ctx.shadowOffsetY = 5; text('🐺 WOLF IM SCHAFSPELZ 🐑', 0, 0, 46, '#ffd166'); ctx.restore();
      if (s > 0.5) { const k2 = huepfRein(Math.min(1, (s - 0.5) / 0.4)); ctx.save(); ctx.translate(W / 2, 220); ctx.rotate(-0.04); ctx.scale(k2, k2); text('NEUE ROLLEN', 0, 0, 58, '#ffffff'); ctx.restore(); }
      [['angsthase', '😱'], ['verkleider', '🎭'], ['fotograf', '📸']].forEach(([r, e], i) => {
        const k3 = huepfRein(vPhase(s, 1.0 + i * 0.25, 1.4 + i * 0.25)); if (k3 <= 0) return;
        ctx.save(); ctx.translate(W / 2 - 230 + i * 230, 330); ctx.scale(k3, k3);
        ctx.fillStyle = rollenFarbe(r); ellipse(0, 0, 48, 48); ctx.fill(); text(e, 0, 4, 48, '#fff', 'center', false);
        text(ROLLEN[r].name, 0, 70, 20, '#ffffff'); ctx.restore();
      });
      if (s > 2.0) { ctx.save(); ctx.translate(W / 2, 470); ctx.rotate(-0.05); const p = 1 + Math.sin(zeit * 6) * 0.04; ctx.scale(p, p); text('JETZT SPIELEN!', 0, 0, 48, '#ffd166'); ctx.restore(); }
    } }, toene: [[0, TRAILER_FINALE(131)], ...melodie(1.0, [523, 659, 784], 0.25, 'square', 0.05), ...melodie(2.0, [523, 659, 784, 1047], 0.12, 'square', 0.05)] },
  ];
  const { szenen, musik } = trBaue(teile);
  VIDEOS.matchTrailer = { titel: '🎥 3 neue Rollen – das Match', trailer: true, szenen, musik };
})();
