// 🧠 Rechen-Helfer: denkt im Hintergrund nach, damit das Bild nicht ruckelt
import { Schach, denken } from './regeln.js?v=1';
onmessage = ({ data: d }) => { const g = new Schach(); for (const z of d.zuege) g.spielen(z); postMessage({ nr: d.nr, zug: denken(g, d.stufe) }); };
