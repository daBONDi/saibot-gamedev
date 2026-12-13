/* ===================================================================
   📱 handy.js – Handysteuerung für alle Spiele von Tobias
   -------------------------------------------------------------------
   Zeigt auf Touch-Geräten einen Joystick (links), eine Wisch-Fläche
   zum Umschauen (rechts) und Knöpfe an. Die Knöpfe "drücken" echte
   Tasten (keydown/keyup) und Maustasten – das Spiel merkt keinen
   Unterschied zur Tastatur.

   Einbinden (NACH dem Spiel-Skript):
     <script src="../../handy.js?v=1"></script>
     <script>
       Handy.start({
         stick: 'wasd',                 // oder 'pfeile' oder {hoch:'w',...} oder false
         umschauen: 'maus',             // 'maus' | 'zeiger' | false  (Wischen = Mausbewegung)
         empfindlichkeit: 1.5,
         zeigerSperre: true,            // Pointer-Lock wird auf dem Handy "vorgetäuscht"
         sichtbar: () => true,          // wann die Steuerung zu sehen ist
         knoepfe: [ { text:'🔫', maus:0 }, { text:'⤴', taste:' ' }, ... ],
         oben:    [ { text:'⏸', taste:'Escape' }, ... ]   // kleine Knöpfe oben
       });
     </script>

   Weitere Knopf-Optionen: umschalten, groesse:'gross'|'klein', wenn:()=>bool,
   text/name auch als Funktion, zielen (Ziehen auf dem Knopf = umschauen;
   Standard bei maus:0). Hilfen: Handy.schreiben('text'), Handy.codeEingeben().
   Bei mehreren <canvas> (Three.js + HUD) `ziel` setzen!
   Echte Finger-Ereignisse auf der Steuerung werden NICHT ans Spiel
   weitergereicht – das Spiel bekommt nur die nachgemachten Ereignisse.

   Testen am PC: Adresse mit ?handy=1 öffnen.
   =================================================================== */
(function () {
  'use strict';

  const erzwungen = /[?&]handy=1/.test(location.search);
  const aus = /[?&]handy=0/.test(location.search);
  const istTouch = erzwungen || (!aus && (('ontouchstart' in window) || navigator.maxTouchPoints > 0) &&
    matchMedia('(pointer: coarse)').matches);

  // ---------- Tasten-Infos (key / code / keyCode) ----------
  const SONDER = {
    ' ': ['Space', 32], 'Space': [' ', 32, 'Space'], 'Enter': ['Enter', 13], 'Escape': ['Escape', 27],
    'Shift': ['ShiftLeft', 16], 'Control': ['ControlLeft', 17], 'Alt': ['AltLeft', 18], 'Tab': ['Tab', 9],
    'Backspace': ['Backspace', 8],
    'ArrowUp': ['ArrowUp', 38], 'ArrowDown': ['ArrowDown', 40], 'ArrowLeft': ['ArrowLeft', 37], 'ArrowRight': ['ArrowRight', 39],
  };
  function tastenInfo(t) {
    if (typeof t === 'object') return t;
    if (t === 'Space') return { key: ' ', code: 'Space', keyCode: 32 };
    if (SONDER[t]) return { key: t, code: SONDER[t][0], keyCode: SONDER[t][1] };
    if (/^F\d+$/.test(t)) return { key: t, code: t, keyCode: 111 + +t.slice(1) };
    if (t.length === 1) {
      const g = t.toUpperCase();
      if (/[A-Z]/.test(g)) return { key: t.toLowerCase(), code: 'Key' + g, keyCode: g.charCodeAt(0) };
      if (/[0-9]/.test(t)) return { key: t, code: 'Digit' + t, keyCode: t.charCodeAt(0) };
      const zeichen = { 'ä': ['Quote', 222], 'ö': ['Semicolon', 186], 'ü': ['BracketLeft', 219], ',': ['Comma', 188], '.': ['Period', 190], '-': ['Minus', 189], '+': ['BracketRight', 187], '#': ['Backslash', 191] };
      const z = zeichen[t.toLowerCase()];
      if (z) return { key: t.toLowerCase(), code: z[0], keyCode: z[1] };
    }
    return { key: t, code: t, keyCode: 0 };
  }

  const gedrueckt = new Map(); // code -> Zähler (mehrere Finger auf gleicher Taste)
  const infos = new Map();
  function taste(t, runter) {
    const info = tastenInfo(t);
    infos.set(info.code, t);
    const n = gedrueckt.get(info.code) || 0;
    if (runter) { gedrueckt.set(info.code, n + 1); if (n > 0) return; }
    else { if (n <= 0) return; gedrueckt.set(info.code, n - 1); if (n > 1) return; }
    const ev = new KeyboardEvent(runter ? 'keydown' : 'keyup', {
      key: info.key, code: info.code, keyCode: info.keyCode, which: info.keyCode,
      shiftKey: info.code === 'ShiftLeft' && runter, bubbles: true, cancelable: true,
    });
    const ziel = (document.activeElement && document.activeElement !== document.body &&
      !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) ? document.activeElement : document.body;
    ziel.dispatchEvent(ev);
  }
  function tippen(t) { taste(t, true); setTimeout(() => taste(t, false), 80); }

  // ---------- Maus ----------
  let cfg = {};
  function mausZiel() {
    if (cfg.ziel) { const z = typeof cfg.ziel === 'function' ? cfg.ziel() : document.querySelector(cfg.ziel); if (z) return z; }
    if (falschGesperrt) return falschGesperrt;
    return document.querySelector('canvas') || document.body;
  }
  let mausX = innerWidth / 2, mausY = innerHeight / 2;
  function maus(typ, knopf, extra) {
    const z = mausZiel();
    const art = cfg.mausArt || 'beide'; // 'maus' | 'zeiger' | 'beide'
    const opt = Object.assign({
      bubbles: true, cancelable: true, button: knopf || 0,
      buttons: typ.endsWith('down') ? (knopf === 2 ? 2 : 1) : 0,
      clientX: mausX, clientY: mausY, view: window,
    }, extra || {});
    if (art !== 'zeiger') z.dispatchEvent(new MouseEvent('mouse' + typ, opt));
    if (art !== 'maus') z.dispatchEvent(new PointerEvent('pointer' + typ, Object.assign({ pointerId: 99, pointerType: 'mouse', isPrimary: true }, opt)));
    if (typ === 'up' && knopf === 0 && cfg.klickBeiMaus) z.dispatchEvent(new MouseEvent('click', opt));
  }
  function bewegen(dx, dy) {
    const s = cfg.empfindlichkeit || 1.5;
    dx *= s; dy *= s;
    const z = mausZiel();
    const opt = { bubbles: true, movementX: dx, movementY: dy, clientX: mausX, clientY: mausY, view: window };
    const art = cfg.umschauen;
    if (art === 'maus' || art === 'beide') z.dispatchEvent(new MouseEvent('mousemove', opt));
    if (art === 'zeiger' || art === 'beide') z.dispatchEvent(new PointerEvent('pointermove', Object.assign({ pointerId: 99, pointerType: 'mouse', isPrimary: true }, opt)));
    if (typeof art === 'function') art(dx, dy);
  }

  // ---------- Vorgetäuschter Pointer-Lock ----------
  let falschGesperrt = null;
  function sperreVortaeuschen() {
    const echt = Object.getOwnPropertyDescriptor(Document.prototype, 'pointerLockElement');
    Object.defineProperty(Document.prototype, 'pointerLockElement', {
      configurable: true, get() { return falschGesperrt || (echt ? echt.get.call(this) : null); },
    });
    Element.prototype.requestPointerLock = function () {
      falschGesperrt = this;
      setTimeout(() => document.dispatchEvent(new Event('pointerlockchange')), 0);
      return Promise.resolve();
    };
    Document.prototype.exitPointerLock = function () {
      if (!falschGesperrt) return;
      falschGesperrt = null;
      setTimeout(() => document.dispatchEvent(new Event('pointerlockchange')), 0);
    };
  }

  // ---------- Oberfläche ----------
  const CSS = `
  #handy{position:fixed;inset:0;z-index:2147483000;pointer-events:none;user-select:none;-webkit-user-select:none;touch-action:none;font-family:system-ui,sans-serif}
  #handy *{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
  #handy .hz{pointer-events:auto;touch-action:none}
  #handy-schau{position:absolute;right:0;top:0;width:58%;height:100%}
  #handy-stickzone{position:absolute;left:0;bottom:0;width:42%;height:70%}
  #handy-stick{position:absolute;width:130px;height:130px;margin:-65px 0 0 -65px;border-radius:50%;
    background:rgba(255,255,255,.12);border:3px solid rgba(255,255,255,.35);display:none}
  #handy-stick i{position:absolute;left:50%;top:50%;width:56px;height:56px;margin:-28px 0 0 -28px;border-radius:50%;
    background:rgba(255,255,255,.55);box-shadow:0 2px 8px #0006}
  #handy-stickhinweis{position:absolute;left:40px;bottom:40px;width:110px;height:110px;border-radius:50%;
    border:3px dashed rgba(255,255,255,.3);display:flex;align-items:center;justify-content:center;color:rgba(255,255,255,.5);font-size:26px}
  #handy-knoepfe{position:absolute;right:14px;bottom:14px;display:flex;flex-wrap:wrap-reverse;flex-direction:row-reverse;
    gap:10px;max-width:290px;justify-content:flex-start;align-items:flex-end}
  #handy .hk{pointer-events:auto;width:66px;height:66px;border-radius:50%;border:3px solid rgba(255,255,255,.5);
    background:rgba(20,20,40,.45);color:#fff;font-size:26px;display:flex;align-items:center;justify-content:center;
    text-align:center;line-height:1;text-shadow:0 1px 3px #000;backdrop-filter:blur(2px)}
  #handy .hk.gross{width:84px;height:84px;font-size:34px}
  #handy .hk.klein{width:50px;height:50px;font-size:20px}
  #handy .hk small{display:block;font-size:10px;margin-top:2px;opacity:.85}
  #handy .hk.an{background:rgba(255,209,102,.7);transform:scale(.92)}
  #handy-oben{position:absolute;top:8px;left:50%;transform:translateX(-50%);display:flex;flex-wrap:wrap;justify-content:center;gap:8px;max-width:calc(100% - 140px)}
  #handy-oben .hk{width:auto;min-width:46px;height:40px;border-radius:12px;font-size:18px;padding:0 10px}
  #handy-voll{position:absolute;left:8px;top:8px;width:42px!important;height:42px!important;border-radius:12px!important;font-size:20px!important}
  #handy.versteckt .spiel{display:none!important}
  #handy-drehen{position:fixed;inset:0;background:#1b1f3a;color:#fff;display:none;flex-direction:column;align-items:center;
    justify-content:center;font-size:22px;text-align:center;pointer-events:auto;z-index:2}
  #handy-drehen b{font-size:70px;animation:handydreh 1.6s ease-in-out infinite}
  @keyframes handydreh{50%{transform:rotate(-90deg)}}
  @media (orientation:portrait){#handy.quer #handy-drehen{display:flex}}
  `;

  function el(tag, attr, eltern) {
    const e = document.createElement(tag);
    for (const k in attr) { if (k === 'html') e.innerHTML = attr[k]; else e.setAttribute(k, attr[k]); }
    if (eltern) eltern.appendChild(e);
    return e;
  }

  // Knopf: { text, taste | maus | tippen | aktion, umschalten:false, groesse:'gross'|'klein', wenn:()=>bool, name, zielen }
  // text und name dürfen auch Funktionen sein (werden laufend aktualisiert).
  // zielen: Finger auf dem Knopf ziehen = umschauen (Standard bei maus:0, also Feuerknöpfe).
  const alleKnoepfe = [];
  function knopfInhalt(k) {
    const t = typeof k.text === 'function' ? k.text() : k.text;
    const n = typeof k.name === 'function' ? k.name() : k.name;
    return (t || '') + (n ? '<small>' + n + '</small>' : '');
  }
  function knopfBauen(k, eltern) {
    const b = el('div', { class: 'hk' + (k.groesse ? ' ' + k.groesse : ''), html: knopfInhalt(k) }, eltern);
    let an = false;
    const runter = () => {
      if (k.umschalten) { an = !an; b.classList.toggle('an', an); senden(an); return; }
      b.classList.add('an'); senden(true);
    };
    const hoch = () => { if (k.umschalten) return; b.classList.remove('an'); senden(false); };
    function senden(r) {
      if (k.aktion) { if (r) k.aktion(); return; }
      if (k.tippen) { if (r) tippen(k.tippen); return; }
      if (k.taste) { (Array.isArray(k.taste) ? k.taste : [k.taste]).forEach(t => taste(t, r)); }
      if (k.maus !== undefined) maus(r ? 'down' : 'up', k.maus);
    }
    // Beim Verstecken: alles loslassen und Umschalt-Zustand zurücksetzen
    k._loslassen = () => {
      if (aktiv.size || an) { aktiv.clear(); if (an) { an = false; senden(false); } else senden(false); }
      b.classList.remove('an');
    };
    const zielen = k.zielen !== undefined ? k.zielen : k.maus === 0;
    const letzte = new Map();
    const aktiv = new Set();
    b.addEventListener('pointerdown', e => {
      e.preventDefault(); e.stopPropagation();
      try { b.setPointerCapture(e.pointerId); } catch (_) {}
      letzte.set(e.pointerId, [e.clientX, e.clientY]);
      if (!aktiv.size) runter(); aktiv.add(e.pointerId);
    });
    b.addEventListener('pointermove', e => {
      if (!zielen || !cfg.umschauen || !letzte.has(e.pointerId)) return;
      const [x, y] = letzte.get(e.pointerId);
      letzte.set(e.pointerId, [e.clientX, e.clientY]);
      bewegen(e.clientX - x, e.clientY - y);
    });
    const los = e => { letzte.delete(e.pointerId); if (!aktiv.has(e.pointerId)) return; aktiv.delete(e.pointerId); if (!aktiv.size) hoch(); };
    b.addEventListener('pointerup', los); b.addEventListener('pointercancel', los);
    b.addEventListener('contextmenu', e => e.preventDefault());
    k._el = b;
    alleKnoepfe.push(k);
    return b;
  }

  let wurzel, stickEl, stickKnauf, stickHinweis, schau, knopfBox, obenBox;
  const Handy = {
    aktiv: istTouch,
    stick: { x: 0, y: 0, aktiv: false },  // analoger Wert -1..1 für Spiele, die das nutzen wollen
    taste, tippen, maus, bewegen,
    // Text Buchstabe für Buchstabe "eintippen" (z. B. Geheimcodes)
    schreiben(text, abstand) {
      [...String(text)].forEach((z, i) => setTimeout(() => { taste(z, true); taste(z, false); }, i * (abstand || 120)));
    },
    // Fragt nach einem Text und tippt ihn ein
    codeEingeben(frage) { const t = prompt(frage || 'Code eingeben:'); if (t) Handy.schreiben(t); },
    start(c) {
      cfg = c || {};
      if (!istTouch) return;
      if (cfg.zeigerSperre !== false) sperreVortaeuschen();
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', aufbauen);
      else aufbauen();
    },
    neuBauen(c) { if (c) Object.assign(cfg, c); if (wurzel) { wurzel.remove(); wurzel = null; aufbauen(); } },
    get gesperrt() { return falschGesperrt; },
  };
  window.Handy = Handy;

  // Sobald ein Spiel Handy liest, gilt das Gerät als Handy – Spiele können darauf reagieren
  if (istTouch) document.documentElement.classList.add('ist-handy');

  function aufbauen() {
    if (wurzel) return;
    const st = el('style', { html: CSS }, document.head);
    st.id = 'handy-css';
    let vp = document.querySelector('meta[name=viewport]');
    if (!vp) vp = el('meta', { name: 'viewport' }, document.head);
    vp.setAttribute('content', 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover');
    document.documentElement.style.overscrollBehavior = 'none';
    document.body.style.overscrollBehavior = 'none';
    document.body.style.webkitUserSelect = 'none';
    document.body.style.userSelect = 'none';

    wurzel = el('div', { id: 'handy', class: cfg.quer === false ? '' : 'quer' }, document.body);
    // Echte Finger-Ereignisse auf der Steuerung sollen NICHT beim Spiel ankommen
    // (sonst z. B. doppeltes Drehen über window-pointermove). Die Steuerung schickt ihre eigenen.
    ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'touchstart', 'touchmove', 'touchend',
      'mousedown', 'mousemove', 'mouseup', 'click', 'dblclick', 'wheel', 'contextmenu']
      .forEach(t => wurzel.addEventListener(t, e => { e.stopPropagation(); if (t === 'contextmenu') e.preventDefault(); }));

    // Umschauen (rechts wischen)
    if (cfg.umschauen) {
      schau = el('div', { id: 'handy-schau', class: 'hz spiel' }, wurzel);
      const finger = new Map();
      schau.addEventListener('pointerdown', e => {
        e.preventDefault();
        try { schau.setPointerCapture(e.pointerId); } catch (_) {}
        finger.set(e.pointerId, { x: e.clientX, y: e.clientY, t: performance.now(), weg: 0 });
        mausX = e.clientX; mausY = e.clientY;
        if (cfg.schauDruecken !== undefined) maus('down', cfg.schauDruecken);
      });
      schau.addEventListener('pointermove', e => {
        const f = finger.get(e.pointerId); if (!f) return;
        const dx = e.clientX - f.x, dy = e.clientY - f.y;
        f.x = e.clientX; f.y = e.clientY; f.weg += Math.abs(dx) + Math.abs(dy);
        mausX = e.clientX; mausY = e.clientY;
        bewegen(dx, dy);
      });
      const los = e => {
        const f = finger.get(e.pointerId); if (!f) return;
        finger.delete(e.pointerId);
        if (cfg.schauDruecken !== undefined) maus('up', cfg.schauDruecken);
        if (f.weg < 12 && performance.now() - f.t < 300 && cfg.tippen) {
          const t = cfg.tippen;
          if (t.aktion) t.aktion(e); else if (t.taste) tippen(t.taste);
          else if (t.maus !== undefined) { maus('down', t.maus); setTimeout(() => maus('up', t.maus), 60); }
        }
      };
      schau.addEventListener('pointerup', los); schau.addEventListener('pointercancel', los);
    }

    // Joystick (links, erscheint dort, wo der Daumen hinkommt)
    if (cfg.stick !== false) {
      const sz = el('div', { id: 'handy-stickzone', class: 'hz spiel' }, wurzel);
      stickHinweis = el('div', { id: 'handy-stickhinweis', html: '✥' }, sz);
      stickEl = el('div', { id: 'handy-stick' }, sz);
      stickKnauf = el('i', {}, stickEl);
      let tasten = cfg.stick || 'wasd';
      if (tasten === 'wasd') tasten = { hoch: 'w', runter: 's', links: 'a', rechts: 'd' };
      if (tasten === 'pfeile') tasten = { hoch: 'ArrowUp', runter: 'ArrowDown', links: 'ArrowLeft', rechts: 'ArrowRight' };
      let id = null, mx = 0, my = 0;
      const R = 55;
      const an = { hoch: false, runter: false, links: false, rechts: false };
      let sprint = false;
      function setze(r, wert) {
        if (an[r] === wert) return; an[r] = wert;
        if (tasten[r]) [].concat(tasten[r]).forEach(t => taste(t, wert));
      }
      function aktualisieren(x, y) {
        let dx = x - mx, dy = y - my;
        const l = Math.hypot(dx, dy);
        if (l > R) { dx *= R / l; dy *= R / l; }
        stickKnauf.style.transform = `translate(${dx}px,${dy}px)`;
        const nx = dx / R, ny = dy / R;
        Handy.stick.x = nx; Handy.stick.y = ny;
        const tot = cfg.stickTotzone || 0.3;
        setze('hoch', ny < -tot); setze('runter', ny > tot);
        setze('links', nx < -tot); setze('rechts', nx > tot);
        // Ganz nach vorne schieben = rennen
        if (cfg.stickSprint) { const s = ny < -0.92 && l >= R; if (s !== sprint) { sprint = s; taste(cfg.stickSprint, s); } }
      }
      sz.addEventListener('pointerdown', e => {
        if (id !== null) return;
        e.preventDefault(); id = e.pointerId;
        try { sz.setPointerCapture(id); } catch (_) {}
        const r = sz.getBoundingClientRect();
        mx = e.clientX - r.left; my = e.clientY - r.top;
        mx = Math.max(70, mx); my = Math.min(r.height - 70, my);
        stickEl.style.left = mx + 'px'; stickEl.style.top = my + 'px';
        mx += r.left; my += r.top;
        stickEl.style.display = 'block'; stickHinweis.style.display = 'none';
        Handy.stick.aktiv = true;
        aktualisieren(e.clientX, e.clientY);
      });
      sz.addEventListener('pointermove', e => { if (e.pointerId === id) aktualisieren(e.clientX, e.clientY); });
      const los = e => {
        if (e.pointerId !== id) return; id = null;
        stickEl.style.display = 'none'; stickHinweis.style.display = 'flex';
        for (const r in an) setze(r, false);
        if (sprint) { sprint = false; taste(cfg.stickSprint, false); }
        Handy.stick.x = Handy.stick.y = 0; Handy.stick.aktiv = false;
      };
      sz.addEventListener('pointerup', los); sz.addEventListener('pointercancel', los);
    }

    // Knöpfe
    knopfBox = el('div', { id: 'handy-knoepfe', class: 'spiel' }, wurzel);
    (cfg.knoepfe || []).forEach(k => knopfBauen(k, knopfBox));
    obenBox = el('div', { id: 'handy-oben', class: 'spiel' }, wurzel);
    (cfg.oben || []).forEach(k => knopfBauen(k, obenBox));

    // Vollbild-Knopf (immer da)
    const voll = knopfBauen({ text: '⛶', aktion: vollbild }, wurzel);
    voll.id = 'handy-voll';
    if (cfg.vollbildVersteckt) voll.style.display = 'none';

    el('div', { id: 'handy-drehen', html: '<b>📱</b><p>Dreh dein Handy quer!</p>' }, wurzel);

    // Sichtbarkeit regelmäßig prüfen
    const sichtbar = cfg.sichtbar || (cfg.zeigerSperre !== false ? () => !!falschGesperrt : () => true);
    let war = null;
    (function pruefen() {
      let s = false;
      try { s = !!sichtbar(); } catch (_) {}
      if (s !== war) {
        war = s;
        wurzel.classList.toggle('versteckt', !s);
        if (!s) loslassenAlles();
      }
      for (const k of (cfg.knoepfe || []).concat(cfg.oben || [])) {
        if (k.wenn && k._el) { let w = true; try { w = !!k.wenn(); } catch (_) {} k._el.style.display = w ? '' : 'none'; }
        if (k._el && (typeof k.text === 'function' || typeof k.name === 'function')) {
          let h = ''; try { h = knopfInhalt(k); } catch (_) {}
          if (h !== k._html) { k._html = h; k._el.innerHTML = h; }
        }
      }
      requestAnimationFrame(pruefen);
    })();
  }

  function loslassenAlles() {
    for (const k of alleKnoepfe) if (k._loslassen) k._loslassen();
    for (const [code, n] of gedrueckt) if (n > 0) { gedrueckt.set(code, 1); taste(infos.get(code), false); }
    document.querySelectorAll('#handy .hk.an').forEach(b => b.classList.remove('an'));
  }

  function vollbild() {
    const d = document.documentElement;
    if (!document.fullscreenElement) {
      (d.requestFullscreen || d.webkitRequestFullscreen || function () {}).call(d);
      setTimeout(() => { try { screen.orientation.lock('landscape').catch(() => {}); } catch (_) {} }, 300);
    } else {
      (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    }
  }
})();
