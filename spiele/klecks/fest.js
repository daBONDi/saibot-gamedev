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
//   mitternacht  → NUR bei Silvester: Countdown, Uhr und Neujahrs-Feuerwerk zu dieser Zeit
//   feuerwerk    → (bei jedem Team) 'rakete', 'boeller' oder 'wunderkerze'
//
// Kein Fest? Einfach  window.KLECKSFEST = null;  schreiben – dann ist alles wie vorher.
// Zum Testen kann man die Zeit vorspulen: index.html?festVorspulen=12  (= 12 Stunden später)
// Silvester vorher anschauen: index.html?silvester=test  (gleich ist Mitternacht; geht nur vor dem Fest)
window.KLECKSFEST = {
  id: 'fest-silvester-2026',
  frage: 'Was ist das Beste an Silvester?',
  start: '2026-12-31T12:00',
  dauerStunden: 24,   // Halbzeit ist genau um Mitternacht!
  mitternacht: '2027-01-01T00:00',
  teams: [
    { name: 'Raketen', emoji: '🚀', farbe: '#ff3d6e', feuerwerk: 'rakete' },
    { name: 'Böller', emoji: '🧨', farbe: '#2f8bff', feuerwerk: 'boeller' },
    { name: 'Wunderkerzen', emoji: '✨', farbe: '#ffc21f', feuerwerk: 'wunderkerze' },
  ],
};
