# Oberwelt Mini-Training

Lässt die Roboter (Krabbler, Stachler, Drohne) gegen einen Test-Spieler kämpfen und
sucht mit Evolution die besten KI-Werte. Läuft ohne Browser in Node, nicht auf der Webseite.

    npm install three@0.160.0
    python3 bauen.py
    node start.mjs

Am Ende steht `ERGEBNIS {...}` – diese Werte kommen in `const KI = {...}` in spiele/oberwelt/index.html.

## Online-Test (zwei Spiele gleichzeitig, ohne Internet)

`fakepeer.mjs` ersetzt PeerJS. Spiel bauen mit `tail_netz.js` statt `training.js`
(in bauen.py austauschen, Ausgabe nach `spiel_netz.mjs`), dann `node run_netz.mjs`.
