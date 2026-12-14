// 🎉 KLECKSFEST – hier trägt Claude das Thema ein, das sich das Kind wünscht.
//
// So funktioniert es:
//   id           → Name für dieses Fest. Für ein NEUES Fest immer eine NEUE id nehmen
//                  (z. B. 'fest-2026-12-20') – dann darf jeder neu abstimmen, die Fest-Punkte
//                  fangen bei 0 an und am Ende gibt es eine neue Ergebnis-Show.
//   frage        → die Fest-Frage (steht auf dem Banner in der Stadt)
//   start        → wann das Fest anfängt: 'JJJJ-MM-TTTHH:MM' (deutsche Uhrzeit vom Computer)
//   dauerStunden → wie lange es läuft. Nach der Hälfte kommt der Halbzeit-Bericht
//                  und der 🔺 Dreifarben-Kampf wird freigeschaltet.
//   teams        → genau 3 Teams: name, emoji und farbe (als '#rrggbb')
//
// Kein Fest? Einfach  window.KLECKSFEST = null;  schreiben – dann ist alles wie vorher.
// Zum Testen kann man die Zeit vorspulen: index.html?festVorspulen=12  (= 12 Stunden später)
window.KLECKSFEST = {
  id: 'fest-2026-12-14',
  frage: 'Was ist das beste Essen?',
  start: '2026-12-14T08:00',
  dauerStunden: 24,
  teams: [
    { name: 'Pizza', emoji: '🍕', farbe: '#ff5a36' },
    { name: 'Pommes', emoji: '🍟', farbe: '#ffd23f' },
    { name: 'Nudeln', emoji: '🍝', farbe: '#3fd2ff' },
  ],
};
