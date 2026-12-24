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
    abkV: 0, abkE: 0, baldT: 0, zeigT: 0, uhr: 0, sieg: null,
  };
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
    Object.assign(V, { wer: null, rolle: false, bekannt: null, abkV: 0, abkE: 0, baldT: 0, zeigT: 0, sieg: null });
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
  }
  function regeln(dt, liste) {
    V.uhr += dt;
    const v = chefWer(), affen = liste.filter(e => e !== v && lebt(e));
    if (!v) { ende(false, '🐒 Der Verwandler ist weggegangen – die Affen gewinnen!'); return; }
    for (const e of liste) { e.vwT -= dt; e.vwE -= dt; e.vwSperre -= dt; e.vwKennt -= dt; }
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
    for (const b of affen) if (b.art === 'bot' && frei(b) && Math.random() < 0.2 * w.stufe() && sicht(b, v, ENTT_WEIT)) {   // 🤖 Bots passen nur manchmal auf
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
    v.vwWandel = 0; v.vwT = monster ? ABK_MONSTER : ABK_AFFE; v.vwDa = 0; v.vwLeer = 0;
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
  function botZiel(e) {   // wohin läuft der getarnte Bot?
    if (!laeuft() || e.id !== V.wer || e.lava || !e.vwBeute) return null;
    const b = w.affen.get(e.vwBeute); return lebt(b) ? b.pos : null;
  }
  // Muss Bot e vor o fliehen? Nur, wenn er ihn als Monster SIEHT (oder eben gesehen hat) – sonst weiß er nichts
  function gefahr(e, o) {
    if (e.id === V.wer || e.knast) return false;
    if (!o.lava) return o.id === V.wer && e.vwKennt > 0;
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
      w.meldung(`🎭 PSST! DU BIST DER VERWANDLER!<br><small>Schleich dich an! <b>T</b> = Monster werden und fangen, nochmal T = wieder Affe. Achtung: Deine Augen leuchten manchmal rot!</small>`, '#e0a8ff', 6); w.SFX.knurren();
    }
    else if (d.a === 'bald') V.baldT = AUGEN_BALD;
    else if (d.a === 'auge' && o) { o.vwAuge = AUGEN_DAUER; if (o === ich) { V.baldT = 0; V.eigenT = AUGEN_DAUER; } }
    else if (d.a === 'wandel' && o) { o.vwWackel = WANDEL_ZEIT; const l = clamp(1 - abstand(o) / 30, 0, 1); if (l > 0) w.probe('knurren', l * 0.7); }
    else if (d.a === 'falsch' && o) w.meldung(`❌ ${w.escapen(o.name)} ist ein echter Affe!<br><small>Du bist kurz langsam. Schau genau auf die Augen!</small>`, '#ffb070', 2.4);
    else if (d.a === 'weit') { V.abkE = 0; w.meldung('🎭 Geh ganz nah ran und schau den Affen an!', '#ffd166', 1.4); }
  }
  function ereignisZeigen(ev) {
    const ich = w.ich, name = id => w.escapen((w.affen.get(id) || { name: '?' }).name);
    if (ev.k === 'vwenttarnt') {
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
  function losText() { w.meldung('🎭 EINER VON EUCH IST DAS MONSTER!<br><small>Er sieht aus wie ein Affe. Nur seine Augen leuchten manchmal rot. Geh nah ran und drück <b>T</b> = enttarnen!</small>', '#e0a8ff', 5); }
  function belohnung() {   // am Ende der Runde
    const ich = w.ich; if (!ich) return;
    const gewonnen = V.rolle ? V.sieg : !V.sieg && lebt(ich);
    if (gewonnen) w.bananen(20, V.rolle ? 'Alle gefangen!' : 'Überlebt!'); else w.bananen(5, 'Runde geschafft');
    if (gewonnen && !V.rolle) w.statistik(s => s.ueberlebt++);
  }
  // Als Monster steht kein Name drauf – sonst wüsste jeder sofort, wer es ist
  const geheim = e => an() && !!e && e.lava && e !== w.ich && V.bekannt !== e.id;
  const schildText = (e, lava) => geheim(e) ? '👹 ???' : (lava ? '👹 ' : '') + e.name;
  function schildNeu(e) { if (e.modell && e.lava) { w.schildSetzen(e); } }
  function zeichen(e) { return e.knast ? '👻' : V.bekannt === e.id || (e === w.ich && V.rolle) ? '🎭' : '🐒'; }
  function hud() {
    const liste = [...w.affen.values()], g = liste.filter(e => e.knast).length, ich = w.ich;
    let t = `🐒 ${liste.length - g} noch da · 👻 ${g} gefangen`;
    if (!ich || w.spiel.phase !== 'laeuft') return t;
    if (ich.knast) return t + ' · Du bist ein Geist – schau zu!';
    if (V.rolle) {
      t += V.abkV > 0 ? ` · 🎭 Verwandeln in ${Math.ceil(V.abkV)} s` : ich.lava ? ' · 🎭 T = wieder Affe werden' : ' · 🎭 T = Monster werden';
      if (!ich.lava) t += V.eigenT > 0 ? ' · 🔴 DEINE AUGEN LEUCHTEN!' : V.baldT > 0 ? ' · 👁️ Schnell umdrehen: Augen leuchten gleich!' : ' · 🐒 getarnt';
    } else if (V.abkE > 0) t += ` · 🎭 Enttarnen in ${Math.ceil(V.abkE)} s`;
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
  let warAn = false;
  function bild(dt) {   // jedes Bild, NACH modellUpdate
    if (!an()) { if (warAn) { warAn = false; neu(); } return; }
    warAn = true;
    V.abkV -= dt; V.abkE -= dt; V.baldT -= dt; V.zeigT -= dt; V.eigenT = (V.eigenT || 0) - dt;
    const ich = w.ich;
    for (const e of w.affen.values()) {
      if (!!e.vwAlt !== e.lava) {   // gerade umgesprungen
        e.vwAlt = e.lava; e.vwWackel = 0; e.vwAuge = 0; wolke(e);
        if (e === ich) {
          V.abkV = Math.max(V.zeigT > 0 ? V.zeigT : 0, e.lava ? ABK_MONSTER : ABK_AFFE);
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
    V, TASTE, an, neu, start, regeln, wunsch, taste, empfangen, ereignisZeigen, losText, belohnung, bild, hud, zielText, zeichen, schildText, botZiel, gefahr, unsichtbar,
    name: e => geheim(e) ? '???' : e.name,
    zeigt: e => an() && V.zeigT > 0 && V.bekannt === e.id && e !== w.ich,                 // 📍 enttarnt: durch Wände sichtbar
    stumm: e => an() && !!e.knast && !(w.ich && w.ich.knast) && w.spiel.phase === 'laeuft',   // 🔇 Geister dürfen nichts verraten
    fang(a, b, teil) { b.vwKennt = 0; w.knastSetzen(b, true); w.ereignis({ k: 'plattgemacht', wer: b.id, von: a.id, teil }); a.vwDa = 0; },
    vomGast(e, d) { wunsch(e, String(d.z || '')); },
    botZahl: (menschen, bots) => Math.max(bots, MIN_AFFEN - menschen),
    test: { enttarnen, wandelStart, umspringen, augenLeuchten, sicht, zielAffe, augenBald: () => { augenT = Math.min(augenT, 2.2); } },
  };
}
