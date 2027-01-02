// ⭐ Spieler-Level und 🔥 Gewinnsträhne. Gespeichert nur auf diesem Gerät.
const KEY = 'affenfangen-level';
export const XP_PRO_LEVEL = 100, XP_RUNDE = 20, XP_FANG = 15, XP_SIEG = 50;
const SERIE_XP = 10, SERIE_BANANEN = 5, SERIE_STUFEN = 5;   // ab dem 2. Sieg in Folge, höchstens 5 Stufen

function lesen() {
  let s; try { s = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { s = {}; }
  const z = x => Math.max(0, Math.floor(Number(x) || 0));
  return { xp: z(s.xp), serie: z(s.serie), beste: z(s.beste), offen: !!s.offen };
}
function merken(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* egal */ } }
const levelVon = xp => 1 + Math.floor(xp / XP_PRO_LEVEL);

export function stand() { const s = lesen(); return { ...s, level: levelVon(s.xp), imLevel: s.xp % XP_PRO_LEVEL }; }
export function levelText() { const s = stand(); return `⭐ Level ${s.level} · ${s.imLevel}/${XP_PRO_LEVEL} XP · 🔥 ${s.serie} (beste ${s.beste})`; }

// Gibt XP dazu; liefert { alt, neu } (Level davor und danach)
export function xpDazu(n) {
  const s = lesen(), alt = levelVon(s.xp);
  s.xp += n; merken(s);
  return { alt, neu: levelVon(s.xp) };
}
// Eine Runde um Sieg und Niederlage beginnt. Wer davor mittendrin abgehauen ist, verliert die Serie.
export function rundeBeginn() { const s = lesen(); if (s.offen) s.serie = 0; s.offen = true; merken(s); }
// gewonnen: true / false / null (null = in diesem Spiel gewinnt niemand, die Serie bleibt)
export function rundeFertig(gewonnen) {
  const s = lesen(), alt = levelVon(s.xp);
  let xp = XP_RUNDE, bananen = 0;
  if (gewonnen === true) {
    s.serie++; s.beste = Math.max(s.beste, s.serie);
    const stufe = Math.min(SERIE_STUFEN, s.serie - 1);
    xp += XP_SIEG + stufe * SERIE_XP; bananen = stufe * SERIE_BANANEN;
  } else if (gewonnen === false) s.serie = 0;
  s.xp += xp; s.offen = false; merken(s);
  return { xp, bananen, serie: s.serie, alt, neu: levelVon(s.xp) };
}
