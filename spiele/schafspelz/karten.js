// 🗺️ Die Karten für "Wolf im Schafspelz"
//
// Jede Karte hat 6 Orte. Jeder Ort hat ein Mini-Spiel:
//   'heu'    = auf Sachen klicken
//   'kurbel' = Kurbel im Kreis drehen
//   'eimer'  = Eimer füllen und im grünen Bereich loslassen
//   'wolle'  = Wollknäuel in den Korb ziehen
//   'blumen' = Blumen gießen
//   'zaun'   = Nägel reinhauen
//
// ✨ "beweis: true" = Beweis-Aufgabe! Wenn ein Schaf sie schafft, leuchtet es hell auf
//   und alle in der Nähe sehen: Das ist ein echtes Schaf! (Wölfe können sie nicht machen.)
//
// "bild" sagt, wie der Ort aussieht:
//   'stall', 'muehle', 'teich', 'scheune', 'wiese', 'garten',
//   'krippe', 'iglu', 'glashaus', 'brunnen', 'leuchtturm', 'boot',
//   Raumschiff: 'kantine', 'reaktor', 'tank', 'fracht', 'kuppel', 'cockpit'
//   Vulkaninsel: 'vulkan', 'quelle', 'tempel', 'bruecke'
// Mit "farben" kannst du bei manchen Bildern die Farben ändern.
//
// "gruben" sind die Löcher, durch die nur Wölfe schleichen können.
// Sie sind der Reihe nach verbunden (die letzte führt wieder zur ersten).
// "himmel" sind die Farben vom Himmel in der Cutscene (oben, unten).
// "weltall: true" = Raumschiff! Gruben sind dann Lüftungsschächte und
// wer rausgewählt wird, fliegt durch die Luftschleuse ins All.
// "rauswurf" = So wird ein Schaf beim Herden-Treffen rausgeworfen:
//   'katapult', 'schlitten', 'floss', 'schleuse', 'lava' oder 'blase' (🌊 in einer Luftblase nach oben!) (ohne: einfach durchs Gatter weg)
// rand: 'zaun', 'meer', 'all' (Raumschiff-Wand), 'lava' (ein Lava-Meer rundherum!) oder 'tiefsee' (Station am Meeresgrund)
// "woerter" tauscht Wörter im Spiel aus (z. B. 'Grube' → 'Schacht').
// "waende" sind Rechtecke, durch die keiner durchlaufen kann: { x, y, b (Breite), h (Höhe) }.
//   Damit baut man Räume und Gänge! (Die Computer-Schafe finden den Weg dann selbst.)
//
// Die Welt ist 1800 breit und 1300 hoch – außer die Karte sagt mit "breite" und "hoehe" etwas anderes!
// "wandStil: 'burg'" = Steinmauern mit Zinnen, 'glas' = Glasröhren mit Wasser und Fischen (sonst Raumschiff-Wände).
// "boeden" = andersfarbige Bodenstücke (Rasen im Burghof usw.): { x, y, b, h, f }.
// "wandStil: 'hecke'" = grüne Hecken (draußen). "wege" = Sandwege als Linien [[x, y], [x, y], ...] (nur zum Anschauen).
// "wandStil: 'vulkan'" = Basaltfelsen mit glühenden Rissen; "wasser: true, lava: true" = Lavafluss (Lücken werden Steinbrücken).
// "wandStil: 'raumschiff'" = Raumschiff-Wände mit Platten, Rohren, Warnstreifen und Blinklichtern.
// "wandStil: 'insel'" = Felswände; eine Wand mit "wasser: true" ist ein Fluss/Tümpel (man kann drüber gucken, aber nicht durch); Lücken im Fluss werden Holzbrücken.
// "wandStil: 'schnee'" = Schneewälle mit Eiszapfen; eine Wand mit "haus: Farbe" wird ein Haus mit verschneitem Dach.
// "requisiten" = Sachen, die herumstehen: [Art, Anzahl, x0, y0, x1, y1] (heuballen, kuerbis, milchkanne, schubkarre, obstbaum, huhn, heuhaufen, schneemann, schlitten, holzstapel, lampe, weihnachtsbaum).
// Mehr als 6 Orte gehen auch – jedes Schaf bekommt trotzdem nur 5 Aufgaben.

// 🧱 Eine lange Mauer mit Toren (Lücken). senkrecht = von oben nach unten.
function mauerMitToren(senkrecht, pos, dicke, von, bis, tore) {
  const teile = [];
  let start = von;
  for (const [a, b] of [...tore, [bis, bis]]) {
    if (a > start) teile.push(senkrecht ? { x: pos, y: start, b: dicke, h: a - start } : { x: start, y: pos, b: a - start, h: dicke });
    start = b;
  }
  return teile;
}

const KARTEN = [
  {
    // 🌾 v71: Viel größer – 9 Bereiche, getrennt durch Hecken mit Durchgängen, und ein Hecken-Labyrinth bei der Blumenwiese
    name: 'Bauernhof', himmel: ['#3b2a6b', '#ff9a62'], emoji: '🌾', rauswurf: 'katapult',
    boden: '#6abf4b', weg: '#c8a96b', platz: '#d6bb82', rand: 'zaun', deko: 'blumen', wandStil: 'hecke',
    breite: 2700, hoehe: 2000,
    treffpunkt: { x: 1350, y: 1010 },
    laterne: { x: 1620, y: 830 },
    gatter: { x: 2610, y: 1010 },
    boeden: [
      { x: 930, y: 700, b: 840, h: 620, f: '#c9b27c' },    // Hofplatz (festgetretene Erde)
      { x: 0, y: 0, b: 870, h: 640, f: '#b9a35e' },        // Stroh beim Stall
      { x: 1830, y: 1380, b: 870, h: 620, f: '#7a5a3a' },  // Gemüsebeete (dunkle Erde)
      { x: 1830, y: 700, b: 870, h: 620, f: '#5fae43' },   // Obstwiese (sattes Gras)
    ],
    wege: [   // Sandwege (nur zum Anschauen)
      [[1350, 1010], [1350, 380]], [[1350, 1010], [900, 990], [420, 1080]], [[1350, 1010], [1800, 1010], [2250, 1080]], [[1350, 1010], [1350, 1460]],
      [[415, 1080], [415, 670], [430, 380]], [[2235, 1080], [2235, 670], [2260, 400]], [[645, 1080], [645, 1350], [430, 1780]], [[2035, 1080], [2035, 1350], [2260, 1780]],
      [[430, 335], [1350, 335]], [[1350, 265], [2260, 265], [2260, 400]],
    ],
    requisiten: [   // [Art, Anzahl, x0, y0, x1, y1] – werden zufällig in dem Bereich verteilt
      ['heuballen', 5, 60, 60, 860, 630], ['milchkanne', 3, 60, 60, 860, 630], ['schubkarre', 2, 940, 60, 1760, 630],
      ['huhn', 9, 60, 720, 860, 1310], ['heuhaufen', 3, 60, 720, 860, 1310], ['obstbaum', 9, 1850, 720, 2680, 1310],
      ['kuerbis', 10, 1850, 1400, 2680, 1980], ['heuballen', 4, 60, 1400, 860, 1980], ['schubkarre', 1, 60, 1400, 860, 1980],
      ['milchkanne', 2, 940, 720, 1760, 1310], ['heuballen', 3, 940, 720, 1760, 1310], ['huhn', 4, 940, 720, 1760, 1310],
    ],
    gruben: [
      { x: 150, y: 150 }, { x: 1050, y: 560 }, { x: 2600, y: 150 }, { x: 150, y: 1220 }, { x: 1650, y: 1230 },
      { x: 2600, y: 780 }, { x: 760, y: 1900 }, { x: 1700, y: 1460 }, { x: 2580, y: 1900 }, { x: 1040, y: 800 },
    ],
    waende: [
      ...mauerMitToren(true, 870, 60, 0, 2000, [[250, 420], [900, 1080], [1560, 1730]]),     // Hecke links
      ...mauerMitToren(true, 1770, 60, 0, 2000, [[180, 350], [920, 1100], [1650, 1820]]),    // Hecke rechts
      ...mauerMitToren(false, 640, 60, 0, 2700, [[330, 500], [1260, 1440], [2150, 2320]]),   // Hecke oben
      ...mauerMitToren(false, 1320, 60, 0, 2700, [[560, 730], [1260, 1440], [1950, 2120]]),  // Hecke unten
      // 🌀 Hecken-Labyrinth um die Blumenwiese
      { x: 1130, y: 1500, b: 440, h: 45 }, { x: 1120, y: 1620, b: 45, h: 380 }, { x: 1580, y: 1620, b: 45, h: 380 },
      // Kleiner Zaun beim Hühnerhaus und Hecken-Stücke im Obstgarten
      { x: 120, y: 760, b: 40, h: 200 }, { x: 1880, y: 790, b: 220, h: 40 }, { x: 2420, y: 1150, b: 40, h: 170 },
    ],
    orte: [
      { name: 'Stall',        bei: 'beim Stall',          x: 430,  y: 380,  aufgabe: 'Kuh melken',         labelY: -225, spiel: 'melken', bild: 'stall' },
      { name: 'Mühle',        bei: 'bei der Mühle',       x: 1350, y: 380,  aufgabe: 'Korn mahlen',        labelY: -265, spiel: 'kurbel', bild: 'muehle', beweis: true },
      { name: 'Teich',        bei: 'beim Teich',          x: 2260, y: 400,  aufgabe: 'Enten füttern',      labelY: -195, spiel: 'enten',  bild: 'teich' },
      { name: 'Hühnerhaus',   bei: 'beim Hühnerhaus',     x: 420,  y: 1080, aufgabe: 'Eier einsammeln',    labelY: -215, spiel: 'eier',   bild: 'huehnerhaus' },
      { name: 'Obstgarten',   bei: 'im Obstgarten',       x: 2250, y: 1080, aufgabe: 'Zaun reparieren',    labelY: -215, spiel: 'zaun',   bild: 'obstgarten' },
      { name: 'Scheune',      bei: 'bei der Scheune',     x: 430,  y: 1780, aufgabe: 'Heu fressen',        labelY: -255, spiel: 'heu',    bild: 'scheune' },
      { name: 'Blumenwiese',  bei: 'auf der Blumenwiese', x: 1350, y: 1830, aufgabe: 'Bienen heimbringen', labelY: -145, spiel: 'bienen', bild: 'wiese' },
      { name: 'Gemüsegarten', bei: 'im Gemüsegarten',     x: 2260, y: 1780, aufgabe: 'Karotten ziehen',    labelY: -200, spiel: 'ruebe',  bild: 'garten' },
    ],
  },
  {
    // ❄️ v74: Ein richtiges Dorf! Häuser (haus: Farbe) und Schneewälle trennen 9 Bereiche, dazwischen Gassen.
    name: 'Winterdorf', miniFarbe: '#eef6ff', himmel: ['#0f1a33', '#5a76a8'], emoji: '❄️', rauswurf: 'schlitten',
    boden: '#eef4fa', weg: '#b8c7d6', platz: '#d5e1ec', rand: 'zaun', deko: 'tannen', schnee: true, wandStil: 'schnee',
    breite: 2700, hoehe: 2000,
    treffpunkt: { x: 1350, y: 1010 },
    laterne: { x: 1600, y: 850 },
    gatter: { x: 2610, y: 1010 },
    boeden: [
      { x: 970, y: 700, b: 760, h: 640, f: '#dfe8f1' },    // Dorfplatz (festgetretener Schnee)
      { x: 1910, y: 0, b: 790, h: 590, f: '#cfe6f5' },     // Zugefrorener See
    ],
    wege: [   // Geräumte Wege
      [[1350, 1010], [1350, 330]], [[1350, 1010], [380, 1005], [380, 1080]], [[1350, 1010], [2300, 1005], [2300, 1080]], [[1350, 1010], [1350, 1780]],
      [[880, 315], [380, 315], [380, 420]], [[880, 315], [1350, 315]], [[1820, 315], [2300, 315], [2300, 420]], [[1350, 315], [1820, 315]],
      [[880, 1635], [400, 1635], [400, 1760]], [[880, 1635], [1350, 1635]], [[1820, 1735], [2300, 1735]], [[1350, 1735], [1820, 1735]],
      [[385, 590], [385, 760]], [[2315, 590], [2315, 760]], [[405, 1290], [405, 1450]], [[2295, 1290], [2295, 1450]],
    ],
    requisiten: [
      ['weihnachtsbaum', 1, 1050, 760, 1200, 860], ['lampe', 4, 990, 720, 1710, 1320], ['schlitten', 2, 990, 720, 1710, 1320],
      ['schneemann', 3, 40, 40, 780, 580], ['holzstapel', 3, 40, 760, 780, 1280], ['lampe', 2, 40, 760, 780, 1280],
      ['schneemann', 2, 1930, 40, 2680, 570], ['schlitten', 2, 1930, 40, 2680, 570], ['lampe', 3, 1930, 760, 2680, 1280],
      ['schneemann', 3, 40, 1460, 780, 1980], ['holzstapel', 2, 990, 1420, 1710, 1980], ['schlitten', 2, 1930, 1460, 2680, 1980], ['lampe', 3, 980, 40, 1720, 600],
    ],
    gruben: [
      { x: 150, y: 150 }, { x: 1050, y: 560 }, { x: 2600, y: 150 }, { x: 150, y: 1200 }, { x: 1650, y: 1220 },
      { x: 2600, y: 790 }, { x: 680, y: 1900 }, { x: 1650, y: 1480 }, { x: 2580, y: 1900 }, { x: 1040, y: 800 },
    ],
    waende: [
      // 🏠 Häuser und Schneewälle zwischen links und Mitte
      { x: 790, y: 40, b: 180, h: 190, haus: '#b5533c' }, { x: 790, y: 400, b: 180, h: 230, haus: '#3c6e9e' }, { x: 850, y: 630, b: 60, h: 290 },
      { x: 790, y: 1090, b: 180, h: 230, haus: '#6b8f3c' }, { x: 850, y: 1320, b: 60, h: 230 }, { x: 790, y: 1720, b: 180, h: 230, haus: '#9e3c6e' },
      // … zwischen Mitte und rechts
      { x: 1730, y: 40, b: 180, h: 190, haus: '#3c9e8a' }, { x: 1730, y: 400, b: 180, h: 230, haus: '#c78a2e' }, { x: 1790, y: 630, b: 60, h: 290 },
      { x: 1730, y: 1090, b: 180, h: 230, haus: '#8a4fb5' }, { x: 1790, y: 1320, b: 60, h: 230 }, { x: 1730, y: 1720, b: 180, h: 230, haus: '#b5533c' },
      // … oben/Mitte
      { x: 0, y: 640, b: 300, h: 60 }, { x: 470, y: 590, b: 320, h: 150, haus: '#d9a441' },
      { x: 970, y: 640, b: 290, h: 60 }, { x: 1440, y: 640, b: 290, h: 60 },
      { x: 1910, y: 590, b: 320, h: 150, haus: '#4f7fbf' }, { x: 2400, y: 640, b: 300, h: 60 },
      // … Mitte/unten
      { x: 0, y: 1290, b: 320, h: 150, haus: '#c0563a' }, { x: 490, y: 1340, b: 300, h: 60 },
      { x: 970, y: 1340, b: 290, h: 60 }, { x: 1440, y: 1340, b: 290, h: 60 },
      { x: 1910, y: 1340, b: 300, h: 60 }, { x: 2380, y: 1290, b: 320, h: 150, haus: '#5e9e4f' },
    ],
    orte: [
      { name: 'Futterkrippe',      bei: 'bei der Futterkrippe',   x: 380,  y: 420,  aufgabe: 'Futter auftauen',     labelY: -175, spiel: 'auftauen',   bild: 'krippe' },
      { balken: 'Mehl 🌾', name: 'Windrad', bei: 'beim Windrad',  x: 1350, y: 330,  aufgabe: 'Korn mahlen',         labelY: -265, spiel: 'kurbel',     bild: 'muehle', beweis: true },
      { name: 'Eisloch',           bei: 'beim Eisloch',           x: 2300, y: 420,  aufgabe: 'Fische angeln',       labelY: -195, spiel: 'angeln',     bild: 'teich', farben: ['#7fb8d8', '#bfe3f5'] },
      { name: 'Holzhütte',         bei: 'bei der Holzhütte',      x: 380,  y: 1080, aufgabe: 'Hütte reparieren',    labelY: -230, spiel: 'zaun',       bild: 'holzhuette' },
      { name: 'Weihnachtsmarkt',   bei: 'am Weihnachtsmarkt',     x: 2300, y: 1080, aufgabe: 'Punsch einschenken',  labelY: -215, spiel: 'eimer',      bild: 'marktstand' },
      { name: 'Iglu',              bei: 'beim Iglu',              x: 400,  y: 1780, aufgabe: 'Schneemann bauen',    labelY: -165, spiel: 'schneemann', bild: 'iglu' },
      { name: 'Gewächshaus',       bei: 'im Gewächshaus',         x: 1350, y: 1800, aufgabe: 'Fenster freikratzen', labelY: -225, spiel: 'kratzen',    bild: 'glashaus' },
      { name: 'Schlittenschuppen', bei: 'beim Schlittenschuppen', x: 2300, y: 1780, aufgabe: 'Schnee schaufeln',    labelY: -255, spiel: 'schaufeln',  bild: 'scheune', farben: ['#6b4f3a', '#ffffff'] },
    ],
  },
  {
    // 🏝️ v75: Große Insel! Ein Fluss (wasser: true, mit Holzbrücken) und Felswände teilen sie in 9 Bereiche.
    name: 'Schafsinsel', miniFarbe: '#fff4dc', himmel: ['#2a3f7a', '#ffb36b'], emoji: '🏝️', rauswurf: 'floss',
    boden: '#f0d9a0', weg: '#e3c98e', platz: '#e6cc90', rand: 'meer', deko: 'palmen', wandStil: 'insel',
    breite: 2700, hoehe: 2000,
    treffpunkt: { x: 1350, y: 1010 },
    laterne: { x: 1600, y: 850 },
    gatter: { x: 2610, y: 1010 },
    boeden: [
      { x: 940, y: 1380, b: 830, h: 580, f: '#cfdc98' },   // Palmengarten (Gras)
      { x: 60, y: 60, b: 810, h: 580, f: '#ead39a' },
    ],
    wege: [
      [[1350, 1010], [1350, 330]], [[1350, 1010], [400, 1005], [400, 1100]], [[1350, 1010], [2300, 1005], [2300, 1100]], [[1350, 1010], [1350, 1400], [1060, 1460], [1060, 1640], [1350, 1700]],
      [[880, 335], [420, 335], [420, 420]], [[880, 335], [1350, 335]], [[1820, 265], [2270, 265], [2270, 420]], [[1350, 265], [1820, 265]],
      [[880, 1680], [420, 1680], [420, 1760]], [[880, 1680], [1060, 1680]], [[1820, 1735], [2270, 1735]], [[1350, 1735], [1820, 1735]],
      [[420, 590], [420, 760]], [[2270, 590], [2270, 760]], [[645, 1290], [645, 1450]], [[2035, 1290], [2035, 1450]],
    ],
    requisiten: [
      ['sonnenschirm', 3, 990, 730, 1710, 1300], ['sandburg', 2, 990, 730, 1710, 1300], ['krabbe', 4, 60, 60, 860, 600],
      ['schatzkiste', 2, 60, 760, 860, 1300], ['krabbe', 3, 60, 760, 860, 1300], ['kokosnuesse', 3, 1860, 760, 2650, 1300],
      ['sonnenschirm', 2, 1860, 60, 2650, 600], ['krabbe', 3, 1860, 1420, 2650, 1950], ['sandburg', 2, 60, 1420, 860, 1950],
      ['kokosnuesse', 3, 980, 1420, 1720, 1950], ['sonnenschirm', 2, 60, 1420, 860, 1950], ['schatzkiste', 1, 980, 60, 1720, 600],
    ],
    gruben: [
      { x: 150, y: 150 }, { x: 1050, y: 520 }, { x: 2600, y: 150 }, { x: 150, y: 1220 }, { x: 1650, y: 1220 },
      { x: 2600, y: 820 }, { x: 680, y: 1900 }, { x: 1680, y: 1500 }, { x: 2580, y: 1900 }, { x: 1040, y: 820 },
    ],
    waende: [
      // 🌊 Der Fluss quer über die Insel (Brücken bei x 330–510, 1260–1440, 2180–2360)
      ...mauerMitToren(false, 640, 80, 0, 2700, [[330, 510], [1260, 1440], [2180, 2360]]).map(w => ({ ...w, wasser: true })),
      // 🪨 Felswände
      ...mauerMitToren(true, 870, 70, 60, 640, [[250, 420]]), ...mauerMitToren(true, 870, 70, 720, 1940, [[920, 1100], [1580, 1760]]),
      ...mauerMitToren(true, 1770, 70, 60, 640, [[180, 350]]), ...mauerMitToren(true, 1770, 70, 720, 1940, [[920, 1100], [1650, 1820]]),
      ...mauerMitToren(false, 1330, 60, 60, 870, [[560, 730]]), ...mauerMitToren(false, 1330, 60, 940, 1770, [[1260, 1440]]), ...mauerMitToren(false, 1330, 60, 1840, 2640, [[1950, 2120]]),
      // 🐠 Gezeitentümpel vor dem Palmengarten und ein paar Felsbrocken
      { x: 1130, y: 1480, b: 440, h: 100, wasser: true },
      { x: 120, y: 820, b: 50, h: 180 }, { x: 1880, y: 840, b: 200, h: 50 }, { x: 2430, y: 1150, b: 50, h: 150 }, { x: 1980, y: 420, b: 160, h: 50 },
    ],
    orte: [
      { name: 'Fischerhütte', bei: 'bei der Fischerhütte', x: 420,  y: 420,  aufgabe: 'Krebse verscheuchen', labelY: -225, spiel: 'krebse',    bild: 'stall', farben: ['#3a8fb7', '#1f5f7a'] },
      { name: 'Brunnen',      bei: 'beim Brunnen',         x: 1350, y: 330,  aufgabe: 'Eimer hochziehen', labelY: -205, spiel: 'seil',  bild: 'brunnen' },
      { balken: 'Licht 💡', name: 'Leuchtturm',   bei: 'beim Leuchtturm',      x: 2270, y: 420,  aufgabe: 'Licht kurbeln',   labelY: -290, spiel: 'kurbel', bild: 'leuchtturm', beweis: true },
      { name: 'Piratenwrack', bei: 'beim Piratenwrack',    x: 400,  y: 1100, aufgabe: 'Kisten sortieren', labelY: -230, spiel: 'sortieren', bild: 'wrack' },
      { name: 'Bananenstand', bei: 'am Bananenstand',      x: 2300, y: 1100, aufgabe: 'Bananen fangen',   labelY: -215, spiel: 'fangen',    bild: 'bananen' },
      { name: 'Muschelmarkt', bei: 'auf dem Muschelmarkt', x: 420,  y: 1780, aufgabe: 'Muschel-Memory',   labelY: -255, spiel: 'memory',  bild: 'scheune', farben: ['#e67e22', '#c0392b'] },
      { name: 'Palmengarten', bei: 'im Palmengarten',      x: 1350, y: 1800, aufgabe: 'Schildkröten beschützen', labelY: -145, spiel: 'schildkroeten', bild: 'wiese' },
      { name: 'Bootssteg',    bei: 'am Bootssteg',         x: 2270, y: 1780, aufgabe: 'Boot ausschöpfen', labelY: -245, spiel: 'schoepfen',   bild: 'boot' },
    ],
  },
  {
    // 🚀 v76: Ein großes Raumschiff mit 9 Räumen! Dicke Wände mit Schiebetüren, jeder Raum hat seinen eigenen Boden.
    name: 'Spaceship Mäh', miniFarbe: '#e3e8f0', himmel: ['#05060f', '#1b2350'], emoji: '🚀', rauswurf: 'schleuse',
    boden: '#5b6474', weg: '#3a4150', platz: '#7c8798', rand: 'all', deko: 'raumschiff', weltall: true, wandStil: 'raumschiff',
    breite: 2700, hoehe: 2000,
    treffpunkt: { x: 1350, y: 1000 },
    laterne: { x: 1620, y: 850 },
    gatter: { x: 2560, y: 1000 },
    boeden: [   // Jeder Raum hat seinen eigenen Boden
      { x: 40, y: 40, b: 800, h: 560, f: '#6b6458' },     // Kantine
      { x: 930, y: 40, b: 840, h: 560, f: '#4f5a6e' },    // Reaktor
      { x: 1860, y: 40, b: 800, h: 560, f: '#4d6470' },   // Wassertank
      { x: 40, y: 690, b: 800, h: 620, f: '#5e5a50' },    // Frachtraum
      { x: 930, y: 690, b: 840, h: 620, f: '#636d80' },   // Brücke (Mitte)
      { x: 1860, y: 690, b: 800, h: 620, f: '#4f6670' },  // Lebenserhaltung
      { x: 40, y: 1400, b: 800, h: 560, f: '#4f6650' },   // Weltraumgarten
      { x: 930, y: 1400, b: 840, h: 560, f: '#3f4660' },  // Sternwarte
      { x: 1860, y: 1400, b: 800, h: 560, f: '#5a5470' },  // Cockpit
    ],
    requisiten: [
      ['konsole', 3, 960, 720, 1740, 1280], ['putzroboter', 2, 960, 720, 1740, 1280], ['raumanzug', 3, 60, 720, 810, 1280],
      ['gasflaschen', 2, 1890, 720, 2640, 1280], ['konsole', 2, 1890, 1420, 2640, 1940], ['konsole', 2, 960, 60, 1740, 580],
      ['putzroboter', 1, 60, 60, 810, 580], ['gasflaschen', 2, 1890, 60, 2640, 580], ['raumanzug', 2, 960, 1420, 1740, 1940],
      ['putzroboter', 1, 60, 1420, 810, 1940], ['konsole', 1, 60, 720, 810, 1280],
    ],
    // Lüftungsschächte: alle direkt an den Wänden (wand: 'oben' = die Wand ist darüber, 'unten' = die Wand ist darunter)
    gruben: [
      { x: 150, y: 572, wand: 'unten' }, { x: 1080, y: 572, wand: 'unten' }, { x: 2520, y: 572, wand: 'unten' },
      { x: 650, y: 718, wand: 'oben' }, { x: 1640, y: 718, wand: 'oben' }, { x: 2060, y: 718, wand: 'oben' },
      { x: 150, y: 1282, wand: 'unten' }, { x: 1100, y: 1282, wand: 'unten' }, { x: 2520, y: 1282, wand: 'unten' },
      { x: 680, y: 1428, wand: 'oben' }, { x: 1620, y: 1428, wand: 'oben' }, { x: 2060, y: 1428, wand: 'oben' },
    ],
    // 🧱 3 × 3 Räume. Dicke Wände (90) mit Türen; in der Brücke (Mitte) ist die Glocke.
    waende: [
      ...mauerMitToren(true, 840, 90, 0, 2000, [[230, 400], [920, 1090], [1600, 1770]]),
      ...mauerMitToren(true, 1770, 90, 0, 2000, [[230, 400], [920, 1090], [1600, 1770]]),
      ...mauerMitToren(false, 600, 90, 0, 840, [[330, 500]]), ...mauerMitToren(false, 600, 90, 930, 1770, [[1265, 1435]]), ...mauerMitToren(false, 600, 90, 1860, 2700, [[2200, 2370]]),
      ...mauerMitToren(false, 1310, 90, 0, 840, [[330, 500]]), ...mauerMitToren(false, 1310, 90, 930, 1770, [[1265, 1435]]), ...mauerMitToren(false, 1310, 90, 1860, 2700, [[2200, 2370]]),
      // Kleine Trennwände in den Räumen (damit es nicht so offen ist)
      { x: 300, y: 860, b: 300, h: 60 }, { x: 2160, y: 860, b: 60, h: 260 }, { x: 1100, y: 1560, b: 60, h: 220 }, { x: 1540, y: 1560, b: 60, h: 220 },
      { x: 2000, y: 200, b: 60, h: 220 }, { x: 600, y: 160, b: 60, h: 200 },
    ],
    woerter: [
      ['Die Herde ist durchs offene Gatter weggelaufen!', 'Die Herde ist durch die offene Luftschleuse ins All geflogen!'],
      ['vom Hof gejagt', 'aus dem Raumschiff geworfen'], ['den Hof verlassen', 'das Raumschiff verlassen'], ['Der Hof ist sicher', 'Das Raumschiff ist sicher'],
      ['in die Grube', 'in den Schacht'], ['In die Grube', 'In den Schacht'], ['in eine Grube', 'in einen Schacht'],
      ['in der Grube', 'im Schacht'], ['In der Grube', 'Im Schacht'], ['In Gruben', 'In Schächte'], ['in die 🕳️ Gruben', 'in die 🕳️ Schächte'],
      ['Grubensprünge', 'Schachtsprünge'], ['Gruben', 'Schächte'], ['Grube', 'Schacht'],
      ['die Laterne', 'das Licht'], ['Laterne', 'Licht'],
      ['Das Gatter ist offen', 'Die Luftschleuse ist offen'], ['das Gatter', 'die Luftschleuse'], ['Gatter', 'Luftschleuse'],
      ['Der Nebel', 'Der Rauch'], ['Nebel', 'Rauch'],
      ['PLUMPS!', 'KLONK!'],
    ],
    orte: [
      { name: 'Kantine',         bei: 'in der Kantine',       x: 380,  y: 420,  aufgabe: 'Essen aufwärmen',      labelY: -215, spiel: 'mikrowelle',    bild: 'kantine' },
      { name: 'Reaktor',         bei: 'beim Reaktor',         x: 1350, y: 380,  aufgabe: 'Reaktor starten',    labelY: -255, spiel: 'simon', bild: 'reaktor', beweis: true },
      { name: 'Wassertank',      bei: 'beim Wassertank',      x: 2330, y: 420,  aufgabe: 'Rohre verbinden',      labelY: -225, spiel: 'rohre',  bild: 'tank' },
      { name: 'Frachtraum',      bei: 'im Frachtraum',        x: 440,  y: 1160, aufgabe: 'Fracht sortieren',       labelY: -215, spiel: 'sortieren',  bild: 'fracht' },
      { name: 'Lebenserhaltung', bei: 'bei der Lebenserhaltung', x: 2400, y: 1160, aufgabe: 'Sauerstoff pumpen', labelY: -215, spiel: 'sauerstoff', bild: 'sauerstoff' },
      { name: 'Weltraumgarten',  bei: 'im Weltraumgarten',    x: 420,  y: 1800, aufgabe: 'Blumen gießen',        labelY: -205, spiel: 'blumen', bild: 'kuppel' },
      { name: 'Sternwarte',      bei: 'in der Sternwarte',    x: 1350, y: 1820, aufgabe: 'Teleskop ausrichten', labelY: -250, spiel: 'drehen', bild: 'teleskop' },
      { name: 'Cockpit',         bei: 'im Cockpit',           x: 2300, y: 1800, aufgabe: 'Kabel verbinden', labelY: -215, spiel: 'kabel',  bild: 'cockpit' },
    ],
  },
  {
    // 🌋 v77: Große Vulkaninsel! Basaltfelsen mit glühenden Rissen, ein Lavafluss (wasser + lava) mit Steinbrücken.
    name: 'Vulkaninsel', miniFarbe: '#ffeedd', himmel: ['#2a0f1f', '#ff6b3d'], emoji: '🌋', rauswurf: 'lava',
    boden: '#4e7d3a', weg: '#7a6a5c', platz: '#8a7a6a', rand: 'lava', deko: 'dschungel', wandStil: 'vulkan',
    breite: 2700, hoehe: 2000,
    treffpunkt: { x: 1350, y: 1000 },
    laterne: { x: 1600, y: 850 },
    gatter: { x: 2600, y: 1000 },
    boeden: [
      { x: 940, y: 40, b: 830, h: 580, f: '#5a4a40' },   // Asche rund um den Vulkan
      { x: 940, y: 1400, b: 830, h: 560, f: '#3f7330' },  // Dschungelgarten (dunkles Grün)
    ],
    wege: [
      [[1350, 1000], [1350, 380]], [[1350, 1000], [420, 1005], [420, 1080]], [[1350, 1000], [2280, 1005], [2280, 1090]], [[1350, 1000], [1350, 1800]],
      [[880, 335], [420, 335], [420, 420]], [[880, 335], [1350, 335]], [[1820, 265], [2270, 265], [2270, 420]], [[1350, 265], [1820, 265]],
      [[420, 560], [420, 760]], [[2270, 560], [2270, 760]], [[645, 1250], [645, 1460]], [[2035, 1250], [2035, 1460]],
      [[880, 1670], [420, 1670], [420, 1780]], [[880, 1670], [1350, 1670]], [[1820, 1735], [2270, 1735]], [[1350, 1735], [1820, 1735]],
    ],
    requisiten: [
      ['tiki', 3, 60, 700, 840, 1280], ['fackel', 4, 960, 700, 1740, 1280], ['papagei', 2, 1880, 700, 2650, 1280],
      ['fackel', 2, 60, 60, 840, 580], ['papagei', 2, 60, 60, 840, 580], ['tiki', 2, 1880, 60, 2650, 580],
      ['fackel', 2, 60, 1440, 840, 1950], ['papagei', 2, 980, 1440, 1740, 1950], ['tiki', 2, 1880, 1440, 2650, 1950], ['fackel', 2, 1880, 1440, 2650, 1950],
    ],
    // 🕳️ Hier sind die Gruben dunkle Höhlen im Fels
    gruben: [
      { x: 150, y: 150 }, { x: 1050, y: 520 }, { x: 2600, y: 150 }, { x: 150, y: 1220 }, { x: 1650, y: 1220 },
      { x: 2600, y: 800 }, { x: 680, y: 1900 }, { x: 1650, y: 1500 }, { x: 2580, y: 1900 }, { x: 1040, y: 820 },
    ],
    waende: [
      // 🪨 Basaltfelsen
      ...mauerMitToren(false, 620, 60, 0, 2700, [[330, 510], [1260, 1440], [2180, 2360]]),
      ...mauerMitToren(true, 870, 70, 0, 1310, [[250, 420], [920, 1100]]), ...mauerMitToren(true, 870, 70, 1400, 2000, [[1580, 1760]]),
      ...mauerMitToren(true, 1770, 70, 0, 1310, [[180, 350], [920, 1100]]), ...mauerMitToren(true, 1770, 70, 1400, 2000, [[1650, 1820]]),
      // 🔥 Der Lavafluss (Steinbrücken bei x 560–730, 1260–1440, 1950–2120) und ein Lavasee
      ...mauerMitToren(false, 1310, 90, 0, 2700, [[560, 730], [1260, 1440], [1950, 2120]]).map(w => ({ ...w, wasser: true, lava: true })),
      { x: 2330, y: 1450, b: 200, h: 100, wasser: true, lava: true },
      { x: 120, y: 800, b: 50, h: 180 }, { x: 1900, y: 790, b: 180, h: 50 }, { x: 1120, y: 1540, b: 50, h: 180 },
    ],
    woerter: [['Gruben', 'Höhlen'], ['Grube', 'Höhle'], ['Der Hof ist sicher', 'Die Insel ist sicher'], ['vom Hof gejagt', 'in die Lava geworfen']],
    orte: [
      { name: 'Bananenhütte', bei: 'bei der Bananenhütte',  x: 420,  y: 420,  aufgabe: 'Bananen fangen',    labelY: -225, spiel: 'fangen',    bild: 'stall', farben: ['#b07a3a', '#6b8e23'] },
      { balken: 'Druck 🌋', name: 'Vulkan',       bei: 'beim Vulkan',           x: 1350, y: 380,  aufgabe: 'Lava-Ventil drehen', labelY: -270, spiel: 'kurbel', bild: 'vulkan', beweis: true },
      { name: 'Heiße Quelle', bei: 'bei der Heißen Quelle', x: 2270, y: 420,  aufgabe: 'Lava kühlen',       labelY: -210, spiel: 'lava',  bild: 'quelle' },
      { name: 'Tempel',       bei: 'beim Tempel',           x: 420,  y: 1080, aufgabe: 'Tempel-Rätsel',      labelY: -260, spiel: 'drehen',  bild: 'tempel' },
      { name: 'Wasserfall',   bei: 'beim Wasserfall',       x: 2280, y: 1090, aufgabe: 'Wasser holen',       labelY: -260, spiel: 'eimer',   bild: 'wasserfall' },
      { name: 'Ausgrabung',   bei: 'bei der Ausgrabung',    x: 420,  y: 1780, aufgabe: 'Dino-Knochen freihämmern', labelY: -200, spiel: 'schmieden', bild: 'ausgrabung' },
      { name: 'Dschungelgarten', bei: 'im Dschungelgarten', x: 1350, y: 1800, aufgabe: 'Steinturm bauen',    labelY: -145, spiel: 'stapeln', bild: 'wiese' },
      { name: 'Hängebrücke',  bei: 'bei der Hängebrücke',   x: 2270, y: 1780, aufgabe: 'Brücke reparieren',  labelY: -210, spiel: 'bretter',   bild: 'bruecke' },
    ],
  },
  {
    // 🏰 Die riesige Schafsburg: 9 Bereiche, Steinmauern mit Toren, rundherum der Burggraben
    name: 'Schafsburg', miniFarbe: '#efe6d6', himmel: ['#1c1f3a', '#c77dff'], emoji: '🏰', rauswurf: 'katapult',
    boden: '#8f897c', weg: '#a39b8a', platz: '#b8ad94', rand: 'meer', deko: 'burg', wandStil: 'burg',
    breite: 2700, hoehe: 2000,
    treffpunkt: { x: 1350, y: 1010 },
    laterne: { x: 1690, y: 820 },
    gatter: { x: 95, y: 1190 },
    boeden: [
      { x: 885, y: 685, b: 930, h: 630, f: '#6f9e4e' },    // Burghof (Rasen)
      { x: 0, y: 1385, b: 815, h: 615, f: '#62a84a' },     // Burggarten
      { x: 0, y: 0, b: 815, h: 615, f: '#a8936a' },        // Stall (Stroh)
      { x: 1260, y: 140, b: 180, h: 475, f: '#9c2a35' },   // Roter Teppich im Thronsaal
    ],
    // 🕳️ Geheimgänge: Geheimtüren unten an den Burgmauern (wand: 'oben' = Mauer darüber, 'unten' = Mauer darunter)
    gruben: [
      { x: 200, y: 587, wand: 'unten' }, { x: 1580, y: 587, wand: 'unten' }, { x: 2000, y: 587, wand: 'unten' },      // obere Reihe
      { x: 650, y: 713, wand: 'oben' }, { x: 1100, y: 713, wand: 'oben' }, { x: 2550, y: 713, wand: 'oben' },         // mittlere Reihe
      { x: 150, y: 1413, wand: 'oben' }, { x: 1100, y: 1413, wand: 'oben' }, { x: 2550, y: 1413, wand: 'oben' },      // untere Reihe
      { x: 1700, y: 1287, wand: 'unten' },                                                                          // Burghof unten rechts
    ],
    waende: [
      ...mauerMitToren(true, 815, 70, 0, 2000, [[240, 410], [900, 1080], [1600, 1770]]),     // Mauer links
      ...mauerMitToren(true, 1815, 70, 0, 2000, [[380, 550], [880, 1060], [1500, 1670]]),    // Mauer rechts
      ...mauerMitToren(false, 615, 70, 0, 2700, [[300, 470], [1260, 1440], [2120, 2290]]),   // Mauer oben
      ...mauerMitToren(false, 1315, 70, 0, 2700, [[560, 730], [1260, 1440], [1980, 2150]]),  // Mauer unten
      // Säulen im Thronsaal
      { x: 1000, y: 110, b: 50, h: 50 }, { x: 1000, y: 400, b: 50, h: 50 }, { x: 1650, y: 110, b: 50, h: 50 }, { x: 1650, y: 400, b: 50, h: 50 },
      // 🧱 v78: Kleine Mauern in den Bereichen (damit es nicht so offen ist)
      { x: 600, y: 120, b: 40, h: 180 }, { x: 1960, y: 150, b: 40, h: 180 }, { x: 560, y: 760, b: 40, h: 160 }, { x: 1950, y: 760, b: 40, h: 160 },
      { x: 1000, y: 830, b: 40, h: 160 }, { x: 1690, y: 1080, b: 40, h: 160 }, { x: 1050, y: 1500, b: 40, h: 190 }, { x: 1640, y: 1500, b: 40, h: 190 }, { x: 2520, y: 1500, b: 40, h: 170 },
      // 🪷 Seerosenteich im Burggarten
      { x: 90, y: 1460, b: 210, h: 100, wasser: true, seerosen: true },
    ],
    requisiten: [
      ['heuballen', 3, 40, 40, 780, 580], ['schubkarre', 1, 40, 40, 780, 580], ['ruestung', 4, 900, 60, 1800, 580], ['kerzenleuchter', 4, 900, 60, 1800, 580],
      ['banner', 3, 900, 700, 1800, 1290], ['ruestung', 2, 900, 700, 1800, 1290], ['kerzenleuchter', 2, 40, 700, 780, 1290], ['banner', 2, 1900, 40, 2660, 580],
      ['obstbaum', 3, 40, 1420, 780, 1960], ['kerzenleuchter', 2, 900, 1420, 1800, 1960], ['banner', 2, 1900, 1420, 2660, 1960], ['ruestung', 2, 1900, 700, 2660, 1290],
    ],
    woerter: [
      ['vom Hof gejagt', 'von der Burg katapultiert'], ['den Hof verlassen', 'die Burg verlassen'], ['Der Hof ist sicher', 'Die Burg ist sicher'],
      ['in die Grube', 'in den Geheimgang'], ['In die Grube', 'In den Geheimgang'], ['in eine Grube', 'in einen Geheimgang'],
      ['in der Grube', 'im Geheimgang'], ['In der Grube', 'Im Geheimgang'], ['In Gruben', 'In Geheimgänge'], ['in die 🕳️ Gruben', 'in die 🕳️ Geheimgänge'],
      ['Grubensprünge', 'Geheimgang-Sprünge'], ['Gruben', 'Geheimgänge'], ['Grube', 'Geheimgang'],
      ['Das Gatter ist offen', 'Das Burgtor ist offen'], ['das Gatter', 'das Burgtor'], ['Gatter', 'Burgtor'],
    ],
    orte: [
      { name: 'Pferdestall',  bei: 'im Pferdestall',      x: 400,  y: 380,  aufgabe: 'Hufeisen werfen',     labelY: -225, spiel: 'hufeisen',    bild: 'stall', farben: ['#8d6e4c', '#4a3526'] },
      { name: 'Thronsaal',    bei: 'im Thronsaal',        x: 1350, y: 400,  aufgabe: 'Fanfare blasen', labelY: -255, spiel: 'fanfare',  bild: 'thron' },
      { balken: 'Fahne 🏳️', name: 'Burgturm',     bei: 'beim Burgturm',       x: 2280, y: 420,  aufgabe: 'Fahne hochkurbeln',   labelY: -300, spiel: 'kurbel', bild: 'burgturm', beweis: true },
      { name: 'Schmiede',     bei: 'in der Schmiede',     x: 430,  y: 1060, aufgabe: 'Hufeisen schmieden',  labelY: -200, spiel: 'schmieden',   bild: 'schmiede' },
      { name: 'Burgküche',    bei: 'in der Burgküche',    x: 2280, y: 1060, aufgabe: 'Suppe kochen',      labelY: -190, spiel: 'rezept', bild: 'kueche' },
      { name: 'Burggarten',   bei: 'im Burggarten',       x: 430,  y: 1730, aufgabe: 'Rosen gießen',        labelY: -200, spiel: 'blumen', bild: 'garten' },
      { name: 'Webstube',     bei: 'in der Webstube',     x: 1350, y: 1730, aufgabe: 'Teppich weben',       labelY: -255, spiel: 'weben',  bild: 'scheune', farben: ['#7d6b5a', '#4a3b2e'] },
      { name: 'Brunnenhof',   bei: 'im Brunnenhof',       x: 2280, y: 1730, aufgabe: 'Wasser holen',        labelY: -205, spiel: 'eimer',  bild: 'brunnen' },
    ],
  },
  {
    // 🌊 v78: Die große Unterwasser-Station: 9 Räume mit Glasröhren als Wände, draußen schwimmen Fische vorbei!
    name: 'Tiefsee-Station', miniFarbe: '#dff4ff', himmel: ['#020b1f', '#0a4a7a'], emoji: '🌊', rauswurf: 'blase',
    boden: '#4f6b80', weg: '#3a5263', platz: '#6f93aa', rand: 'tiefsee', deko: 'tiefsee', tiefsee: true, wandStil: 'glas',
    breite: 2700, hoehe: 2000,
    treffpunkt: { x: 1350, y: 1000 },
    laterne: { x: 1620, y: 850 },
    gatter: { x: 2600, y: 1000 },
    boeden: [
      { x: 40, y: 40, b: 800, h: 560, f: '#4a6478' }, { x: 910, y: 40, b: 880, h: 560, f: '#4f5f7a' }, { x: 1860, y: 40, b: 800, h: 560, f: '#3f6a7a' },
      { x: 40, y: 680, b: 800, h: 630, f: '#55697a' }, { x: 910, y: 680, b: 880, h: 630, f: '#5a7488' }, { x: 1860, y: 680, b: 800, h: 630, f: '#46705e' },
      { x: 40, y: 1390, b: 800, h: 570, f: '#5c6a74' }, { x: 910, y: 1390, b: 880, h: 570, f: '#4a6680' }, { x: 1860, y: 1390, b: 800, h: 570, f: '#4d5f70' },
    ],
    requisiten: [
      ['taucherhelm', 3, 60, 700, 820, 1290], ['qualle', 3, 930, 700, 1770, 1290], ['anker', 2, 1880, 60, 2650, 580], ['schatzkiste', 2, 60, 1410, 820, 1950],
      ['qualle', 2, 60, 60, 820, 580], ['taucherhelm', 2, 930, 1410, 1770, 1950], ['anker', 1, 60, 1410, 820, 1950], ['qualle', 2, 1880, 1410, 2650, 1950],
      ['schatzkiste', 1, 1880, 700, 2650, 1290], ['qualle', 2, 930, 60, 1770, 580],
    ],
    // 🫧 Blasen-Schächte: alle an den Glaswänden
    gruben: [
      { x: 150, y: 572, wand: 'unten' }, { x: 1080, y: 572, wand: 'unten' }, { x: 2520, y: 572, wand: 'unten' },
      { x: 650, y: 708, wand: 'oben' }, { x: 1640, y: 708, wand: 'oben' }, { x: 2060, y: 708, wand: 'oben' },
      { x: 150, y: 1282, wand: 'unten' }, { x: 1100, y: 1282, wand: 'unten' }, { x: 2520, y: 1282, wand: 'unten' },
      { x: 680, y: 1418, wand: 'oben' }, { x: 1620, y: 1418, wand: 'oben' }, { x: 2060, y: 1418, wand: 'oben' },
    ],
    // 🧱 Glasröhren: 3 × 3 Räume, in der Mitte die Halle mit der Glocke.
    waende: [
      ...mauerMitToren(true, 840, 70, 0, 2000, [[230, 400], [920, 1090], [1600, 1770]]),
      ...mauerMitToren(true, 1790, 70, 0, 2000, [[230, 400], [920, 1090], [1600, 1770]]),
      ...mauerMitToren(false, 600, 80, 0, 840, [[330, 500]]), ...mauerMitToren(false, 600, 80, 910, 1790, [[1265, 1435]]), ...mauerMitToren(false, 600, 80, 1860, 2700, [[2200, 2370]]),
      ...mauerMitToren(false, 1310, 80, 0, 840, [[330, 500]]), ...mauerMitToren(false, 1310, 80, 910, 1790, [[1265, 1435]]), ...mauerMitToren(false, 1310, 80, 1860, 2700, [[2200, 2370]]),
      { x: 300, y: 820, b: 260, h: 50 }, { x: 2140, y: 820, b: 50, h: 200 }, { x: 1080, y: 1520, b: 50, h: 200 }, { x: 1580, y: 1520, b: 50, h: 200 },
      { x: 560, y: 140, b: 50, h: 180 }, { x: 2060, y: 140, b: 50, h: 180 },
    ],
    woerter: [
      ['Die Herde ist durchs offene Gatter weggelaufen!', 'Die Herde ist durch die offene Luftschleuse ins Meer geschwommen!'],
      ['vom Hof gejagt', 'aus der Station geworfen'], ['den Hof verlassen', 'die Station verlassen'], ['Der Hof ist sicher', 'Die Station ist sicher'],
      ['in die Grube', 'in den Schacht'], ['In die Grube', 'In den Schacht'], ['in eine Grube', 'in einen Schacht'],
      ['in der Grube', 'im Schacht'], ['In der Grube', 'Im Schacht'], ['In Gruben', 'In Schächte'], ['in die 🕳️ Gruben', 'in die 🕳️ Schächte'],
      ['Grubensprünge', 'Schachtsprünge'], ['Gruben', 'Schächte'], ['Grube', 'Schacht'],
      ['die Laterne', 'das Licht'], ['Laterne', 'Licht'],
      ['Das Gatter ist offen', 'Die Luftschleuse ist offen'], ['das Gatter', 'die Luftschleuse'], ['Gatter', 'Luftschleuse'],
      ['Der Nebel', 'Die Tintenwolke'], ['Nebel', 'Tinte'],
      ['PLUMPS!', 'BLUBB!'],
    ],
    orte: [
      { name: 'Kommandobrücke', bei: 'auf der Kommandobrücke', x: 420,  y: 420,  aufgabe: 'U-Boot andocken',   labelY: -215, spiel: 'uboot',      bild: 'cockpit' },
      { balken: 'Strom ⚡', name: 'Turbine', bei: 'bei der Turbine', x: 1350, y: 380, aufgabe: 'Turbine ankurbeln', labelY: -255, spiel: 'kurbel', bild: 'reaktor', beweis: true },
      { name: 'Aquarium',       bei: 'beim Aquarium',          x: 2300, y: 420,  aufgabe: 'Muschel-Memory',    labelY: -225, spiel: 'memory',     bild: 'aquarium' },
      { name: 'Forschungslabor', bei: 'im Forschungslabor',    x: 430,  y: 1150, aufgabe: 'Proben merken',     labelY: -215, spiel: 'simon',      bild: 'labor' },
      { name: 'Seegrasfarm',    bei: 'auf der Seegrasfarm',    x: 2330, y: 1150, aufgabe: 'Krebse verscheuchen', labelY: -175, spiel: 'krebse',   bild: 'seegras' },
      { name: 'Muschelbank',    bei: 'bei der Muschelbank',    x: 420,  y: 1800, aufgabe: 'Perlen sammeln',    labelY: -170, spiel: 'perlen',     bild: 'muscheln' },
      { name: 'Sauerstoffraum', bei: 'im Sauerstoffraum',      x: 1350, y: 1820, aufgabe: 'Sauerstoff pumpen', labelY: -215, spiel: 'sauerstoff', bild: 'sauerstoff' },
      { name: 'Pumpenraum',     bei: 'im Pumpenraum',          x: 2280, y: 1800, aufgabe: 'Rohre verbinden',   labelY: -225, spiel: 'rohre',      bild: 'tank' },
    ],
  },
];

// ===== 🧱 v89: Mehr Wände, Ecken und Verstecke (Tobias: "die Maps sind mir zu offen") =====
// Jede Wand: [x, y, Breite, Höhe]. Alle Aufgaben, Türen, Gruben und Sandwege bleiben frei – das ist nachgemessen!
const MEHR_WAENDE = {
  'Bauernhof': [
    [2470, 290, 46, 350], [190, 330, 46, 310], [620, 1730, 250, 46], [170, 1380, 46, 330], [560, 420, 310, 46], [1420, 470, 350, 46],
    [1830, 1820, 290, 46], [1980, 310, 46, 330], [690, 700, 46, 270], [2520, 1500, 46, 250], [2020, 1530, 46, 290], [280, 1810, 46, 190],
    [1070, 400, 170, 46], [1830, 0, 310, 46], [2140, 0, 350, 46], [930, 170, 210, 46], [510, 1130, 46, 190], [1090, 1050, 46, 270],
    [2190, 1500, 330, 46], [2490, 0, 210, 46], [640, 1500, 230, 46], [380, 0, 310, 46], [1560, 160, 210, 46], [110, 0, 270, 46],
    [160, 830, 46, 270], [2320, 700, 46, 130],
  ],
  'Winterdorf': [
    [140, 1440, 48, 310], [2500, 350, 48, 290], [2530, 1440, 48, 290], [1910, 130, 310, 48], [2220, 130, 290, 48], [140, 700, 48, 270],
    [250, 130, 170, 48], [1910, 1790, 290, 48], [420, 130, 250, 48], [970, 1840, 250, 48], [530, 1090, 48, 250], [2050, 1400, 48, 230],
    [1420, 410, 310, 48], [1480, 1810, 250, 48], [120, 280, 48, 190], [970, 420, 290, 48], [1910, 1150, 310, 48], [140, 1750, 48, 130],
    [970, 1150, 210, 48], [2400, 1120, 48, 170], [1090, 1400, 48, 190], [970, 170, 190, 48], [0, 1040, 48, 250], [2050, 740, 48, 210],
    [640, 1760, 150, 48], [640, 740, 48, 190],
  ],
  'Schafsinsel': [
    [540, 430, 330, 50], [1840, 1830, 330, 50], [1440, 380, 330, 50], [2330, 590, 230, 50], [130, 1680, 50, 210], [500, 1130, 190, 50],
    [2480, 240, 50, 130], [140, 290, 50, 170], [1160, 1950, 310, 50], [620, 850, 250, 50], [2480, 1520, 50, 270], [640, 1760, 230, 50],
    [1840, 1150, 330, 50], [410, 0, 290, 50], [120, 0, 290, 50], [130, 1390, 50, 290], [160, 590, 150, 50], [1060, 1060, 50, 270],
    [1470, 1950, 170, 50], [1470, 590, 170, 50], [2150, 0, 190, 50], [940, 160, 210, 50], [2320, 1870, 50, 130], [2340, 0, 250, 50],
    [310, 1950, 210, 50], [620, 1520, 250, 50],
  ],
  'Spaceship Mäh': [
    [530, 1810, 310, 60], [1555, 250, 60, 350], [160, 1400, 60, 350], [1180, 1940, 190, 60], [2500, 1400, 60, 350], [930, 420, 290, 60],
    [930, 0, 350, 60], [1050, 920, 60, 250], [1280, 0, 350, 60], [1595, 960, 60, 350], [1990, 1550, 60, 290], [120, 690, 60, 290],
    [1370, 1940, 270, 60], [120, 980, 60, 190], [2640, 290, 60, 310], [2640, 0, 60, 290], [2170, 0, 190, 60], [640, 1520, 60, 290],
    [630, 1040, 60, 270], [2500, 1750, 60, 130], [160, 1750, 60, 130], [1860, 0, 310, 60], [2390, 690, 60, 150], [1980, 820, 60, 150],
    [110, 220, 60, 210], [2060, 330, 60, 270],
  ],
  'Vulkaninsel': [
    [2490, 270, 50, 350], [540, 1110, 330, 50], [2190, 1950, 190, 50], [0, 1790, 250, 50], [1840, 1120, 310, 50], [1480, 1820, 290, 50],
    [180, 310, 50, 310], [2160, 1400, 210, 50], [2370, 1400, 330, 50], [240, 1400, 350, 50], [520, 0, 350, 50], [1980, 130, 310, 50],
    [170, 0, 350, 50], [1540, 380, 230, 50], [520, 440, 350, 50], [1960, 1950, 230, 50], [130, 1580, 50, 210], [640, 1760, 230, 50],
    [1840, 1540, 230, 50], [1090, 1060, 50, 250], [1070, 1950, 210, 50], [1460, 0, 310, 50], [1150, 0, 310, 50], [630, 680, 50, 250],
    [120, 980, 50, 150], [2030, 350, 50, 270],
  ],
  'Schafsburg': [
    [885, 1820, 330, 44], [640, 1510, 44, 210], [2540, 920, 44, 270], [2050, 1830, 330, 44], [170, 685, 44, 350], [260, 1830, 290, 44],
    [2380, 1830, 210, 44], [2540, 305, 44, 310], [2540, 135, 44, 170], [1505, 1820, 310, 44], [885, 1150, 290, 44], [150, 180, 44, 130],
    [2050, 1500, 44, 330], [525, 430, 290, 44], [1885, 1070, 270, 44], [150, 310, 44, 190], [310, 1125, 44, 190], [1250, 0, 290, 44],
    [480, 1150, 190, 44], [1460, 410, 190, 44], [1010, 450, 250, 44], [110, 1830, 150, 44], [2380, 1105, 44, 210], [1540, 685, 44, 170],
    [1520, 1150, 170, 44], [1050, 140, 44, 310],
  ],
  'Tiefsee-Station': [
    [1060, 860, 52, 270], [2530, 1390, 52, 330], [120, 1510, 52, 230], [1860, 1820, 310, 52], [550, 1810, 290, 52], [2190, 870, 230, 52],
    [172, 1520, 270, 52], [1250, 0, 310, 52], [1570, 1000, 52, 310], [110, 680, 52, 350], [2510, 260, 52, 190], [2530, 1720, 52, 150],
    [1130, 1520, 310, 52], [910, 170, 230, 52], [120, 210, 52, 250], [650, 1040, 52, 270], [2010, 1510, 52, 310], [1555, 310, 52, 290],
    [1070, 222, 52, 230], [1555, 180, 52, 130], [1730, 230, 330, 52], [2510, 130, 52, 130], [150, 0, 250, 52], [120, 1740, 52, 150],
    [1040, 0, 210, 52], [1980, 1080, 52, 230],
  ],
};
for (const k of KARTEN) k.waende.push(...(MEHR_WAENDE[k.name] || []).map(([x, y, b, h]) => ({ x, y, b, h })));
