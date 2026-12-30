// =====================================================================
//  ♟️ SCHACHTISCH im Minenschacht: wirklich spielbar.
//  Wer bei einem Sessel steht, dem gehört die Farbe. Sitzt niemand gegenüber, spielt der Computer.
//  Regeln und Computer kommen aus dem Schach-Spiel (../schach/regeln.js).
//  Online prüft der Gastgeber jeden Zug und schickt allen die Zug-Liste.
// =====================================================================
import { Schach, denken, von, nach, wird, D } from '../schach/regeln.js?v=1';

export function schachTisch(w, { x, z, grund = 0 }) {   // grund = wie hoch der Boden ist (gebaut wird bei 0, die Karte hebt alles an)
  const { THREE, kiste, deko } = w;
  const GROSS = 1.4, F = GROSS / 8, OBEN = 0.46;   // Brett-Größe, ein Feld, Höhe vom Brett
  const SITZ = { 1: { x, z: z + 1.2 }, '-1': { x, z: z - 1.2 } };   // Weiß unten (Süden), Schwarz oben
  const NAH = 0.95, STUFEN_NAME = ['', '🐣 Küken', '🐰 Hase', '🦊 Fuchs', '🦉 Eule', '🐉 Drache'];
  const wo = f => [x + ((f & 7) - 3.5) * F, z + (3.5 - (f >> 4)) * F];

  let zuege = [], stufe = 1, partie = new Schach();
  let figuren = null, zeichen = null, schilder = null, knoepfe = [], gewaehlt = -1, erlaubt = [];
  let helfer = null, denktNr = 0, warten = 0, sitzer = { 1: false, '-1': false }, kuehl = 0;
  const war = [false, false];

  // ---------- Figuren (gedrechselt wie im Schach-Spiel) ----------
  let FORM = null, FARBE = null;
  const formen = () => {
    const dreh = p => new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(r, y)), 20);
    const FUSS = [[0, 0], [0.36, 0], [0.38, 0.04], [0.37, 0.1], [0.3, 0.13], [0.31, 0.17], [0.27, 0.2]];
    const f = [null];
    f[1] = [dreh([...FUSS, [0.16, 0.3], [0.12, 0.46], [0.2, 0.5], [0.2, 0.53], [0.1, 0.55], [0.165, 0.62], [0.185, 0.7], [0.165, 0.78], [0.1, 0.85], [0, 0.875]])];
    const s = new THREE.Shape(); s.moveTo(-0.22, 0); s.bezierCurveTo(-0.3, 0.3, -0.27, 0.62, -0.06, 0.82); s.lineTo(-0.05, 0.96); s.lineTo(0.05, 0.84); s.bezierCurveTo(0.16, 0.78, 0.24, 0.66, 0.35, 0.53); s.bezierCurveTo(0.4, 0.46, 0.36, 0.38, 0.27, 0.38); s.bezierCurveTo(0.2, 0.42, 0.12, 0.44, 0.05, 0.42); s.bezierCurveTo(0.1, 0.3, 0.24, 0.2, 0.22, 0); s.closePath();
    f[2] = [dreh([...FUSS, [0.24, 0.24], [0, 0.24]]), new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.035, bevelSegments: 2, curveSegments: 8 }).translate(0, 0.21, -0.1).rotateY(Math.PI / 2)];
    f[3] = [dreh([...FUSS, [0.17, 0.34], [0.12, 0.72], [0.22, 0.76], [0.22, 0.8], [0.12, 0.83], [0.17, 0.92], [0.19, 1.0], [0.16, 1.12], [0.08, 1.24], [0.04, 1.27]]), new THREE.SphereGeometry(0.055, 10, 8).translate(0, 1.31, 0)];
    f[4] = [dreh([...FUSS, [0.21, 0.32], [0.19, 0.68], [0.27, 0.74], [0.28, 0.93], [0.2, 0.93], [0.2, 0.84], [0, 0.84]]), ...[0, 1, 2, 3, 4, 5].map(i => new THREE.BoxGeometry(0.1, 0.12, 0.13).translate(0, 0.97, 0.235).rotateY(i * Math.PI / 3))];
    f[5] = [dreh([...FUSS, [0.2, 0.36], [0.13, 0.9], [0.24, 0.96], [0.24, 1.0], [0.14, 1.03], [0.17, 1.14], [0.26, 1.33], [0.2, 1.34], [0.1, 1.4], [0, 1.42]]), new THREE.SphereGeometry(0.07, 10, 8).translate(0, 1.46, 0), ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => new THREE.SphereGeometry(0.045, 8, 6).translate(0, 1.36, 0.235).rotateY(i * Math.PI / 4))];
    f[6] = [dreh([...FUSS, [0.21, 0.36], [0.15, 0.98], [0.26, 1.04], [0.26, 1.09], [0.16, 1.12], [0.2, 1.24], [0.25, 1.42], [0.2, 1.47], [0.08, 1.53], [0, 1.54]]), new THREE.BoxGeometry(0.07, 0.28, 0.07).translate(0, 1.66, 0), new THREE.BoxGeometry(0.2, 0.07, 0.07).translate(0, 1.7, 0)];
    return f;
  };

  const figurenStellen = () => {
    if (!figuren) return;
    for (const o of [...figuren.children]) figuren.remove(o);
    for (let f = 0; f < 120; f++) {
      if (f & 0x88 || !partie.b[f]) continue;
      const p = partie.b[f], g = new THREE.Group(), [a, b] = wo(f);
      for (const geo of FORM[Math.abs(p)]) { const m = new THREE.Mesh(geo, FARBE[p > 0 ? 0 : 1]); m.castShadow = true; g.add(m); }
      g.position.set(a, OBEN, b); g.scale.setScalar(F * 0.95); g.rotation.y = (p < 0 ? Math.PI : 0) + (Math.abs(p) === 2 ? 0.95 : 0);
      figuren.add(g);
    }
  };
  const zeichenMalen = () => {
    if (!zeichen) return;
    for (const o of [...zeichen.children]) { zeichen.remove(o); o.geometry.dispose(); }
    const platte = (f, farbe, deck, gr = 0.94) => { const [a, b] = wo(f), m = new THREE.Mesh(new THREE.PlaneGeometry(F * gr, F * gr), new THREE.MeshBasicMaterial({ color: farbe, transparent: true, opacity: deck, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(a, OBEN + 0.004, b); zeichen.add(m); };
    const letzter = zuege[zuege.length - 1];
    if (letzter !== undefined) { platte(von(letzter), 0xffe14a, 0.35); platte(nach(letzter), 0xffe14a, 0.45); }
    if (partie.schach()) platte(partie.koenig[partie.dran], 0xff3030, 0.6);
    if (gewaehlt >= 0) { platte(gewaehlt, 0x40d8ff, 0.6); for (const zg of erlaubt) platte(nach(zg), 0x40ff60, 0.65, partie.b[nach(zg)] ? 1 : 0.5); }
  };
  // ---------- Schilder ----------
  const tafelBauen = (b, h, px, py) => {
    const c = document.createElement('canvas'); c.width = px; c.height = py;
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(b, h), new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide }));
    return { m, c, g: c.getContext('2d'), t, text: '' };
  };
  const beschriften = (s, text, farbe = '#fff0cc', grund = '#3a2414') => {
    if (s.text === text) return; s.text = text;
    const { g, c } = s;
    g.fillStyle = grund; g.fillRect(0, 0, c.width, c.height); g.strokeStyle = '#d8a860'; g.lineWidth = 6; g.strokeRect(3, 3, c.width - 6, c.height - 6);
    let gr = Math.round(c.height * 0.5); do { g.font = `bold ${gr}px sans-serif`; gr -= 3; } while (g.measureText(text).width > c.width - 40 && gr > 12);
    g.fillStyle = farbe; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, c.width / 2, c.height / 2 + 3);
    s.t.needsUpdate = true;
  };
  const stand = () => {
    const e = partie.ende();
    if (e) return e.art === 'matt' ? (e.sieger > 0 ? '🏆 Schachmatt! Weiß gewinnt' : '🏆 Schachmatt! Schwarz gewinnt') : '🤝 Unentschieden';
    if (!sitzer[1] && !sitzer[-1]) return '🪑 Stell dich an einen Sessel';
    if (!sitzer[partie.dran]) return '🤖 Der Computer denkt …';
    return partie.dran > 0 ? '⬜ Weiß ist dran' : '⬛ Schwarz ist dran';
  };
  const schilderMalen = () => {
    if (!schilder) return;
    for (const s of schilder.stand) beschriften(s, stand());
    beschriften(schilder.neu, '🔄 Neues Spiel');
    beschriften(schilder.stufe, `🤖 ${STUFEN_NAME[stufe]}`);
  };

  // ---------- Bauen ----------
  const bauen = S => {
    FORM = formen(); FARBE = [new THREE.MeshStandardMaterial({ color: 0xf3dcb4, roughness: 0.35 }), new THREE.MeshStandardMaterial({ color: 0x3a2119, roughness: 0.3 })];
    const hell = new THREE.MeshStandardMaterial({ color: 0xe8c795, roughness: 0.6 }), dunkel = new THREE.MeshStandardMaterial({ color: 0x8a5230, roughness: 0.6 });
    // Tisch
    const h = GROSS / 2 + 0.1;
    kiste(x - h, OBEN - 0.14, z - h, x + h, OBEN - 0.03, z + h, S.holz, 'holz');
    for (const a of [-1, 1]) for (const b of [-1, 1]) kiste(x + a * (h - 0.1) - 0.07, 0, z + b * (h - 0.1) - 0.07, x + a * (h - 0.1) + 0.07, OBEN - 0.14, z + b * (h - 0.1) + 0.07, S.holz, 'holz');
    for (let r = 0; r < 8; r++) for (let s = 0; s < 8; s++) { const [a, b] = wo(r * 16 + s); deko(new THREE.BoxGeometry(F, 0.03, F), (r + s) % 2 ? hell : dunkel, a, OBEN - 0.015, b, false); }
    // 2 Sessel
    for (const seite of [1, -1]) {
      const p = SITZ[seite], sz = p.z, ruecken = sz + seite * 0.5;
      kiste(p.x - 0.55, 0, sz - 0.45, p.x + 0.55, 0.3, sz + 0.45, S.rot, 'holz');
      kiste(p.x - 0.55, 0.3, ruecken - 0.1, p.x + 0.55, 1.35, ruecken + 0.1, S.rot, 'holz');
      for (const a of [-0.65, 0.55]) kiste(p.x + a, 0, sz - 0.45, p.x + a + 0.1, 0.58, sz + 0.45, S.holz, 'holz');
      deko(new THREE.BoxGeometry(0.9, 0.08, 0.7), seite > 0 ? FARBE[0] : FARBE[1], p.x, 0.34, sz, false);   // Kissen zeigt die Farbe
    }
    figuren = new THREE.Group(); zeichen = new THREE.Group(); w.gruppe.add(figuren, zeichen);
    // Anzeige hängt über dem Tisch, Knöpfe stehen rechts neben dem Brett
    const oben = [-1, 1].map(q => { const s = tafelBauen(2.2, 0.36, 660, 108); s.m.position.set(x, 1.75, z + q * 0.012); s.m.rotation.y = q > 0 ? 0 : Math.PI; s.m.material.side = THREE.FrontSide; w.gruppe.add(s.m); return s; });
    deko(new THREE.CylinderGeometry(0.015, 0.015, 6, 6), S.dunkel, x, 4.9, z, false);
    knoepfe = [];
    const knopf = (id, dz) => { const s = tafelBauen(0.62, 0.22, 372, 132); s.m.position.set(x + h + 0.34, OBEN + 0.02, z + dz); s.m.rotation.set(-Math.PI / 2, 0, Math.PI / 2); w.gruppe.add(s.m); knoepfe.push({ id, m: s.m }); return s; };
    schilder = { stand: oben, neu: knopf('neu', -0.34), stufe: knopf('stufe', 0.34) };
    kiste(x + h, OBEN - 0.14, z - 0.7, x + h + 0.7, OBEN, z + 0.7, S.holz, 'holz');
    zuege = []; partie = new Schach(); gewaehlt = -1; erlaubt = []; denktNr++;
    figurenStellen(); zeichenMalen(); schilderMalen();
  };

  // ---------- Stand setzen (kommt vom Gastgeber bzw. vom eigenen Spiel) ----------
  const setzen = ev => {
    if (!Array.isArray(ev.z)) return;
    const g = new Schach(); const l = [];
    for (const zg of ev.z.slice(0, 600)) { if (!g.zuege().includes(zg)) break; g.spielen(zg); l.push(zg); }
    const neu = l.length === zuege.length + 1;
    partie = g; zuege = l; stufe = Math.min(5, Math.max(1, ev.s | 0)); gewaehlt = -1; erlaubt = []; denktNr++; warten = 0.7;
    figurenStellen(); zeichenMalen(); schilderMalen();
    if (neu) { const k = w.klang(); if (k) k.ton(180, 0.07, 0.18, 'triangle'); }
  };
  const paket = () => ({ k: 'schach', z: zuege.slice(), s: stufe });

  const beim = (pos, seite) => Math.hypot(pos.x - SITZ[seite].x, pos.z - SITZ[seite].z) < NAH && pos.y > grund - 0.5 && pos.y < grund + 2;
  // Wunsch von einem Spieler (beim Gastgeber oder alleine). verteilen(ev) schickt den neuen Stand an alle.
  const wunsch = (a, wer, verteilen) => {
    if (!a || !wer || Math.hypot(wer.pos.x - x, wer.pos.z - z) > 4.5) return;
    if (a.art === 'neu') verteilen({ k: 'schach', z: [], s: stufe });
    else if (a.art === 'stufe') verteilen({ k: 'schach', z: zuege.slice(), s: stufe % 5 + 1 });
    else if (a.art === 'zug' && !partie.ende() && beim(wer.pos, partie.dran) && partie.zuege().includes(a.z)) verteilen({ k: 'schach', z: [...zuege, a.z], s: stufe });
  };

  // ---------- 🤖 Der Computer ----------
  const computerZug = verteilen => {
    const nr = ++denktNr, fertig = zg => { if (nr !== denktNr || !zg) return; denktNr++; verteilen({ k: 'schach', z: [...zuege, zg], s: stufe }); };
    const selbst = () => { const g = new Schach(); for (const zg of zuege) g.spielen(zg); fertig(denken(g, Math.min(stufe, 3))); };
    if (helfer === null) {
      try { helfer = new Worker(new URL('../schach/denker.js?v=1', import.meta.url), { type: 'module' }); }
      catch (e) { helfer = false; }
    }
    if (!helfer) return selbst();
    helfer.onmessage = e => { if (e.data.nr === nr) fertig(e.data.zug); };
    helfer.onerror = () => { helfer = false; if (nr === denktNr) selbst(); };
    helfer.postMessage({ nr, stufe, zuege: zuege.slice() });
  };
  let rechnetFuer = -1;

  // ---------- 🖱️ Bedienen ----------
  const strahl = new THREE.Raycaster(), ebene = new THREE.Plane(new THREE.Vector3(0, 1, 0), -(OBEN + grund)), punkt = new THREE.Vector3(), blick = new THREE.Vector3();
  const feldBei = p => { const s = Math.floor((p.x - x) / F + 4), r = Math.floor((z - p.z) / F + 4); return s >= 0 && s < 8 && r >= 0 && r < 8 ? r * 16 + s : -1; };
  const tisch = { bauen, setzen, paket, wunsch, zielt: false,
    // Läuft jedes Bild, auch im Menü: nur die Anzeige
    bild() { schilderMalen(); },
    // Läuft im Spiel. g = { ich, hand, vr, kamera, leute, gast, wuenschen(a), verteilen(ev) }
    steuern(dt, g) {
      const { ich } = g;
      kuehl -= dt; warten -= dt;
      const da = { 1: g.leute.some(e => beim(e.pos, 1)), '-1': g.leute.some(e => beim(e.pos, -1)) };
      sitzer = da;
      // Computer spielt, wenn gegenüber niemand steht (nur beim Gastgeber / alleine)
      if (!g.gast && zuege.length !== rechnetFuer && warten <= 0 && !da[partie.dran] && da[-partie.dran] && !partie.ende()) { rechnetFuer = zuege.length; computerZug(g.verteilen); }
      if (da[partie.dran] && rechnetFuer === zuege.length) { denktNr++; rechnetFuer = -1; }   // jemand setzt sich hin → der Mensch zieht
      // Was habe ich angetippt?
      const nahDran = Math.hypot(ich.pos.x - x, ich.pos.z - z) < 4;
      let treffer = null; tisch.zielt = false;
      if (nahDran && g.vr.an) {
        for (let i = 0; i < 2; i++) {
          const h = ich.haende[i];
          const k = knoepfe.find(k => Math.hypot(h.x - k.m.position.x, h.z - k.m.position.z) < 0.2 && Math.abs(h.y - k.m.position.y) < 0.14);
          const f = Math.abs(h.y - grund - OBEN - 0.08) < 0.14 ? feldBei(h) : -1;
          const t = k ? { knopf: k.id } : f >= 0 ? { feld: f } : null;
          if (t && !war[i]) treffer = t;
          war[i] = !!t;
        }
      } else if (nahDran) {
        strahl.set(g.kamera.position, g.kamera.getWorldDirection(blick)); strahl.far = 3.2;
        const kn = strahl.intersectObjects(knoepfe.map(k => k.m), false)[0];
        let ziel = kn ? { knopf: knoepfe.find(k => k.m === kn.object).id } : null;
        if (!ziel && strahl.ray.intersectPlane(ebene, punkt) && punkt.distanceTo(g.kamera.position) < 3.2) { const f = feldBei(punkt); if (f >= 0) ziel = { feld: f }; }
        tisch.zielt = !!ziel;
        for (let i = 0; i < 2; i++) { const d = g.hand[i].gedrueckt; if (d && !war[i] && ziel) treffer = ziel; war[i] = d; }
      }
      if (!treffer || kuehl > 0) return;
      kuehl = 0.2;
      if (treffer.knopf) { g.wuenschen({ art: treffer.knopf }); return; }
      const f = treffer.feld, meins = da[partie.dran] && beim(ich.pos, partie.dran);
      if (!meins || partie.ende()) return;
      const zg = erlaubt.find(e => nach(e) === f && (!wird(e) || wird(e) === D));   // am Ende wird der Bauer zur Dame
      if (zg !== undefined) { gewaehlt = -1; erlaubt = []; g.wuenschen({ art: 'zug', z: zg }); }
      else if (partie.b[f] * partie.dran > 0) { gewaehlt = f; erlaubt = partie.zuege().filter(e => von(e) === f); }
      else { gewaehlt = -1; erlaubt = []; }
      zeichenMalen();
    },
    test: { SITZ, wo, OBEN: OBEN + grund, get zuege() { return zuege; }, get partie() { return partie; }, get stufe() { return stufe; }, get sitzer() { return sitzer; } },
  };
  return tisch;
}
