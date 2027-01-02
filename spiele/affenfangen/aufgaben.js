// 📋 Tagesaufgaben: jeden Tag 3 neue Aufgaben (Mine, Affe, Monster), für alle Spieler gleich.
// Gezählt wird nur, was ICH selbst mache. Alle Ereignisse kommen durch ereignis() – beim Gastgeber UND beim Gast.
const KEY = 'affenfangen-aufgaben';
const ALLE_3 = 25, SERIE_PLUS = 5, SERIE_MAX = 5;   // Extra-Bananen: 25 + 5 pro Serien-Tag (höchstens +25)
const UEBERLEBEN = ['lava', 'jagd', 'raeuber', 'ein', 'zwei', 'parasit', 'verwandlung', 'ausscheidung'];   // in diesen Modi kann ein Affe „überleben“

// art = was zählt (siehe zaehlen()), ziel = wie viel, lohn = 🍌
export const AUFGABEN = {
  mine: [
    { id: 'beute', art: 'beute', ziel: 6, lohn: 15, text: 'Sammle 6 Beute-Stücke ein', tipp: 'In der Mine oder im Bunker neben der Lobby' },
    { id: 'verkauf', art: 'schrauben', ziel: 60, lohn: 15, text: 'Verkaufe Beute für 60 🔩', tipp: 'Bring deine Beute zum ♻️ Recycler' },
    { id: 'erz', art: 'erz', ziel: 3, lohn: 20, text: 'Hau 3 Kristalle oder Goldklumpen kaputt', tipp: 'In der Mine mit R – eine Holz-Spitzhacke kostet 50 🔩' },
    { id: 'karte', art: 'karte', ziel: 1, lohn: 15, text: 'Finde die Schlüsselkarte', tipp: 'Sie liegt auf einem Schreibtisch im Büro vom Bunker' },
    { id: 'tresor', art: 'tresor', ziel: 1, lohn: 20, text: 'Öffne den Tresor', tipp: 'Hol die Schlüsselkarte aus dem Büro und halte sie an den Kasten' },
    { id: 'dynamit', art: 'dynamit', ziel: 1, lohn: 20, text: 'Wirf 1 Dynamit in der Mine', tipp: 'Im Laden für 40 🔩 kaufen, dann G drücken' },
    { id: 'falle', art: 'falle', ziel: 1, lohn: 20, text: 'Stell 1 Bärenfalle auf', tipp: 'Im Laden für 60 🔩 kaufen, dann in der Mine F drücken' },
  ],
  affe: [
    { id: 'leben1', art: 'ueberlebt', ziel: 1, lohn: 20, text: 'Überlebe 1 Runde als Affe', tipp: 'Zum Beispiel in Monster-Seuche oder „1 Monster“' },
    { id: 'runden', art: 'runde', ziel: 2, lohn: 15, text: 'Spiele 2 Runden bis zum Ende', tipp: 'Egal welcher Modus, nur nicht Sandbox' },
    { id: 'karten', art: 'karten', ziel: 2, lohn: 20, text: 'Spiele auf 2 verschiedenen Karten', tipp: 'Immer eine Runde bis zum Ende' },
    { id: 'wandlauf', art: 'wandlauf', ziel: 6, lohn: 15, text: 'Mach 6 Wall-Runs', tipp: 'Spring schnell und schräg an eine Wand' },
    { id: 'wandsprung', art: 'wandsprung', ziel: 3, lohn: 15, text: 'Mach 3 Wandsprünge', tipp: 'Drück beim Wall-Run die Leertaste' },
    { id: 'speedrun', art: 'srziel', ziel: 1, lohn: 20, text: 'Komm beim Speedrun ins Ziel', tipp: 'Abgestürzt? Mit T geht es zurück zum letzten Tor' },
    { id: 'befreien', art: 'befreit', ziel: 2, lohn: 20, text: 'Befreie 2 Räuber aus dem Gefängnis', tipp: 'Räuber und Gendarm: Berühr als Räuber den Käfig' },
    { id: 'seeker', art: 'ueberlebt', modus: 'ein', ziel: 1, lohn: 20, text: 'Überlebe 1 Runde „1 Monster“', tipp: 'Halte als Affe 2 Minuten durch' },
    { id: 'raeuber', art: 'ueberlebt', modus: 'raeuber', ziel: 1, lohn: 20, text: 'Sei am Ende ein freier Räuber', tipp: 'Räuber und Gendarm: Lass dich nicht einsperren' },
  ],
  monster: [
    { id: 'fang3', art: 'fang', ziel: 3, lohn: 15, text: 'Fang 3 Affen als Monster', tipp: 'In Monster-Seuche wirst du ein Monster, wenn dich eins fängt' },
    { id: 'fang6', art: 'fang', ziel: 6, lohn: 25, text: 'Fang 6 Affen als Monster', tipp: 'In Monster-Seuche wirst du ein Monster, wenn dich eins fängt' },
    { id: 'runde2', art: 'rundenfang', ziel: 2, lohn: 20, text: 'Fang 2 Affen in einer Runde', tipp: 'Mit mehr Bots und mehr Start-Monstern geht es leichter' },
    { id: 'dran', art: 'fang', modus: 'fangen', ziel: 2, lohn: 15, text: 'Fang 2 Affen in Klassisch Fangen', tipp: 'Bist du dran? Dann lauf hinterher!' },
    { id: 'jagd', art: 'fang', modus: 'jagd', ziel: 3, lohn: 20, text: 'Fang 3 Affen in Immer-Wieder-Fangen', tipp: 'Stell mehr Start-Monster ein, dann bist du öfter eins' },
    { id: 'teile', art: 'teil', ziel: 4, lohn: 20, text: 'Hau als Monster 4 Arme oder Schwänze ab', tipp: 'Ziel mit dem Fadenkreuz auf Arm oder Schwanz' },
    { id: 'werfen', art: 'werfen', ziel: 3, lohn: 15, text: 'Wirf als Monster 3 Plüsch-Teile', tipp: 'Gefangene Affen bleiben liegen: Q halten = nehmen, loslassen = werfen' },
  ],
};
const GRUPPEN = Object.keys(AUFGABEN), BILD = { mine: '⛏️', affe: '🐒', monster: '👹' };

// ---------- 📅 Welcher Tag, welche Aufgaben? ----------
export const tagNr = (d = new Date()) => Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);   // Ortszeit vom Gerät
function gemischt(n, saat) {
  let s = saat >>> 0; const z = () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const l = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const k = Math.floor(z() * (i + 1)); [l[i], l[k]] = [l[k], l[i]]; } return l;
}
// Jede Gruppe wird durchgemischt und dann der Reihe nach gespielt: so kommt jede Aufgabe dran, bevor sich eine wiederholt
export function aufgabenVom(tag) {
  return GRUPPEN.map((g, i) => {
    const l = AUFGABEN[g], n = l.length, c = Math.floor(tag / n), m = k => gemischt(n, k * 7919 + i * 101 + 17), jetzt = m(c);
    const p = tag - c * n; let nr = jetzt[p];
    if (p < 2 && jetzt[0] === m(c - 1)[n - 1]) nr = jetzt[1 - p];   // nicht zweimal hintereinander dieselbe
    return { ...l[nr], gruppe: g };
  });
}

// ---------- 📋 Zählen, belohnen, anzeigen ----------
export function aufgabenBauen(w) {
  const { THREE } = w;
  let notfall = null;   // falls localStorage nicht geht: wenigstens bis zum Neuladen merken
  function laden() {
    let s = notfall; if (!s) try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) { /* egal */ }
    if (!s || typeof s !== 'object') s = {};
    if (!s.tage || typeof s.tage !== 'object') s.tage = {};
    s.serie = Math.max(0, Math.floor(+s.serie) || 0); s.serieTag = Math.floor(+s.serieTag) || 0; return s;
  }
  function sichern(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); notfall = null; } catch (e) { notfall = s; } }
  function tagVon(s, tag) {   // p = Fortschritt, b = schon belohnt, k = Karten, alle = Extra-Belohnung schon bekommen
    const t = s.tage[tag]; if (t && typeof t === 'object') { if (!t.p || typeof t.p !== 'object') t.p = {}; if (!Array.isArray(t.b)) t.b = []; if (!Array.isArray(t.k)) t.k = []; return t; }
    return s.tage[tag] = { p: {}, b: [], k: [], alle: 0 };
  }
  const serieJetzt = (s, tag) => s.serieTag === tag || s.serieTag === tag - 1 ? s.serie : 0;
  const extraFuer = serie => ALLE_3 + SERIE_PLUS * Math.min(SERIE_MAX, Math.max(0, serie - 1));

  function zaehlen(art, n = 1) {
    const modus = w.spiel.modus; if (modus === 'sandbox' || !(n > 0)) return;   // 🧪 Sandbox zählt nicht
    const tag = tagNr(), liste = aufgabenVom(tag); if (!liste.some(a => a.art === art && (!a.modus || a.modus === modus))) return;
    const s = laden(), t = tagVon(s, tag), neu = []; let lohn = 0, extra = 0, anders = false;
    for (const a of liste) {
      if (a.art !== art || (a.modus && a.modus !== modus) || t.b.includes(a.id)) continue;
      const alt = +t.p[a.id] || 0; let x = alt + n;
      if (art === 'rundenfang') x = Math.max(alt, n);
      if (art === 'karten') { const k = w.karte().id; if (!t.k.includes(k)) t.k.push(k); x = t.k.length; }
      x = Math.min(a.ziel, x); if (x === alt) continue;
      t.p[a.id] = x; anders = true;
      if (x >= a.ziel) { t.b.push(a.id); neu.push(a); lohn += a.lohn; }
    }
    if (!anders) return;
    if (neu.length && !t.alle && liste.every(a => t.b.includes(a.id))) {
      t.alle = 1; s.serie = s.serieTag === tag - 1 ? s.serie + 1 : 1; s.serieTag = tag; extra = extraFuer(s.serie);
    }
    for (const k of Object.keys(s.tage).map(Number).sort((a, b) => b - a).slice(30)) if (k !== tag) delete s.tage[k];   // alte Tage aufräumen
    sichern(s);   // ERST merken, DANN belohnen: so gibt es nichts doppelt
    if (lohn + extra) { w.bananen(lohn + extra, extra ? 'Alle Aufgaben!' : 'Aufgabe geschafft!'); hinweis(neu, extra); }
    anzeigeT = 0;
  }

  // ---------- 👂 Spiel-Ereignisse → Aufgaben ----------
  let runde = { ich: null };
  const FANG = { lava: 1, jagdfang: 1, knast: 1, plattgemacht: 1, dran: 1, schleim: 1 };
  function ereignisZaehlen(ev) {
    const ich = w.ich(); if (!ich || !ev) return;
    const mich = ev.wer === ich.id, meins = ev.von === ich.id;
    if (ev.k === 'ba') {
      if (!mich) return;
      if (ev.a === 'nimm') { const art = w.dingArt(ev.n); if (art === 'karte') zaehlen('karte'); else if (art && art !== 'sicherung') zaehlen('beute'); }
      else if (ev.a === 'verkauft') zaehlen('schrauben', Math.floor(+ev.g) || 0);
      else if (ev.a === 'erz') { if (!(+ev.hp > 0)) zaehlen('erz'); }
      else if (ev.a === 'kartedrin') zaehlen('tresor');
      else if (ev.a === 'dyn') zaehlen('dynamit');
      else if (ev.a === 'falle') zaehlen('falle');
      return;
    }
    if (ev.k === 'los') { runde = { ich, voll: true, lava: Array.isArray(ev.lava) && ev.lava.includes(ich.id), raus: false, faenge: 0 }; return; }
    if (runde.ich !== ich) neuDabei(ich);
    if (ev.k === 'vwsieg') { if (mich) runde.lava = true; return; }   // 🎭 der Verwandler hat nicht „überlebt“
    if (ev.k === 'asraus') { if (Array.isArray(ev.raus) && ev.raus.includes(ich.id)) runde.raus = true; runde.lava = Array.isArray(ev.lava) && ev.lava.includes(ich.id); return; }   // 🚪 Ausscheidung: neue Monster
    if (FANG[ev.k]) {
      if (mich) { if (ev.k === 'knast' || ev.k === 'plattgemacht' || ev.k === 'schleim') runde.raus = true; else if (ev.k !== 'jagdfang') runde.lava = true; }
      else if (meins) { if (ev.k === 'dran') runde.lava = false; zaehlen('fang'); zaehlen('rundenfang', ++runde.faenge); }
    }
    else if (ev.k === 'ausbruch' && Array.isArray(ev.wer)) { if (ev.wer.includes(ich.id)) runde.raus = false; else if (meins) zaehlen('befreit', ev.wer.length); }
    else if (ev.k === 'abgerissen') { if (meins && !mich && ev.teil !== 'kopf') zaehlen('teil'); }
    else if (ev.k === 'kp') { if (meins && ev.a === 'los') zaehlen('werfen'); }
    else if (ev.k === 'srziel') { if (mich) zaehlen('srziel'); }
    else if (ev.k === 'ende') {
      if (!runde.voll && performance.now() - runde.seit < 30000) return;   // erst ganz am Schluss dazugekommen
      const m = w.spiel.modus, monster = runde.lava ?? !!ich.lava, raus = runde.raus ?? !!(ich.knast || ich.schleim);
      if (UEBERLEBEN.includes(m) && !monster && !raus && !(m === 'jagd' && w.spiel.faenge >= w.jagdZiel)) zaehlen('ueberlebt');
      zaehlen('runde'); zaehlen('karten');
    }
  }
  const neuDabei = ich => { runde = { ich, voll: false, seit: performance.now(), faenge: 0 }; };   // mitten in der Runde dazugekommen
  const sicher = f => (...a) => { try { f(...a); } catch (e) { console.warn('Tagesaufgaben', e); } };   // darf nie das Spiel kaputt machen

  // ---------- ✅ kurze Meldung ----------
  let toast = null, toastT = 0;
  function hinweis(neu, extra) {
    if (!toast) { toast = document.createElement('div'); toast.id = 'aufgabeToast'; toast.style.cssText = 'position:fixed;left:50%;bottom:8.6rem;transform:translateX(-50%);box-sizing:border-box;width:max-content;max-width:min(26rem,92vw);background:#123a5ae8;border:3px solid #ffd23f;color:#fff;font-weight:800;font-size:1.05rem;line-height:1.35;text-align:center;padding:.45rem .9rem;border-radius:.9rem;z-index:21;pointer-events:none;transition:opacity .4s;'; document.body.appendChild(toast); }
    toast.innerHTML = neu.map(a => `<div style="color:#ffd23f">✅ Aufgabe geschafft!</div><div>${a.text}</div>`).join('') + (extra ? '<div style="color:#8dffa8">🎉 Alle 3 Aufgaben geschafft!</div>' : '');
    toast.style.opacity = 1; clearTimeout(toastT); toastT = setTimeout(() => { toast.style.opacity = 0; }, extra ? 6000 : 4000);
    if (w.spiel.laeuft) w.SFX.sieg();
  }

  // ---------- 🖼️ Tafel in der Lobby + Kasten im Menü ----------
  function stand() {
    const tag = tagNr(), s = laden(), t = tagVon(s, tag), serie = serieJetzt(s, tag);
    return { tag, serie, alle: !!t.alle, extra: extraFuer(t.alle ? serie : serie + 1), liste: aufgabenVom(tag).map(a => { const fertig = t.b.includes(a.id); return { ...a, fertig, hab: fertig ? a.ziel : Math.min(a.ziel, +t.p[a.id] || 0) }; }) };
  }
  const serieText = n => n === 1 ? '🔥 Serie: 1 Tag' : `🔥 Serie: ${n} Tage`;
  const extraText = z => z.alle ? '🎉 Alle 3 geschafft! Morgen gibt es neue.' : `🎁 Alle 3 geschafft: +${z.extra} 🍌 extra`;
  function menuMalen(z) {
    const el = document.getElementById('aufgaben'); if (!el) return;
    el.innerHTML = `<div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:0 .8rem"><b style="color:#ffd23f">📋 Tagesaufgaben</b><span>${serieText(z.serie)}</span></div>` + z.liste.map(a =>
      `<div style="display:flex;gap:.5rem;align-items:center;margin-top:.45rem"><span style="font-size:1.3rem">${a.fertig ? '✅' : BILD[a.gruppe]}</span><div style="flex:1;min-width:0"><div style="font-weight:bold;${a.fertig ? 'opacity:.7' : ''}">${a.text}</div>${a.fertig ? '' : `<div style="font-size:.8rem;opacity:.8">${a.tipp}</div>`}<div style="height:.35rem;margin-top:.2rem;border-radius:.3rem;background:#06180d;overflow:hidden"><div style="height:100%;width:${a.hab / a.ziel * 100}%;background:${a.fertig ? '#5fe07f' : '#ffb703'}"></div></div></div><span style="text-align:right;white-space:nowrap;font-size:.85rem"><b>${a.hab}/${a.ziel}</b><br><span>+${a.lohn} 🍌</span></span></div>`).join('') + `<div style="margin-top:.5rem;color:#ffe14a">${extraText(z)}</div>`;
  }
  let tafel = null, c = null, tex = null, stoff = null;
  const TB = 6.2, TH = 3.5;
  function tafelBauen() {   // Ostwand der Lobby, zwischen Karten-Tor und rechtem Tablet
    if (!c) {
      c = document.createElement('canvas'); c.width = 1240; c.height = 700; tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
      stoff = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
    }
    tafel = new THREE.Mesh(new THREE.PlaneGeometry(TB, TH), stoff); tafel.name = 'aufgabenTafel';
    tafel.position.set(-13.09, 3.15, 4.9); tafel.rotation.y = -Math.PI / 2; w.gruppe.add(tafel);
    const rahmen = new THREE.Mesh(new THREE.BoxGeometry(TB + 0.24, TH + 0.24, 0.06), new THREE.MeshStandardMaterial({ color: 0xffb703, roughness: 0.5 })); rahmen.position.z = -0.04; tafel.add(rahmen);
  }
  function tafelMalen(z) {
    const g = c.getContext('2d'), B = c.width, H = c.height;
    const text = (t, x, y, gr, farbe, breit, wo = 'left') => { g.fillStyle = farbe; g.textAlign = wo; g.font = `bold ${gr}px sans-serif`; while (gr > 14 && g.measureText(t).width > breit) { gr -= 2; g.font = `bold ${gr}px sans-serif`; } g.fillText(t, x, y); };
    g.textBaseline = 'middle'; g.fillStyle = '#10283c'; g.fillRect(0, 0, B, H); g.fillStyle = '#17405f'; g.fillRect(0, 0, B, 104);
    text('📋 TAGESAUFGABEN', 36, 54, 60, '#ffd23f', 740); text(serieText(z.serie), B - 36, 54, 42, '#ffb070', 400, 'right');
    z.liste.forEach((a, i) => {
      const y = 122 + i * 160; g.fillStyle = a.fertig ? '#1c5236' : '#1a3a54'; g.fillRect(24, y, B - 48, 146);
      text(a.fertig ? '✅' : BILD[a.gruppe], 80, y + 60, 60, '#fff', 90, 'center');
      text(a.text, 146, y + 42, 46, a.fertig ? '#a8f0bc' : '#ffffff', 800); text(a.tipp, 146, y + 88, 30, '#a9c6dc', 800);
      g.fillStyle = '#0a1a28'; g.fillRect(146, y + 114, 800, 16); g.fillStyle = a.fertig ? '#5fe07f' : '#ffb703'; g.fillRect(146, y + 114, 800 * a.hab / a.ziel, 16);
      text(`${a.hab}/${a.ziel}`, B - 48, y + 44, 50, '#ffffff', 200, 'right'); text(`+${a.lohn} 🍌`, B - 48, y + 102, 40, '#ffe14a', 200, 'right');
    });
    text(extraText(z), B / 2, 652, 44, z.alle ? '#8dffa8' : '#ffe14a', B - 80, 'center'); tex.needsUpdate = true;
  }
  let anzeigeT = 0, menuAlt = '', tafelAlt = '';
  function update() {   // jedes Bild; nachgeschaut wird nur 2× pro Sekunde (auch wegen Mitternacht)
    const jetzt = performance.now(); if (jetzt < anzeigeT) return; anzeigeT = jetzt + 500;
    const ich = w.ich(); if (w.spiel.laeuft && ich && runde.ich !== ich) neuDabei(ich);
    const inLobby = w.spiel.laeuft && w.karte() && w.karte().lobby; if (w.spiel.laeuft && !inLobby) return;
    const z = stand(), neu = JSON.stringify(z);
    if (!w.spiel.laeuft && neu !== menuAlt) { menuAlt = neu; menuMalen(z); }
    if (inLobby) { const da = tafel && tafel.parent === w.gruppe; if (!da) tafelBauen(); if (!da || neu !== tafelAlt) { tafelAlt = neu; tafelMalen(z); } }
  }
  return { ereignis: sicher(ereignisZaehlen), tat: sicher(zaehlen), update: sicher(update), stand };
}
