/* ===================================================================
   📱 Handysteuerung für das Farming-Spiel (v88)
   Nutzt die gemeinsame Bibliothek ../../handy.js
   - Joystick links = WASD (laufen / fahren / lenken)
   - Rechts wischen = Kamera drehen (wie Maus gedrückt halten + ziehen)
   - Im Baumodus: auf den Boden tippen = bauen
   - ☰ oben = "Mehr"-Menü mit allen anderen Tasten
   Am PC ändert diese Datei gar nichts (nur mit ?handy=1 zum Testen).
   =================================================================== */
(function () {
  'use strict';
  if (!window.Handy || !Handy.aktiv) return;

  const F = () => window.farmHandy;
  const Z = () => { try { return F() ? F().zustand() : {}; } catch (e) { return {}; } };
  const $ = id => document.getElementById(id);
  const canvas = () => (F() && F().canvas) || document.querySelector('canvas');

  // ---------- Tasten schicken ----------
  function tipp(t) { Handy.tippen(t); }
  function shiftTipp(t) {   // z. B. Shift + X = nächstes Lied im Radio
    const o = { key: t.toUpperCase(), code: 'Key' + t.toUpperCase(), keyCode: t.toUpperCase().charCodeAt(0), shiftKey: true, bubbles: true, cancelable: true };
    document.body.dispatchEvent(new KeyboardEvent('keydown', o));
    setTimeout(() => document.body.dispatchEvent(new KeyboardEvent('keyup', o)), 80);
  }
  function zoomen(richtung) {   // Mausrad nachmachen
    const c = canvas(); if (!c) return;
    c.dispatchEvent(new WheelEvent('wheel', { deltaY: richtung * 250, bubbles: true, cancelable: true }));
  }
  // Im Baumodus: Tippen auf den Bildschirm = dort bauen (Maus hinbewegen + klicken)
  function antippen(e) {
    if (!Z().bauen) return;
    const c = canvas(); if (!c) return;
    const o = { bubbles: true, cancelable: true, clientX: e.clientX, clientY: e.clientY, button: 0, view: window };
    c.dispatchEvent(new MouseEvent('mousedown', Object.assign({ buttons: 1 }, o)));
    c.dispatchEvent(new MouseEvent('mousemove', Object.assign({ buttons: 1, movementX: 0, movementY: 0 }, o)));
    c.dispatchEvent(new MouseEvent('mouseup', o));
    c.dispatchEvent(new MouseEvent('click', o));
  }

  // ---------- Wann sind Joystick und Knöpfe zu sehen? ----------
  // Nicht, wenn ein Menü offen ist – dann tippst du direkt auf die Knöpfe im Menü.
  const MENUES = ['haendler', 'saatpanel', 'emotepanel', 'hofpanel', 'helferpanel', 'auftragpanel', 'album', 'werkbank',
    'festpanel', 'festpopup', 'faerbpanel', 'melkpanel', 'angeln', 'fang'];
  function offen(id) { const e = $(id); return !!e && getComputedStyle(e).display !== 'none'; }
  let mehrOffen = false;
  function menueOffen() {
    if (mehrOffen || document.documentElement.classList.contains('handy-mp')) return true;
    if (MENUES.some(offen)) return true;
    try { if (F() && F().karteOffen()) return true; } catch (e) { /* egal */ }
    return false;
  }

  // ---------- Das "☰ Mehr"-Menü ----------
  let mehr = null;
  function knopf(eltern, text, tun, aktivMarkiert) {
    const b = document.createElement('button');
    b.innerHTML = text;
    if (aktivMarkiert) b.className = 'aktiv';
    b.addEventListener('click', e => { e.preventDefault(); b.blur(); mehrZeigen(false); tun(); });
    eltern.appendChild(b);
  }
  function gruppe(titel) {
    const h = document.createElement('div'); h.className = 'fmTitel'; h.textContent = titel; mehr.appendChild(h);
    const g = document.createElement('div'); g.className = 'fmGruppe'; mehr.appendChild(g);
    return g;
  }
  function mehrMalen() {
    const z = Z();
    mehr.innerHTML = '<div class="fmKopf"><b>☰ Mehr</b><button id="fmZu">✖ Zu</button></div>';
    mehr.querySelector('#fmZu').addEventListener('click', () => mehrZeigen(false));

    let g = gruppe('🧺 Handeln');
    knopf(g, '💰 Verkaufen', () => tipp('v'));
    knopf(g, '⛽ Tanken', () => tipp('t'));
    knopf(g, '📥 Einlagern', () => tipp('l'));
    knopf(g, '📤 Aus Silo holen', () => tipp('u'));
    knopf(g, '🔁 Überladen', () => tipp('o'));
    knopf(g, '🔗 Kuppeln', () => tipp('h'));
    knopf(g, '🌾 Weizen-Saat', () => tipp('g'));
    knopf(g, '🌱 Saatgut-Laden', () => tipp('y'));
    knopf(g, '🏷️ Feld kaufen', () => tipp('k'));
    knopf(g, '✋ Benutzen', () => tipp('p'));
    if (z.zuFuss) knopf(g, z.saege ? '🪚 Säge weg' : '🪚 Motorsäge', () => tipp('q'));
    knopf(g, '💤 Schlafen', () => tipp('z'));

    g = gruppe('📂 Menüs');
    knopf(g, z.bauen ? '🏗️ Baumodus aus' : '🏗️ Baumodus', () => tipp('b'), z.bauen);
    knopf(g, '🛒 Händler', () => tipp('n'));
    knopf(g, '📋 Aufträge', () => tipp('ä'));
    knopf(g, '🗺️ Karte', () => tipp('ü'));
    knopf(g, '👷 Helfer', () => tipp('Tab'));
    knopf(g, '🎨 Färben', () => tipp('#'));
    knopf(g, '🏆 Dorffest', () => $('btn-fest') && $('btn-fest').click());
    knopf(g, '📖 Fisch-Album', () => tipp('c'));
    if (z.zuFuss) knopf(g, '🤫 Tanzen', () => F() && F().emotes());
    knopf(g, '🌐 Mehrspieler', () => document.documentElement.classList.add('handy-mp'));
    knopf(g, document.documentElement.classList.contains('handy-hud-aus') ? '📊 Infos zeigen' : '📊 Infos verstecken',
      () => document.documentElement.classList.toggle('handy-hud-aus'));
    knopf(g, '🔄 Neues Spiel', () => $('btn-neu') && $('btn-neu').click());

    if (z.fahrzeug) {
      g = gruppe('🚜 Fahrzeug');
      const ger = (F() && F().geraete()) || [];
      for (const x of ger) knopf(g, `${x.emoji} ${x.name}`, () => tipp(x.taste), x.an);
      knopf(g, z.pferd ? '🐴 Wiehern' : '📯 Hupe', () => tipp('ö'));
      if (!z.flug && !z.kran) {
        knopf(g, '📻 Radio-Sender', () => tipp('x'));
        knopf(g, '⏭️ Nächstes Lied', () => shiftTipp('x'));
      }
      if (z.handGang) {
        knopf(g, '⚙️ Handschaltung an/aus', () => tipp('0'));
        knopf(g, '⬆️ Gang hoch', () => tipp('+'));
        knopf(g, '⬇️ Gang runter', () => tipp('-'));
      }
      if (z.pferd) knopf(g, '🐴🧍 Pferde-Turm', () => tipp('9'));
      if (z.flug) ['⚪', '🔴', '🟡', '🟢', '🔵', '🟣'].forEach((f, i) => knopf(g, `${f} Rauch ${i}`, () => tipp(String(i))));
      if (z.mensch) { knopf(g, '6️⃣ Sechs', () => tipp('6')); knopf(g, '7️⃣ Sieben', () => tipp('7')); }
    } else if (z.mitfahrt) {
      g = gruppe('🪑 Beifahrer');
      knopf(g, '📻 Radio-Sender', () => tipp('x'));
      knopf(g, '⏭️ Nächstes Lied', () => shiftTipp('x'));
    }

    g = gruppe('⚙️ Einstellungen');
    knopf(g, '👁️ Ansicht wechseln', () => tipp('f'));
    knopf(g, '🔍 Näher', () => zoomen(-1));
    knopf(g, '🔭 Weiter weg', () => zoomen(1));
    knopf(g, '🔊 Ton an/aus', () => tipp('m'));
    knopf(g, '🎵 Musik an/aus', () => tipp('j'));
  }
  function mehrZeigen(an) {
    mehrOffen = an;
    if (an) mehrMalen();
    mehr.style.display = an ? 'block' : 'none';
  }

  // ---------- Aussehen auf dem Handy ----------
  const css = document.createElement('style');
  css.textContent = `
  html.ist-handy #hud{top:56px;left:8px;width:175px;padding:6px 9px;font-size:11px;line-height:1.35;max-height:calc(100vh - 70px)}
  html.ist-handy #hud h2{font-size:14px;margin:0 0 3px}
  html.ist-handy #hud > button:not(.fb-knopf), html.ist-handy #hud input[type=range]{display:none}
  html.ist-handy #bauleiste button:not(.aktiv){display:none}
  html.ist-handy.handy-hud-aus #hud{display:none}
  html.ist-handy #help{display:none!important}
  html.ist-handy #meldung{top:58px;font-size:14px;max-width:70vw}
  html.ist-handy #mp-box{display:none}
  html.ist-handy.handy-mp #mp-box{display:block;z-index:2147483100;top:50%;left:50%;right:auto;transform:translate(-50%,-50%);font-size:16px}
  #fmMpZu{display:none}
  html.handy-mp #fmMpZu{display:inline-block}
  #farmMehr{display:none;position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:2147483100;
    width:min(680px,96vw);max-height:90vh;overflow-y:auto;padding:10px 12px;background:#17251df2;color:#fff;
    border-radius:14px;box-shadow:0 8px 40px #0009;font-family:Arial,sans-serif;overscroll-behavior:contain}
  #farmMehr .fmKopf{display:flex;justify-content:space-between;align-items:center;font-size:18px}
  #farmMehr .fmTitel{margin:8px 0 2px;color:#b9f5a0;font-size:13px}
  #farmMehr .fmGruppe{display:flex;flex-wrap:wrap;gap:4px}
  #farmMehr button{font-size:15px;padding:9px 10px;margin:0}
  `;
  document.head.appendChild(css);

  function bereit() {
    mehr = document.createElement('div'); mehr.id = 'farmMehr';
    document.body.appendChild(mehr);
    // Mehrspieler-Box bekommt auf dem Handy einen Zu-Knopf
    const mp = $('mp-box');
    if (mp) {
      const zu = document.createElement('button'); zu.id = 'fmMpZu'; zu.textContent = '✖ Zu';
      zu.addEventListener('click', () => { zu.blur(); document.documentElement.classList.remove('handy-mp'); });
      mp.appendChild(zu);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bereit); else bereit();

  // ---------- Belegung ----------
  const nichtBauen = () => !Z().bauen;
  Handy.start({
    stick: 'wasd',
    umschauen: 'maus',
    mausArt: 'maus',
    schauDruecken: 0,          // Wischen = linke Maustaste halten + ziehen (so dreht das Spiel die Kamera)
    empfindlichkeit: 1.4,
    zeigerSperre: true,
    ziel: canvas,
    tippen: { aktion: antippen },
    sichtbar: () => !menueOffen(),
    knoepfe: [
      // Immer (außer in der Luft / im Baumodus)
      { text: '🚪', name: 'Ein/Aus', tippen: 'e', groesse: 'gross', wenn: () => { const z = Z(); return !z.luft && !z.bauen && !z.ragdoll; } },
      // 🚶 Zu Fuß
      { text: '✋', name: 'Benutzen', tippen: 'p', wenn: () => { const z = Z(); return z.zuFuss && !z.bauen; } },
      { text: '🪓', name: 'Arbeiten', taste: 'x', wenn: () => { const z = Z(); return z.zuFuss && !z.bauen; } },
      { text: '🏃', name: 'Rennen', taste: 'Shift', wenn: () => { const z = Z(); return z.zuFuss && !z.bauen; } },
      // 🚜 Fahrzeug (normal)
      { text: '🛑', name: 'Bremse', taste: ' ', wenn: () => { const z = Z(); return z.fahrzeug && !z.flug && !z.pferd; } },
      { text: '⚡', name: 'Turbo', taste: 'Shift', wenn: () => { const z = Z(); return z.turbo && !z.flug; } },
      { text: '🔧', name: 'Gerät', aktion: geraetWechseln, wenn: () => { const z = Z(); return z.fahrzeug && F() && F().geraete().length > 1; } },
      { text: '🦾', name: 'Greifen', taste: 'x', wenn: () => Z().kran },
      { text: '🎯', name: 'Schleuder', taste: 'q', wenn: () => Z().gummi },
      // 🐴 Pferd
      { text: '🦘', name: 'Springen', taste: ' ', wenn: () => Z().pferd },
      { text: '🐎', name: 'Galopp', taste: 'Shift', wenn: () => Z().pferd },
      // ✈️ Flugzeug
      { text: '⬆️', name: 'Steigen', taste: ' ', wenn: () => Z().flug },
      { text: '⬇️', name: 'Sinken', taste: 'Shift', wenn: () => Z().flug },
      { text: '💚', name: 'Sprühen', taste: 'x', wenn: () => Z().flug },
      { text: '↺', name: 'Rolle', taste: 'q', wenn: () => Z().luft },
      { text: '↻', name: 'Rolle', taste: 'e', wenn: () => Z().luft },
      // 🏗️ Baumodus (Tippen auf den Boden = bauen)
      { text: '◀', name: 'Gebäude', tippen: ',', wenn: () => Z().bauen && !Z().entfernen },
      { text: '▶', name: 'Gebäude', tippen: '.', wenn: () => Z().bauen && !Z().entfernen },
      { text: '↻', name: 'Drehen', tippen: 'r', wenn: () => Z().bauen && !Z().entfernen },
      { text: '🗑️', name: 'Abreißen', tippen: 'Delete', wenn: () => Z().bauen },
      { text: '✅', name: 'Fertig', tippen: 'b', groesse: 'gross', wenn: () => Z().bauen },
    ],
    oben: [
      { text: '☰ Mehr', aktion: () => mehrZeigen(true) },
      { text: '🗺️', tippen: 'ü', wenn: nichtBauen },
      { text: '📋', tippen: 'ä', wenn: nichtBauen },
      { text: '🛒', tippen: 'n', wenn: nichtBauen },
      { text: '👁️', tippen: 'f', wenn: nichtBauen },
      { text: '📻', tippen: 'x', wenn: () => { const z = Z(); return (z.fahrzeug && !z.flug && !z.kran) || z.mitfahrt; } },
      { text: '📯', tippen: 'ö', wenn: () => Z().fahrzeug },
    ],
  });

  function geraetWechseln() {   // 🔧 Nächstes Anbaugerät, das dieses Fahrzeug hat
    const l = (F() && F().geraete()) || [];
    if (!l.length) return;
    const i = l.findIndex(x => x.an);
    tipp(l[(i + 1) % l.length].taste);
  }
})();
