// =====================================================================
//  🎭 VERWANDLUNG: Einer ist heimlich das Monster und sieht aus wie ein ganz normaler Affe.
//  Nur seine Augen verraten ihn: sie leuchten ab und zu kurz rot. (Idee: Shapeshifter-Modus aus GILLA)
//
//  So bleibt es geheim: Solange er getarnt ist, ist e.lava = false – für ALLE Stellen im Spiel (Bild, Schild,
//  Punkte, Aufdeckung, Stimme, Musik, Netz) ist er dann wirklich ein Affe. Wer es ist, weiß nur der Rechner
//  vom Gastgeber (`wer`) und der Verwandler selbst (`rolle`, kommt als eigene Nachricht nur zu ihm).
// =====================================================================
const TASTE = 'KeyT';
const WANDEL_ZEIT = 0.9;      // so lange wackelt er, bevor er umspringt
const MON_MAX = 20, MON_WARN = 5;   // ⏳ so lange kann er höchstens am Stück Monster sein, dann wird er von selbst wieder Affe (Affe darf er bleiben, so lange er will)
// 💥 Schaumstoff-Kanone: immer genau ein echter Affe hat sie. Trifft er den getarnten Verwandler, haben die Affen gewonnen
const KAN_LADEN = 7, KAN_WEIT = 45, KAN_TEMPO = 42, KAN_LIEGT = 12;   // nachladen, Reichweite, Flug-Tempo, so lange liegt sie höchstens herum
const ABK_MONSTER = 3;        // so lange muss er mindestens Monster bleiben
const ABK_AFFE = 6;           // so lange muss er danach mindestens Affe bleiben
const START_PAUSE = 8;        // am Anfang dürfen sich erst alle verteilen
const AUGEN_DAUER = 1.3, AUGEN_WEIT = 14, AUGEN_BALD = 2;   // rote Augen: Dauer, so weit sieht man sie, Vorwarnung nur für ihn
const ENTT_WEIT = 4, ENTT_ABK = 15, ENTT_SPERRE = 10, ENTT_PAUSE = 3;   // enttarnen: Reichweite, Abklingzeit, so lange muss er Monster bleiben, so lange kann er keinen fangen
const MIN_AFFEN = 4;          // mit weniger macht es keinen Spaß → Bots füllen auf
export const VW_ZEIT = 180;

export function verwandlungBauen(w) {
  const { THREE, rnd, clamp } = w;
  const V = {
    wer: null,        // NUR beim Rechner vom Gastgeber: die id vom Verwandler
    rolle: false,     // bin ICH es?
    bekannt: null,    // enttarnt: jetzt wissen es alle
    abkV: 0, abkE: 0, baldT: 0, zeigT: 0, uhr: 0, sieg: null, monT: 0,
    kan: null, kanOrt: null, ladT: 0, art: 2,   // 💥 wer hat die Kanone? · wo liegt sie? · wie lange lädt sie noch?
  };
  let kanLiegtT = 0, kanSyncT = 0, siegT = 0, siegText = '', kanAlt = null, kanBotT = 0, zwangT = 0;
  let kanZiel = null, kanRatT = 12;   // 🤖 auf wen zielt der Bot gerade? · wann schießt er mal auf Verdacht?
  let augenT = 10, augeWer = null, plaene = [], tippT = 0;
  const an = () => w.spiel.modus === 'verwandlung' && !w.karte.lobby;
  const chef = () => !w.netz.aktiv || w.netz.host;
  const laeuft = () => an() && w.spiel.laeuft && w.spiel.phase === 'laeuft';
  const lebt = e => !!e && !e.knast;
  const chefWer = () => V.wer && w.affen.get(V.wer);
  const abstand = e => w.ich ? w.ich.pos.distanceTo(e.pos) : 0;
  const frei = e => lebt(e) && !w.festgehalten(e) && !e.zerrupft && !e.spiessVon;
  // Kann a den b sehen? (keine Wand dazwischen)
  const auge = new THREE.Vector3(), zum = new THREE.Vector3();
  function sicht(a, b, weit) {
    const d = a.pos.distanceTo(b.pos); if (d > weit) return false; if (d < 1.2) return true;
    zum.subVectors(b.pos, a.pos); const n = Math.ceil(d / 0.45);
    for (let i = 1; i < n; i++) { auge.copy(a.pos).addScaledVector(zum, i / n); auge.y += 0.45; if (w.inWand(auge)) return false; }
    return true;
  }
  // Nachricht nur an EINEN schicken (an mich selbst, einen Gast – Bots brauchen keine)
  function privat(e, d) {
    if (e === w.ich) empfangen(d);
    else if (e.art === 'fremd') for (const g of w.netz.gaeste.values()) if (g.id === e.id) w.senden(g.conn, { t: 'vw', ...d });
  }
  const privatNah = (o, weit, d) => { for (const e of w.affen.values()) if (e.art !== 'bot' && (e === o || e.pos.distanceTo(o.pos) < weit)) privat(e, d); };

  // ---------- Runde (Gastgeber) ----------
  function neu() {   // alles zurücksetzen
    Object.assign(V, { wer: null, rolle: false, bekannt: null, abkV: 0, abkE: 0, baldT: 0, zeigT: 0, sieg: null, monT: 0, kan: null, kanOrt: null, ladT: 0 });
    kanLiegtT = kanSyncT = siegT = kanBotT = zwangT = 0; siegText = ''; kanAlt = null; kanBildWeg();
    augenT = rnd(9, 13); augeWer = null; plaene = []; tippT = 0;
    for (const e of w.affen.values()) { e.vwT = e.vwE = e.vwSperre = e.vwKennt = e.vwSieht = e.vwWandel = e.vwWackel = e.vwAuge = 0; e.vwBeute = e.vwG = null; e.vwAlt = false; }
    if (w.ich) w.ich.waffeAus = false;
  }
  function start(liste) {
    if (!an()) return;
    const lose = liste.flatMap(e => e.art === 'bot' ? [e] : [e, e]);   // echte Spieler haben zwei Lose im Topf
    const v = lose[Math.floor(Math.random() * lose.length)]; if (!v) return;
    V.wer = v.id; v.vwT = START_PAUSE;
    privat(v, { a: 'rolle' });
    V.art = [1, 2, 3].filter(a => a !== V.art)[Math.floor(Math.random() * 2)];   // 🔫 jede Runde ein anderer Blaster
    kanGeben(kanNeuer(), 1);
  }
  function regeln(dt, liste) {
    V.uhr += dt;
    const v = chefWer(), affen = liste.filter(e => e !== v && lebt(e));
    if (!v) { ende(false, '🐒 Der Verwandler ist weggegangen – die Affen gewinnen!'); return; }
    for (const e of liste) { e.vwT -= dt; e.vwE -= dt; e.vwSperre -= dt; e.vwKennt -= dt; }
    if (siegT > 0) { siegT -= dt; if (siegT <= 0) ende(false, siegText); return; }   // 💥 getroffen: noch kurz zuschauen
    kanoneRegeln(v, affen, dt);
    // ⏳ Monster sein geht nur kurz (hält er gerade einen Affen fest, erst danach)
    if (v.lava && !(v.vwWandel > 0)) {
      v.vwMonT -= dt; zwangT -= dt;
      if (v.vwMonT <= 0 && wandelStart(v) && zwangT <= 0) { zwangT = 5; privat(v, { a: 'zwang' }); }
    }
    // Verwandlung läuft gerade
    if (v.vwWandel > 0) { v.vwWandel -= dt; if (v.vwWandel <= 0) umspringen(v, !v.lava); }
    // Fangen: nur als Monster, mit den ganz normalen Regeln vom Monster
    if (v.lava) for (const b of affen) if (!b.knast && !(b.schutzT > 0) && w.beruehrt(v, b)) w.erwischen(v, b);
    // 👁️ die Augen
    if (!v.lava && !(v.vwWandel > 0)) {
      const vorher = augenT; augenT -= dt;
      if (vorher > AUGEN_BALD && augenT <= AUGEN_BALD) privat(v, { a: 'bald' });
      if (augenT <= 0) augenLeuchten(v, affen);
    } else augenT = Math.max(augenT, 4);
    for (const p of [...plaene]) if (V.uhr >= p.um) { plaene.splice(plaene.indexOf(p), 1); if (frei(p.e) && !v.lava && w.affen.has(p.e.id)) enttarnen(p.e, v); }
    if (v.art === 'bot') botWille(v, affen, dt);
    if (w.spiel.zeit <= 30 && w.spiel.zeit + dt > 30) w.ereignis({ k: 'vwwarn' });
    const uebrig = affen.filter(lebt);
    if (!uebrig.length) ende(true, `🎭 ${v.name} war der Verwandler und hat ALLE gefangen!`);
    else if (w.spiel.zeit <= 0) ende(false, `🐒 Die Affen gewinnen! Der Verwandler war ${v.name}.`);
  }
  function ende(monster, text) { w.ereignis({ k: 'vwsieg', wer: V.wer, monster: monster ? 1 : 0 }); w.rundeEnde(text); }
  function augenLeuchten(v, affen) {
    augenT = rnd(8, 13);
    privatNah(v, AUGEN_WEIT, { a: 'auge', wer: v.id });
    for (const b of affen) if (b.id === V.kan && b.art === 'bot' && frei(b) && Math.random() < Math.min(0.9, 0.6 * w.stufe()) && sicht(b, v, AUGEN_WEIT)) b.vwKennt = 14;   // 🔫 der mit der Kanone passt besser auf und schießt, statt zu enttarnen
    else if (b.id !== V.kan && b.art === 'bot' && frei(b) && Math.random() < 0.2 * w.stufe() && sicht(b, v, ENTT_WEIT)) {   // 🤖 Bots passen nur manchmal auf
      b.vwKennt = 12; if (!(b.vwE > 0)) plaene.push({ e: b, um: V.uhr + rnd(0.7, 1.4) });
    }
  }
  function merken(v, zeit) { for (const b of w.affen.values()) if (b !== v && b.art === 'bot' && lebt(b) && sicht(b, v, 16)) b.vwKennt = zeit; }   // wer es GESEHEN hat, weiß es eine Weile
  function wandelStart(v) {
    if (v.vwWandel > 0 || v.vwT > 0.25 || !frei(v) || v.packOpfer) return false;
    if (v.lava && v.vwSperre > 0) return false;
    for (const o of w.affen.values()) if (o.spiessVon === v.id) return false;
    v.vwWandel = WANDEL_ZEIT; v.klettern = null;
    privatNah(v, 40, { a: 'wandel', wer: v.id });
    return true;
  }
  function umspringen(v, monster) {
    if (v.lava === monster) return;
    merken(v, 20);
    v.vwWandel = 0; v.vwT = monster ? ABK_MONSTER : ABK_AFFE; v.vwDa = 0; v.vwLeer = 0; v.vwMonT = MON_MAX;
    if (!monster) { v.waffeAus = false; v.mzA = 0; v.turboT = 0; v.angriff = null; v.ziel2 = null; v.vwBeute = null; }
    w.lavaSetzen(v, monster);
  }
  // ---------- Enttarnen ----------
  function enttarnen(a, o) {
    if (!laeuft() || !frei(a) || a.vwE > 0.25 || a.id === V.wer || !o || o === a || !lebt(o) || o.lava) return;
    if (!sicht(a, o, ENTT_WEIT + 1)) { privat(a, { a: 'weit' }); return; }
    a.vwE = ENTT_ABK;
    if (o.id !== V.wer) { a.langsamT = Math.max(a.langsamT, 3); privat(a, { a: 'falsch', wer: o.id }); return; }
    umspringen(o, true); o.vwSperre = ENTT_SPERRE; o.vwT = ENTT_SPERRE; o.langsamT = ENTT_PAUSE;
    for (const e of w.affen.values()) if (e !== o && lebt(e)) e.schutzT = Math.max(e.schutzT, ENTT_PAUSE);
    w.ereignis({ k: 'vwenttarnt', wer: o.id, von: a.id });
  }
  function wunsch(e, ziel) {   // jemand hat T gedrückt (Gastgeber entscheidet, was das heißt)
    if (!laeuft() || !lebt(e)) return;
    if (e.id === V.wer) wandelStart(e); else enttarnen(e, w.affen.get(ziel));
  }
  // ---------- 💥 Schaumstoff-Kanone (Gastgeber) ----------
  const kanNeuer = ohne => { const l = [...w.affen.values()].filter(e => e.id !== V.wer && e !== ohne && lebt(e)); return l[Math.floor(Math.random() * l.length)] || null; };   // nie der Verwandler
  function kanGeben(e, grund) { if (!e) return; V.ladT = 2; kanBotT = 0; kanZiel = null; kanRatT = rnd(9, 17); w.ereignis({ k: 'vwkan', wer: e.id, g: grund, b: V.art }); }
  function kanoneRegeln(v, affen, dt) {
    if (w.netz.aktiv && (kanSyncT -= dt) <= 0) { kanSyncT = 5; w.ereignis({ k: 'vwkan', wer: V.kan || '', p: V.kanOrt, g: 0, b: V.art }); }
    const h = V.kan && w.affen.get(V.kan);
    if (h && lebt(h)) kanAlt = [h.pos.x, h.pos.y, h.pos.z];
    if (V.kan && !lebt(h)) {   // gefangen oder weggegangen: Kanone fällt runter
      const p = kanAlt || [v.pos.x, v.pos.y, v.pos.z]; auge.set(...p);
      for (let i = 0; i < 200 && auge.y > 0.3; i++) { auge.y -= 0.2; if (w.inWand(auge)) { auge.y += 0.2; break; } }
      kanLiegtT = KAN_LIEGT; w.ereignis({ k: 'vwkan', wer: '', p: [p[0], Math.max(0.25, auge.y), p[2]].map(x => Math.round(x * 100) / 100), g: 2, b: V.art });
    } else if (!V.kan && V.kanOrt) {   // liegt herum: Wer hinläuft, hat sie
      kanLiegtT -= dt; const [x, y, z] = V.kanOrt, da = e => Math.hypot(e.pos.x - x, e.pos.z - z) < 1.4 && Math.abs(e.pos.y - y) < 2.2;
      const e = affen.find(b => frei(b) && da(b)); if (e) kanGeben(e, 3); else if (kanLiegtT <= 0) kanGeben(kanNeuer(), 3);
      else if (!v.lava && da(v)) { if (!(v.vwKanT > V.uhr)) { v.vwKanT = V.uhr + 4; privat(v, { a: 'kannicht' }); } }
    } else if (h && h.art === 'bot' && frei(h)) kanBot(h, v, affen, dt);
  }
  // 🤖 Ein Bot schießt, wenn er 1. den Verwandler erkannt hat, 2. das Monster auf ihn zukommt (prallt ab), 3. ab und zu einfach auf Verdacht
  function kanBot(h, v, affen, dt) {
    kanRatT -= dt; if (V.ladT > 0) { kanBotT = 0; kanZiel = null; return; }
    let o = null, zeit = 1;
    if (!v.lava && h.vwKennt > 0) { if (sicht(h, v, 24)) { o = v; zeit = 0.8; } }
    else if (v.lava && sicht(h, v, 13)) o = v;
    else if (kanRatT <= 0) {
      o = kanZiel && kanZiel.b; zeit = 1.2;
      if (!o || o.lava || !lebt(o) || !sicht(h, o, 16)) {   // irgendeinen in der Nähe verdächtigen (den echten eher selten, sonst wäre es unfair)
        const l = [...affen, v].filter(b => b !== h && !b.lava && lebt(b) && (b !== v || Math.random() < 0.35) && sicht(h, b, 14)); o = l[Math.floor(Math.random() * l.length)] || null;
        if (!o) kanRatT = 0.5;
      }
    }
    if (!o) { kanBotT = 0; kanZiel = null; return; }
    if (!kanZiel || kanZiel.b !== o) { kanZiel = { b: o }; kanBotT = 0; }
    hin.subVectors(o.pos, h.pos); hin.y -= 0.1; hin.normalize(); h.ry = Math.atan2(-hin.x, -hin.z);   // hinschauen: So merkt man, dass er zielt
    if ((kanBotT += dt) < zeit) return;
    kanBotT = 0; kanZiel = null; kanRatT = rnd(14, 24); const f = 0.11 / Math.max(0.5, w.stufe());
    hin.x += rnd(-f, f); hin.y += rnd(-f, f) * 0.5; hin.z += rnd(-f, f);
    kanSchuss(h, [h.pos.x, h.pos.y + 0.45, h.pos.z], [hin.x, hin.y, hin.z]);
  }
  function kanSchuss(a, von, r) {   // a schießt: gerade Linie bis zur Wand oder zum ersten Affen
    if (!laeuft() || !frei(a) || a.id !== V.kan || V.ladT > 0.25 || siegT > 0) return;
    const p = new THREE.Vector3(...von), d = new THREE.Vector3(...r); if (!(d.length() > 0.1)) return; d.normalize();
    if (p.distanceTo(a.pos) > 2) p.set(a.pos.x, a.pos.y + 0.45, a.pos.z);
    let t = 0, o = null; const q = p.clone();
    while (t < KAN_WEIT && !o) {
      t += 0.25; q.copy(p).addScaledVector(d, t); if (w.inWand(q)) break;
      for (const b of w.affen.values()) if (b !== a && lebt(b) && !b.zerrupft && Math.hypot(q.x - b.pos.x, (q.y - b.pos.y - 0.15) * 0.75, q.z - b.pos.z) < 0.62) { o = b; break; }
    }
    V.ladT = KAN_LADEN;
    const art = !o ? 0 : o.lava ? 3 : o.id === V.wer ? 2 : 1, z = x => [x.x, x.y, x.z].map(n => Math.round(n * 100) / 100);
    w.ereignis({ k: 'vwschuss', von: a.id, wer: o ? o.id : '', p: z(p), q: z(q), art });
    if (art === 2) { siegT = 1.6; o.vwWandel = 0; o.langsamT = 3; siegText = `💥 ${a.name} hat den Verwandler ${o.name} getroffen – die Affen gewinnen!`; }
    else if (art === 1) { a.langsamT = Math.max(a.langsamT, 3); const n = kanNeuer(a); if (n) kanGeben(n, 4); else V.ladT = 15; }   // falscher Affe: Kanone weg
  }
  // ---------- Bots ----------
  // Ein Bot-Verwandler schleicht sich an einen Affen heran, der alleine ist
  function botWille(v, affen, dt) {
    v.vwDa = (v.vwDa || 0) + dt;
    v.vwDenkT = (v.vwDenkT || 0) - dt; if (v.vwDenkT > 0 || !frei(v)) return;
    v.vwDenkT = 0.3;
    if (!v.lava) {
      const einsam = b => affen.filter(o => o !== b && o.pos.distanceTo(b.pos) < 9).length;
      const wert = b => b.pos.distanceTo(v.pos) + einsam(b) * 9;
      let B = v.vwBeute && affen.find(b => b.id === v.vwBeute);
      if (!B || v.vwT > 0 || Math.random() < 0.05) { B = affen.filter(frei).sort((a, b) => wert(a) - wert(b))[0]; v.vwBeute = B ? B.id : null; }
      if (B && v.vwT <= 0) { const zeugen = einsam(B); if ((zeugen < 2 || v.vwDa > 22) && !(B.schutzT > 0) && sicht(v, B, 3.6)) wandelStart(v); }
    } else {
      const jemand = affen.some(b => b.pos.distanceTo(v.pos) < 13);
      v.vwLeer = jemand ? 0 : (v.vwLeer || 0) + 0.3;
      const gesehen = affen.some(b => sicht(b, v, 14));
      if ((v.vwLeer > 2 && !gesehen) || (v.vwDa > 14 && !gesehen) || v.vwDa > 24) wandelStart(v);
    }
  }
  const jagt = e => e.id === V.kan && e.vwKennt > 0 && V.ladT < 1.5;   // 🔫 Bot mit geladener Kanone kennt den Verwandler → hinterher statt weglaufen
  function botZiel(e) {   // wohin läuft der getarnte Bot?
    const v = chefWer(); if (laeuft() && v && jagt(e) && !v.lava) return e.pos.distanceTo(v.pos) > 7 || !sicht(e, v, 8) ? v.pos : null;
    if (!laeuft() || e.id !== V.wer || e.lava || !e.vwBeute) return null;
    const b = w.affen.get(e.vwBeute); return lebt(b) ? b.pos : null;
  }
  // Muss Bot e vor o fliehen? Nur, wenn er ihn als Monster SIEHT (oder eben gesehen hat) – sonst weiß er nichts
  function gefahr(e, o) {
    if (e.id === V.wer || e.knast) return false;
    if (!o.lava) return o.id === V.wer && e.vwKennt > 0 && !jagt(e);
    if (!e.vwG || V.uhr - e.vwG.t > 0.2) { const s = sicht(e, o, 18) || e.pos.distanceTo(o.pos) < 3; if (s) e.vwSieht = V.uhr + 4; e.vwG = { t: V.uhr, da: e.vwSieht > V.uhr }; }
    return e.vwG.da;
  }

  // ---------- Bei jedem: Taste, Nachrichten, Bild ----------
  const richtung = new THREE.Vector3(), hin = new THREE.Vector3();
  function zielAffe() {   // wen schaue ich gerade aus der Nähe an?
    const ich = w.ich; if (!laeuft() || !ich || V.rolle || !frei(ich)) return null;
    w.kamera.getWorldDirection(richtung); let best = null, bw = 0.86;
    for (const o of w.affen.values()) {
      if (o === ich || o.knast || o.lava || o.zerrupft || o.pos.distanceTo(ich.pos) > ENTT_WEIT) continue;
      hin.copy(o.pos); hin.y += 0.35; const c = hin.sub(w.kamera.position).normalize().dot(richtung);
      if (c > bw) { bw = c; best = o; }
    }
    return best && sicht(ich, best, ENTT_WEIT) ? best : null;
  }
  function schuss() {   // 💥 R gedrückt. true = ja, das war die Kanone
    const ich = w.ich; if (!laeuft() || !ich || ich.lava || !lebt(ich) || V.kan !== ich.id) return false;
    if (V.ladT > 0) { w.meldung(`⏳ Kanone lädt noch ${Math.ceil(V.ladT)} s`, '#c9c3ff', 0.8); return true; }
    if (!frei(ich)) return true;
    w.kamera.getWorldDirection(richtung); const k = w.kamera.position, s = [k.x, k.y, k.z], r = [richtung.x, richtung.y, richtung.z];
    if (chef()) kanSchuss(ich, s, r); else { V.ladT = 1; w.senden(w.netz.conn, { t: 'vw', s, r }); }
    return true;
  }
  function taste() {
    const ich = w.ich; if (!laeuft() || !lebt(ich)) return;
    let ziel = null;
    if (V.rolle) {
      if (V.abkV > 0) { w.meldung(`⏳ Verwandeln geht in ${Math.ceil(V.abkV)} s`, '#c9c3ff', 1); return; }
      if (ich.lava && (ich.packOpfer || w.ichPack)) { w.meldung('🎭 Erst den Affen loslassen!', '#ffd166', 1.2); return; }
    } else {
      if (V.abkE > 0) { w.meldung(`⏳ Enttarnen geht in ${Math.ceil(V.abkE)} s`, '#c9c3ff', 1); return; }
      const o = zielAffe(); if (!o) { w.meldung('🎭 Geh ganz nah ran und schau den Affen an!', '#ffd166', 1.4); return; }
      ziel = o.id; V.abkE = ENTT_ABK;
    }
    if (chef()) wunsch(ich, ziel); else w.senden(w.netz.conn, { t: 'vw', z: ziel });
  }
  function empfangen(d) {   // Nachrichten nur für mich
    const o = w.affen.get(d.wer), ich = w.ich; if (!an() || !ich) return;
    if (d.a === 'rolle') {
      V.rolle = true; V.abkV = START_PAUSE;
      w.meldung(`🎭 PSST! DU BIST DER VERWANDLER!<br><small>Schleich dich an! <b>T</b> = Monster werden und fangen, nochmal T = wieder Affe. Achtung: Deine Augen leuchten manchmal rot!</small><br><small>⏳ Du kannst nur ${MON_MAX} Sekunden am Stück Monster sein. 💥 Als Affe kann dich die Kanone treffen!</small>`, '#e0a8ff', 6); w.SFX.knurren();
    }
    else if (d.a === 'zwang') { w.meldung('⏳ DEINE MONSTER-ZEIT IST UM!<br><small>Du wirst jetzt wieder ein Affe</small>', '#ff7a3d', 2); w.SFX.piep(); }
    else if (d.a === 'kannicht') w.meldung('💥 Die Kanone mag nur echte Affen!', '#ffb070', 1.6);
    else if (d.a === 'bald') V.baldT = AUGEN_BALD;
    else if (d.a === 'auge' && o) { o.vwAuge = AUGEN_DAUER; if (o === ich) { V.baldT = 0; V.eigenT = AUGEN_DAUER; } }
    else if (d.a === 'wandel' && o) { o.vwWackel = WANDEL_ZEIT; const l = clamp(1 - abstand(o) / 30, 0, 1); if (l > 0) w.probe('knurren', l * 0.7); }
    else if (d.a === 'falsch' && o) w.meldung(`❌ ${w.escapen(o.name)} ist ein echter Affe!<br><small>Du bist kurz langsam. Schau genau auf die Augen!</small>`, '#ffb070', 2.4);
    else if (d.a === 'weit') { V.abkE = 0; w.meldung('🎭 Geh ganz nah ran und schau den Affen an!', '#ffd166', 1.4); }
  }
  function ereignisZeigen(ev) {
    const ich = w.ich, name = id => w.escapen((w.affen.get(id) || { name: '?' }).name);
    if (ev.k === 'vwkan') {
      if (BLASTER[ev.b]) V.art = +ev.b;
      const vorher = V.kan, z = Array.isArray(ev.p) && ev.p.length === 3 && ev.p.every(Number.isFinite); V.kan = ev.wer ? String(ev.wer) : null; V.kanOrt = !V.kan && z ? ev.p : null;
      if (!ev.g || vorher === V.kan && V.kan) return;
      V.ladT = 2;
      if (ich && V.kan === ich.id) { w.meldung('💥 DU HAST DIE KANONE!<br><small><b>R</b> = schießen. Sie trifft das Monster nur, solange es wie ein Affe aussieht! Triffst du einen echten Affen, ist die Kanone weg.</small>', '#ffd23f', 5); w.SFX.plopp(1); }
      else if (ev.g === 2) { w.meldung('💥 Die Kanone liegt auf dem Boden!<br><small>Hol sie dir!</small>', '#ffd23f', 2.5); w.SFX.piep(); }
      else if (ev.g === 3) w.meldung(`💥 ${name(ev.wer)} hat jetzt die Kanone!`, '#ffd23f', 1.8);
    }
    else if (ev.k === 'vwschuss') schussBild(ev);
    else if (ev.k === 'vwenttarnt') {
      V.bekannt = String(ev.wer); V.zeigT = ENTT_SPERRE;
      const o = w.affen.get(V.bekannt); if (o) schildNeu(o);
      w.SFX.sirene();
      if (ich && ev.wer === ich.id) { V.abkV = ENTT_SPERRE; w.meldung(`😱 ENTTARNT!<br><small>Alle sehen dich ${ENTT_SPERRE} Sekunden lang, sogar durch Wände!</small>`, '#ff7a3d', 3); }
      else if (ich && ev.von === ich.id) { w.meldung(`🎭 RICHTIG! ${name(ev.wer)} ist der Verwandler!<br><small>Lauf weg! ${ENTT_PAUSE} Sekunden kann er keinen fangen.</small>`, '#b7f5c5', 3); w.bananen(10, 'Enttarnt!'); }
      else w.meldung(`🎭 ${name(ev.von)} hat ${name(ev.wer)} enttarnt!<br><small>Das ist der Verwandler – LAUF!</small>`, '#ffd166', 3);
    }
    else if (ev.k === 'vwsieg') { V.bekannt = String(ev.wer); V.sieg = !!ev.monster; V.zeigT = 0; const o = w.affen.get(V.bekannt); if (o) schildNeu(o); }
    else if (ev.k === 'vwwarn') { w.meldung(V.rolle ? '⏰ Noch 30 Sekunden – schnapp sie dir!' : ich && ich.knast ? '⏰ Noch 30 Sekunden!' : '⏰ Noch 30 Sekunden – halt durch!', '#ffd166', 2); w.SFX.piep(); }
  }
  function losText() { w.meldung('🎭 EINER VON EUCH IST DAS MONSTER!<br><small>Er sieht aus wie ein Affe. Nur seine Augen leuchten manchmal rot. Geh nah ran und drück <b>T</b> = enttarnen!</small><br><small>💥 Einer von euch hat die Schaumstoff-Kanone.</small>', '#e0a8ff', 5); }
  function belohnung() {   // am Ende der Runde
    const ich = w.ich; if (!ich) return;
    const gewonnen = V.rolle ? V.sieg : !V.sieg && lebt(ich);
    if (gewonnen) w.bananen(20, V.rolle ? 'Alle gefangen!' : 'Überlebt!'); else w.bananen(5, 'Runde geschafft');
    if (gewonnen && !V.rolle) w.statistik(s => s.ueberlebt++);
    return gewonnen;
  }
  // Als Monster steht kein Name drauf – sonst wüsste jeder sofort, wer es ist
  const geheim = e => an() && !!e && e.lava && e !== w.ich && V.bekannt !== e.id;
  const schildText = (e, lava) => geheim(e) ? '👹 ???' : (lava ? '👹 ' : '') + e.name;
  function schildNeu(e) { if (e.modell && e.lava) { w.schildSetzen(e); } }
  function zeichen(e) { return e.knast ? '👻' : V.kan === e.id ? '💥' : V.bekannt === e.id || (e === w.ich && V.rolle) ? '🎭' : '🐒'; }
  function hud() {
    const liste = [...w.affen.values()], g = liste.filter(e => e.knast).length, ich = w.ich;
    let t = `🐒 ${liste.length - g} noch da · 👻 ${g} gefangen`;
    if (!ich || w.spiel.phase !== 'laeuft') return t;
    if (ich.knast) return t + ' · Du bist ein Geist – schau zu!';
    if (V.rolle) {
      t += V.abkV > 0 ? ` · 🎭 Verwandeln in ${Math.ceil(V.abkV)} s` : ich.lava ? ' · 🎭 T = wieder Affe werden' : ' · 🎭 T = Monster werden';
      if (ich.lava) t += ` · ⏳ Noch ${Math.max(0, Math.ceil(V.monT))} s Monster`;
      if (!ich.lava) t += V.eigenT > 0 ? ' · 🔴 DEINE AUGEN LEUCHTEN!' : V.baldT > 0 ? ' · 👁️ Schnell umdrehen: Augen leuchten gleich!' : ' · 🐒 getarnt';
    } else if (V.abkE > 0) t += ` · 🎭 Enttarnen in ${Math.ceil(V.abkE)} s`;
    const h = V.kan && w.affen.get(V.kan);
    if (h === ich && h) t += V.ladT > 0 ? ` · 💥 Kanone lädt: ${Math.ceil(V.ladT)} s` : ' · 💥 R = Kanone schießen';
    else if (h) t += ` · 💥 Kanone: ${h.name}`; else if (V.kanOrt) t += ' · 💥 Die Kanone liegt am Boden';
    return t;
  }
  function zielText() { if (V.rolle || V.abkE > 0) return ''; const o = zielAffe(); return o ? `🎭 T = ${o.name} enttarnen` : ''; }

  // 👁️ rote Augen: das Weiße wird rot + ein kleines Leuchten davor (auch vor Brillen, sonst wäre die Sonnenbrille geschummelt)
  const GLUT_GEO = new THREE.SphereGeometry(1, 12, 8), ROT = new THREE.Color(0xff3020);
  function augenBild(e, k) {
    const m = e.modell, u = m && m.userData; if (!u || !u.augen) return;
    if (!u.vwGlut) {
      if (k <= 0) return;
      const mat = new THREE.MeshBasicMaterial({ color: 0xff1a08, transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
      const z = e.ko && e.ko.gesicht ? 0.41 : 0.3;
      u.vwGlut = [-1, 1].map(s => { const g = new THREE.Mesh(GLUT_GEO, mat); g.position.set(s * 0.1, 0.6, z); g.scale.set(0.06, 0.06, 0.03); g.userData.t = 'kopf'; g.raycast = () => {}; m.add(g); return g; });
      u.vwMat = mat; u.vwWeiss = [...new Set(u.augen.filter(a => a.art === 'weiss' || a.art === 'iris').map(a => a.m.material))].map(x => ({ x, c: x.color.clone() }));
    }
    u.vwMat.opacity = 0.7 * k; for (const g of u.vwGlut) g.visible = k > 0;
    for (const { x, c } of u.vwWeiss) { x.color.copy(c).lerp(ROT, 0.85 * k); if (x.emissive) { x.emissive.set(0xff1a08); x.emissiveIntensity = k; } }
    if (k > 0) u.blinzel = Math.max(u.blinzel, 0.4);   // dabei nicht blinzeln
  }
  function wolke(e) {   // ✨ Puff! aus Watte und Sternchen
    for (let k = 0; k < 14; k++) w.flocke(hin.set(e.pos.x + rnd(-0.4, 0.4), e.pos.y + rnd(-0.2, 0.9), e.pos.z + rnd(-0.4, 0.4)), k % 4 === 0);
    const l = clamp(1 - abstand(e) / 30, 0, 1); if (l > 0) { w.probe('plopp', l); if (e.lava) w.probe('knurren', l * 0.9); }
  }
  // ---------- 💥 Kanone: Aussehen ----------
  // 🔫 Drei Schaumstoff-Blaster (gebaut mit werkzeuge/blaster/). Pro Runde wird einer ausgelost. [Mitte vom Griff: Höhe, vorne] in Metern, dann Größe in der Hand
  const BLASTER = { 1: [0.052, -0.064, 1.5], 2: [0.052, -0.138, 1.5], 3: [0.079, -0.118, 1.2] }, vorlage = {};
  function kanBauen(art) {   // leere Gruppe, das Modell kommt rein, sobald es geladen ist. Griff = Mitte, vorne = +z
    const g = new THREE.Group(), [gy, gz, gr] = BLASTER[art];
    vorlage[art] = vorlage[art] || import('three/addons/loaders/GLTFLoader.js').then(m => new m.GLTFLoader().loadAsync(`assets/models/blaster_v${art}.glb`)).then(x => x.scene);
    vorlage[art].then(v => {
      const k = v.clone(true); k.scale.setScalar(gr); k.position.set(0, -gy * gr, -gz * gr); k.traverse(o => { if (o.isMesh) { o.castShadow = g !== kanIch; o.raycast = () => {}; } }); g.add(k);
    }).catch(() => { delete vorlage[art]; });
    return g;
  }
  function pfeilBauen() {   // Schaumstoff-Pfeil, Spitze zeigt nach +z
    const g = new THREE.Group(), t = (geo, m, z) => { const q = new THREE.Mesh(geo, m); q.rotation.x = Math.PI / 2; q.position.z = z; g.add(q); };
    t(PFEIL_GEO, PFEIL_MAT, 0); t(SPITZE_GEO, SPITZE_MAT, 0.17); return g;
  }
  let kanM = null, kanIch = null, kanStoss = 0; let kanArt = 0; const baelle = [];
  const PFEIL_GEO = new THREE.CylinderGeometry(0.045, 0.045, 0.28, 12), SPITZE_GEO = new THREE.SphereGeometry(0.055, 12, 8), PFEIL_MAT = new THREE.MeshStandardMaterial({ color: 0x2f7de0, roughness: 0.95 }), SPITZE_MAT = new THREE.MeshStandardMaterial({ color: 0xff6a13, roughness: 0.6 });
  function kanBildWeg() { for (const m of [kanM, kanIch]) if (m && m.parent) m.parent.remove(m); for (const b of baelle.splice(0)) w.szene.remove(b.m); }
  function kanBild(dt) {
    V.ladT -= dt; kanStoss = Math.max(0, kanStoss - dt * 4);
    const h = V.kan && w.affen.get(V.kan), ich = w.ich;
    if (kanArt !== V.art) { for (const m of [kanM, kanIch]) if (m && m.parent) m.parent.remove(m); kanArt = V.art; kanM = kanBauen(kanArt); kanIch = kanBauen(kanArt); }
    const wo = V.kanOrt && !h ? w.szene : h && lebt(h) && h.modell && h !== ich ? h.modell : null;
    if (kanM.parent !== wo) { if (kanM.parent) kanM.parent.remove(kanM); if (wo) wo.add(kanM); }
    if (wo === w.szene) { const [x, y, z] = V.kanOrt; kanM.position.set(x, y + 0.35 + Math.sin(performance.now() / 300) * 0.08, z); kanM.rotation.set(-0.3, performance.now() / 700, 0); kanM.scale.setScalar(1.6); }
    else if (wo) {   // in der rechten Hand, zeigt immer nach vorne
      h.vwStoss = Math.max(0, (h.vwStoss || 0) - dt * 4); const hd = h.modell.userData.haende && h.modell.userData.haende[1];
      if (hd) kanM.position.copy(hd.position); else kanM.position.set(0.3, 0.2, 0.3);
      kanM.position.z += 0.04 - h.vwStoss * 0.15; kanM.rotation.set(-h.vwStoss * 0.4, 0, 0); kanM.scale.setScalar(1.25);
    }
    const meine = h && h === ich && !ich.lava && lebt(ich) && w.spiel.phase === 'laeuft' && !ich.zerrupft;
    if (kanIch.parent !== (meine ? w.kamera : null)) { if (kanIch.parent) kanIch.parent.remove(kanIch); if (meine) w.kamera.add(kanIch); }
    if (meine) { kanIch.position.set(0.42, -0.34, -0.72 + kanStoss * 0.18); kanIch.rotation.set(0.04 + kanStoss * 0.35, Math.PI + 0.1, 0, 'YXZ'); }
    for (let i = baelle.length - 1; i >= 0; i--) {   // 🎯 Schaumstoff-Pfeil fliegt
      const b = baelle[i]; b.t += dt; const k = Math.min(1, b.t / b.zeit); b.m.position.lerpVectors(b.p, b.q, k); b.m.rotateZ(dt * 14);
      if (Math.random() < dt * 25) w.flocke(b.m.position, false);
      if (k >= 1) { w.szene.remove(b.m); baelle.splice(i, 1); treffer(b.ev, b.q); }
    }
  }
  const punkt = a => Array.isArray(a) && a.length === 3 && a.every(Number.isFinite) ? new THREE.Vector3(...a) : null;
  function schussBild(ev) {
    const p = punkt(ev.p), q = punkt(ev.q), a = w.affen.get(ev.von); if (!p || !q) return;
    V.ladT = KAN_LADEN; if (a) a.vwStoss = 1; if (a && a === w.ich) { kanStoss = 1; p.x += Math.cos(w.kamera.rotation.y) * 0.2; p.y -= 0.18; }
    const l = clamp(1 - (w.ich ? w.kamera.position.distanceTo(p) : 0) / 45, 0, 1); if (l > 0.02) w.probe('kanone_schuss', l) || w.SFX.plopp(0);
    const m = pfeilBauen(); m.position.copy(p); m.lookAt(q); w.szene.add(m);
    for (let k = 0; k < 6; k++) w.flocke(p, k % 3 === 0);
    baelle.push({ m, p, q, t: 0, zeit: Math.max(0.05, p.distanceTo(q) / KAN_TEMPO), ev });
  }
  function treffer(ev, q) {
    const ich = w.ich, ichWar = ich && ev.von === ich.id, o = w.affen.get(ev.wer), n = o ? w.escapen(o.name) : '?', l = clamp(1 - (ich ? ich.pos.distanceTo(q) : 0) / 35, 0, 1);
    for (let k = 0; k < (ev.art === 2 ? 45 : 10); k++) w.flocke(hin.set(q.x + rnd(-0.4, 0.4), q.y + rnd(-0.3, 0.5), q.z + rnd(-0.4, 0.4)), k % 3 === 0);
    if (l > 0) w.probe('plopp', l);
    if (ev.art === 2) {   // 🎉 erwischt!
      if (o) { V.bekannt = o.id; o.vwWackel = WANDEL_ZEIT; }
      w.SFX.befreit();
      if (ichWar) { w.meldung(`🎉 VOLLTREFFER!<br><small>${n} war der Verwandler!</small>`, '#b7f5c5', 3); w.bananen(30, 'Volltreffer!'); }
      else if (o === ich) w.meldung('⚪ ERWISCHT!<br><small>Die Schaumstoff-Kanone hat dich als Affe getroffen!</small>', '#ff7a3d', 3);
    }
    else if (ev.art === 1) { if (ichWar) w.meldung(`❌ ${n} ist ein echter Affe!<br><small>Die Kanone hat jetzt jemand anderes, und du bist kurz langsam.</small>`, '#ffb070', 2.6); else if (o === ich) w.meldung('⚪ Puff! Nur Schaumstoff – du bist ja ein echter Affe', '#fff', 1.6); }
    else if (ev.art === 3) { if (l > 0) w.SFX.tap('metall', 3 * l); if (ichWar) w.meldung('🛡️ ABGEPRALLT!<br><small>Du kannst das Monster nur treffen, solange es wie ein Affe aussieht!</small>', '#ffb070', 2.4); }
  }
  let warAn = false;
  function bild(dt) {   // jedes Bild, NACH modellUpdate
    if (!an()) { if (warAn) { warAn = false; neu(); } return; }
    warAn = true;
    V.abkV -= dt; V.abkE -= dt; V.baldT -= dt; V.zeigT -= dt; V.eigenT = (V.eigenT || 0) - dt;
    if (V.rolle && w.ich && w.ich.lava && w.spiel.phase === 'laeuft') {
      V.monT -= dt;
      if (V.monT < MON_WARN && !V.monGew) { V.monGew = true; w.meldung(`⏳ Noch ${MON_WARN} Sekunden Monster!<br><small>Such dir schnell ein Versteck, dann wirst du wieder ein Affe</small>`, '#ffd166', 2.6); w.SFX.piep(); }
    }
    kanBild(dt);
    const ich = w.ich;
    for (const e of w.affen.values()) {
      if (!!e.vwAlt !== e.lava) {   // gerade umgesprungen
        e.vwAlt = e.lava; e.vwWackel = 0; e.vwAuge = 0; wolke(e);
        if (e === ich) {
          V.abkV = Math.max(V.zeigT > 0 ? V.zeigT : 0, e.lava ? ABK_MONSTER : ABK_AFFE);
          if (e.lava) { V.monT = MON_MAX; V.monGew = false; }
          if (!e.lava) { e.waffeAus = false; e.mzA = 0; e.turboT = 0; }
          if (w.spiel.phase === 'laeuft' && !(V.zeigT > 0)) w.meldung(e.lava ? `👹 VERWANDELT!<br><small>R = ${w.waffeText()}</small>` : '🐒 Wieder ein ganz normaler Affe – psst!', e.lava ? '#ff7a3d' : '#b7f5c5', 2);
        }
      }
      e.vwWackel = Math.max(0, (e.vwWackel || 0) - dt); e.vwAuge = Math.max(0, (e.vwAuge || 0) - dt);
      const t = AUGEN_DAUER - e.vwAuge; augenBild(e, e.vwAuge > 0 && !e.lava ? clamp(Math.min(t / 0.2, e.vwAuge / 0.35), 0, 1) : 0);
      const m = e.lava ? e.monster : e.modell;
      if (m && e.vwWackel > 0) {   // 🌀 zittert, bläht sich auf
        const q = 1 - e.vwWackel / WANDEL_ZEIT, z = Math.sin(performance.now() / 18) * 0.12 * q;
        m.rotation.z += z; m.scale.x *= 1 + q * 0.3 + z; m.scale.z *= 1 + q * 0.3 - z; m.scale.y *= 1 + q * 0.15;
        if (Math.random() < dt * 20) w.flocke(hin.set(e.pos.x + rnd(-0.4, 0.4), e.pos.y + rnd(0, 0.8), e.pos.z + rnd(-0.4, 0.4)), false);
      }
      if (unsichtbar(e) && e.modell) e.modell.visible = false;
    }
  }
  const unsichtbar = e => an() && !!e.knast && !e.zerrupft && !!w.ich && !w.ich.knast && w.spiel.phase === 'laeuft';   // 👻 Geister sieht nur, wer selbst ein Geist ist (sonst zeigen sie, wer es war)

  return {
    V, TASTE, an, neu, start, regeln, wunsch, taste, schuss, hatKanone: () => laeuft() && !!w.ich && V.kan === w.ich.id && !w.ich.lava, empfangen, ereignisZeigen, losText, belohnung, bild, hud, zielText, zeichen, schildText, botZiel, gefahr, unsichtbar,
    name: e => geheim(e) ? '???' : e.name,
    zeigt: e => an() && V.zeigT > 0 && V.bekannt === e.id && e !== w.ich,                 // 📍 enttarnt: durch Wände sichtbar
    stumm: e => an() && !!e.knast && !(w.ich && w.ich.knast) && w.spiel.phase === 'laeuft',   // 🔇 Geister dürfen nichts verraten
    fang(a, b, teil) { b.vwKennt = 0; w.knastSetzen(b, true); w.ereignis({ k: 'plattgemacht', wer: b.id, von: a.id, teil }); a.vwDa = 0; },
    vomGast(e, d) { if (d.s) { const s = punkt(d.s), r = punkt(d.r); if (s && r) kanSchuss(e, d.s, d.r); return; } wunsch(e, String(d.z || '')); },
    botZahl: (menschen, bots) => Math.max(bots, MIN_AFFEN - menschen),
    test: { kanSchuss, kanGeben, kanBauen, enttarnen, wandelStart, umspringen, augenLeuchten, sicht, zielAffe, augenBald: () => { augenT = Math.min(augenT, 2.2); } },
  };
}
