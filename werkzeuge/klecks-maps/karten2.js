// 🗺️ v2 der Farbschlacht-Karten (Wunsch 2026-12-27: mehr Verstecke, mehr Höhe, mehr Deko) = v1 + das hier.
// Nur das Viertel oben links wird gezeichnet: unten (y) und rechts (x) wird gespiegelt.
(function (g) {
const RY = { n: 's', s: 'n' };
const vier = l => l.flatMap(e => { const y2 = 1000 - e[1] - e[3]; if (Math.abs(y2 - e[1]) < 1) return [e]; const k = [...e]; k[1] = y2; if (RY[k[5]]) k[5] = RY[k[5]]; return [e, k]; });
const MEHR = {
  farbhafen: { idee2: 'Erhöhtes Vorder- und Achterdeck, Lade-Türme an der Seite, viele Kisten',
    waende: [[310, 300, 36, 36], [560, 190, 30, 40], [450, 482, 36, 36], [715, 380, 34, 34], [540, 380, 30, 34]],
    stufen: [[690, 170, 220, 50, 80, null, false], [770, 220, 60, 60, 80, 'n', false], [455, 250, 60, 110, 60], [455, 360, 60, 70, 60, 'n'], [770, 370, 60, 70, 95, 's', false]] },
  skatepark: { idee2: 'Zwei hohe Sprung-Türme über der Bowl, Podien an den Seiten',
    waende: [[500, 350, 30, 50], [640, 150, 60, 24], [250, 110, 30, 60], [700, 415, 26, 36], [480, 420, 40, 24]],
    stufen: [[740, 230, 120, 50, 90, null, false], [670, 233, 70, 46, 90, 'o'], [300, 280, 90, 80, 60], [390, 290, 70, 60, 60, 'w']] },
  dschungel: { idee2: 'Zweiter Stock am Riesenbaum und Holzstege von den Baumhäusern zur Mitte',
    waende: [[430, 370, 30, 60], [600, 270, 60, 30], [250, 300, 30, 50], [440, 250, 50, 26]],
    stufen: [[720, 370, 160, 50, 85, null, false], [670, 372, 50, 46, 85, 'o'], [590, 110, 130, 40, 70]] },
  eispalast: { idee2: 'Ein Wehrgang innen auf der Schlossmauer: von dort schießt man über die Mauer',
    waende: [[440, 220, 40, 40], [440, 430, 30, 50], [530, 410, 28, 50], [690, 372, 40, 28], [760, 150, 80, 28, false], [290, 270, 40, 40]],
    stufen: [[618, 278, 112, 44, 80], [618, 322, 44, 70, 80, 'n'], [500, 90, 50, 40, 100]] },
  wueste: { idee2: 'Vier Ruinen-Türme um die Pyramide und eine alte Mauer zum Drüberlaufen',
    waende: [[290, 250, 40, 60], [380, 390, 36, 50], [660, 170, 50, 30], [430, 200, 50, 26], [640, 340, 30, 30]],
    stufen: [[520, 330, 70, 70, 75], [450, 335, 70, 60, 75, 'o'], [620, 60, 120, 50, 60], [740, 62, 60, 46, 60, 'w'], [765, 376, 70, 64, 90, 's', false]] },
  vulkan: { idee2: 'Vier hohe Kanzeln am Krater-Rand und Felsterrassen mit Rampen',
    waende: [[540, 385, 34, 40], [680, 190, 40, 40], [280, 240, 40, 36], [525, 200, 30, 50], [390, 445, 36, 40]],
    stufen: [[620, 310, 90, 60, 90], [710, 312, 50, 50, 90, 'w'], [420, 270, 80, 80, 65], [420, 350, 55, 70, 65, 'n'], [350, 100, 70, 60, 55, 'w']] },
  bahnhof: { idee2: 'Stellwerk-Türme und eine zweite Etage auf dem Mittel-Bahnsteig',
    waende: [[450, 330, 50, 40], [470, 425, 36, 40], [290, 250, 40, 50], [600, 320, 50, 40], [530, 262, 60, 28]],
    stufen: [[440, 60, 70, 80, 80], [440, 140, 50, 90, 80, 'n'], [670, 400, 70, 60, 75], [600, 405, 70, 50, 75, 'o']] },
};
g.NEUE_KARTEN2 = {};
for (const [id, m] of Object.entries(MEHR)) { const a = g.NEUE_KARTEN[id]; g.NEUE_KARTEN2[id] = { ...a, idee: a.idee + ' · ' + m.idee2, waende: [...a.waende, ...vier(m.waende)], stufen: [...a.stufen, ...vier(m.stufen)] }; }
})(typeof window !== 'undefined' ? window : globalThis);
