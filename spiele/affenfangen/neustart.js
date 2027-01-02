// 🎉 Neueröffnung: Alle fangen einmal ganz von vorne an (läuft pro Gerät genau EIN Mal).
// Muss in spiel.js als ERSTES importiert werden, weil andere Dateien beim Laden schon lesen.
const MERKER = 'affenfangen-neueroeffnung';
const WEG = ['stat', 'behalten', 'bananen', 'besitz', 'ko', 'schuhgeld', 'aufgaben', 'basis', 'speedrun', 'monster', 'waffe'];
try {
  if (!localStorage.getItem(MERKER)) {
    const alt = {};
    for (const k of WEG) { const v = localStorage.getItem('affenfangen-' + k); if (v !== null) alt[k] = v; }
    localStorage.setItem('affenfangen-alt', JSON.stringify(alt));   // Sicherheits-Kopie, das Spiel liest sie nie
    for (const k of WEG) localStorage.removeItem('affenfangen-' + k);
    localStorage.setItem(MERKER, '1');
  }
} catch (e) { /* ohne Speicher gibt es auch nichts zurückzusetzen */ }
