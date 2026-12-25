// 🌍 Übersetzer für alle Spiele. Einbauen (ganz oben im <head>):
//    <script src="../../sprache.js?v=1" data-spiel="klecks"></script>
// Die Spiele bleiben innen deutsch. Erst beim ANZEIGEN (Seite + gemalte Schrift) wird übersetzt, online sieht also jeder seine eigene Sprache.
// Wörterbücher: sprachen/<sprache>/<spiel>.js · Neue Sprache: hier in SPRACHEN eintragen + Ordner mit Wörterbüchern dazu.
(() => {
  const SPRACHEN = [['de', '🇩🇪', 'Deutsch'], ['en', '🇬🇧', 'English']];
  const ich = document.currentScript, spiel = ich.dataset.spiel || 'start', basis = ich.src.replace(/sprache\.js.*$/, ''), KEY = 'spiele-sprache';
  const ok = s => SPRACHEN.some(x => x[0] === s);
  let sprache = 'de';
  try { const w = new URLSearchParams(location.search).get('lang'); if (ok(w)) localStorage.setItem(KEY, w); const g = localStorage.getItem(KEY); if (ok(g)) sprache = g; else if (ok(w)) sprache = w; } catch (e) { /* egal */ }
  function waehlen(s) {
    try { localStorage.setItem(KEY, s); } catch (e) { /* egal */ }
    const u = new URL(location.href); if (u.searchParams.has('lang')) { u.searchParams.delete('lang'); history.replaceState(null, '', u); }
    location.reload();
  }
  const S = window.Sprache = { sprache, SPRACHEN, waehlen, T: t => t, fehlt: new Set() };
  document.documentElement.lang = sprache;

  // ---------- 🌍 Knopf in jedem Spiel (verschwindet, sobald man spielt) ----------
  function knopf() {
    if (spiel === 'start') return;
    const h = document.createElement('div'); h.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:99999'; const r = h.attachShadow({ mode: 'open' });
    r.innerHTML = `<style>button{font:bold 14px system-ui,sans-serif;color:#fff;background:#1b1f3add;border:2px solid #6fe3ff;border-radius:10px;padding:5px 9px;cursor:pointer}div{display:none;flex-direction:column;gap:4px;margin-bottom:4px}div.auf{display:flex}button.an{background:#ffd166;color:#1b1f3a}</style><div>${SPRACHEN.map(([id, f, n]) => `<button data-s="${id}" class="${id === sprache ? 'an' : ''}">${n}</button>`).join('')}</div><button id="k" title="Sprache / Language">🌍 ${sprache.toUpperCase()}</button>`;
    const liste = r.querySelector('div'); r.querySelector('#k').onclick = e => { e.stopPropagation(); liste.classList.toggle('auf'); };
    liste.onclick = e => { const s = e.target.dataset.s; if (s && s !== sprache) waehlen(s); else liste.classList.remove('auf'); };
    for (const t of ['mousedown', 'pointerdown', 'touchstart', 'keydown']) h.addEventListener(t, e => e.stopPropagation());
    document.body.appendChild(h);
    const weg = () => { h.style.display = 'none'; };
    document.addEventListener('pointerlockchange', () => { h.style.display = document.pointerLockElement ? 'none' : ''; });
    addEventListener('keydown', e => { if (/^(Key[WASD]|Arrow|Space)/.test(e.code) && !/INPUT|TEXTAREA|SELECT/.test((e.target || {}).tagName || '')) weg(); }, true);
    addEventListener('pointerdown', e => { if (e.target && e.target.tagName === 'CANVAS') weg(); }, true);
  }
  if (document.body) knopf(); else addEventListener('DOMContentLoaded', knopf);
  if (sprache === 'de') return;

  // ---------- Wörterbuch ----------
  const ZAHL = /\d+(?:[.,:]\d+)*/g, BUCHST = /[A-Za-zÄÖÜäöüß]/, flach = s => s.replace(/\s+/g, ' ');
  const genau = new Map(), gross = new Map(), mitZahl = new Map(), muster = []; let phrasen = null, cache = new Map(), fertig = false;
  function laden() {
    fertig = true; const D = window.SPRACH_TEXTE || {};
    for (const de in D) { const en = D[de]; genau.set(de, en);
      if (de.length > 3 && !/\{\d+\}/.test(de)) gross.set(de.toUpperCase(), en.toUpperCase());
      if (/\{\d+\}/.test(de)) {
        const nr = [], teile = de.split(/\{(\d+)\}/); let q = '', lang = '', bst = 0;
        teile.forEach((t, i) => { if (i % 2) { nr.push(t); q += '([\\s\\S]*?)'; } else { q += t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); if (t.length > lang.length) lang = t; bst += (t.match(/[A-Za-zÄÖÜäöüß]/g) || []).length; } });
        if (bst >= 2) muster.push({ q: new RegExp('^' + q + '$'), nr, en: en.split(/\{(\d+)\}/), lang, bst });
      } else if (/\d/.test(de)) { const a = de.match(ZAHL), b = en.match(ZAHL) || []; if (a.join() === b.join()) mitZahl.set(de.replace(ZAHL, '#'), en.replace(ZAHL, '#')); } }
    const nackt = t => t.replace(/^[^\p{L}]+|[^\p{L}]+$/gu, '');   // „🌀 Schrotti“ hilft auch bei „Schrotti“
    for (const de in D) { const k = nackt(de), w = nackt(D[de]); if (/[{}\d]/.test(de) || k === de || k.length < 4 || !w) continue; if (!genau.has(k)) genau.set(k, w); if (!gross.has(k.toUpperCase())) gross.set(k.toUpperCase(), w.toUpperCase()); }
    muster.sort((a, b) => b.bst - a.bst);
    const w = [...genau.keys()].filter(k => !/\{\d+\}/.test(k) && k.length >= 3 && k.length < 90 && BUCHST.test(k)).sort((a, b) => b.length - a.length).map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    if (w.length) phrasen = new RegExp(`(?<![\\p{L}\\d])(?:${w.join('|')})(?![\\p{L}\\d])`, 'gu');
  }
  function nachschlagen(s, tiefe) {
    let e = genau.get(s); if (e !== undefined) return e;
    if (s === s.toUpperCase()) { e = gross.get(s); if (e !== undefined) return e; }
    if (/\d/.test(s)) { e = mitZahl.get(s.replace(ZAHL, '#')); if (e !== undefined) { const z = s.match(ZAHL); let i = 0; return e.replace(/#/g, () => z[i++] ?? ''); } }
    if (tiefe < 4) for (const m of muster) { if (!s.includes(m.lang)) continue; const g = m.q.exec(s); if (!g) continue; const w = {}; m.nr.forEach((n, i) => { w[n] = uebersetze(g[i + 1], tiefe + 1); }); return m.en.map((t, i) => { if (!(i % 2)) return t; const v = w[t] ?? ''; return /^(n|en|e|er|s)$/.test(v) && /[a-z]$/.test(m.en[i - 1]) ? 's' : v; }).join('');   /* Mehrzahl: „Stunde{n}“ → „hour{s}“ */ }
    return undefined;
  }
  function kern(s, tiefe) {
    let e = nachschlagen(s, tiefe); if (e !== undefined) return e;
    const k = /^([^\p{L}]*)([\s\S]*?)([^\p{L}]*)$/u.exec(s);
    if (k && k[2] && k[2] !== s) { for (const [a, m, z] of [[k[1], k[2] + k[3], ''], ['', k[1] + k[2], k[3]], [k[1], k[2], k[3]]]) { e = nachschlagen(m, tiefe); if (e !== undefined) return a + e + z; } }
    if (tiefe < 4) for (const t of [/(\n)/, /( · )/, /( – )/, /( \| )/, /([.!?] )(?=[^a-zäöü])/, /(: )/, /( \()/, /(, )/, /( \+ )/]) { const p = s.split(t); if (p.length > 1) { let anders = false; const r = p.map(x => { if (!BUCHST.test(x)) return x; const y = uebersetze(x, tiefe + 1); if (y !== x) anders = true; return y; }).join(''); if (anders) return r; } }
    if (phrasen) { let n = 0; const r = s.replace(phrasen, m => { n += m.length; return genau.get(m); }), bst = (s.match(/\p{L}/gu) || []).length; if (n && n >= bst * 0.5) return r; }
    return undefined;
  }
  const heraus = new Set();   // was schon englisch ist, nicht nochmal anfassen
  function uebersetze(s, tiefe = 0) {
    if (!s || !BUCHST.test(s) || (!tiefe && heraus.has(s))) return s;
    const a = /^\s*/.exec(s)[0], z = s.length > a.length ? /\s*$/.exec(s)[0] : '', m = flach(s.slice(a.length, s.length - z.length)).replace(/­/g, '');
    let e = cache.get(m);
    if (e === undefined) { e = kern(m, tiefe); if (e === undefined) { e = null; if (!tiefe && S.fehlt.size < 3000) S.fehlt.add(m); } if (cache.size > 6000) cache.clear(); cache.set(m, e); }
    if (e === null) return s; const r = a + e + z; if (!tiefe) { if (heraus.size > 6000) heraus.clear(); heraus.add(r); } return r;
  }
  S.T = t => typeof t === 'string' && fertig ? uebersetze(t) : t;

  // ---------- Seite: alles, was neu erscheint, sofort übersetzen (noch bevor man es sieht) ----------
  const geschrieben = new WeakMap(), ZU = /^(SCRIPT|STYLE|TEXTAREA|NOSCRIPT)$/, ATTR = ['title', 'placeholder', 'aria-label', 'label'];
  function text(n) {
    const p = n.parentNode; if (!p || ZU.test(p.nodeName) || (p.closest && p.closest('[data-nicht-uebersetzen]'))) return;
    const alt = n.data; if (geschrieben.get(n) === alt || !BUCHST.test(alt)) return;
    if (p.nodeName === 'OPTION' && !p.hasAttribute('value')) p.setAttribute('value', p.textContent.trim());   // sonst würde sich der Wert mit übersetzen
    const neu = uebersetze(alt); geschrieben.set(n, neu); if (neu !== alt) n.data = neu;
  }
  function attr(el, a) { const v = el.getAttribute(a); if (!v || !BUCHST.test(v)) return; const m = geschrieben.get(el) || {}; if (m[a] === v) return; const neu = uebersetze(v); m[a] = neu; geschrieben.set(el, m); if (neu !== v) el.setAttribute(a, neu); }
  function alles(w) {
    if (w.nodeType === 3) { text(w); return; } if (w.nodeType !== 1 || ZU.test(w.nodeName)) return;
    for (const a of ATTR) if (w.hasAttribute(a)) attr(w, a);
    for (const e of w.querySelectorAll('[title],[placeholder],[aria-label],optgroup[label]')) for (const a of ATTR) if (e.hasAttribute(a)) attr(e, a);
    const t = document.createTreeWalker(w, 4); let n; const l = []; while ((n = t.nextNode())) l.push(n); l.forEach(text);
  }
  function los() {
    laden(); alles(document.documentElement);
    new MutationObserver(l => { for (const m of l) { if (m.type === 'characterData') text(m.target); else if (m.type === 'attributes') attr(m.target, m.attributeName); else m.addedNodes.forEach(alles); } })
      .observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTR });
  }
  window.SPRACHE_LOS = los;
  const q = `${basis}sprachen/${sprache}/${spiel}.js?v=15`;
  if (document.readyState === 'loading') document.write(`<script src="${q}"><\/script><script>SPRACHE_LOS()<\/script>`);

  // ---------- Gemalte Schrift (Schilder, Namensschilder, Tafeln) ----------
  for (const K of [window.CanvasRenderingContext2D, window.OffscreenCanvasRenderingContext2D]) { if (!K) continue; const P = K.prototype, messen = P.measureText;
    P.measureText = function (t) { return messen.call(this, S.T(String(t))); };
    for (const f of ['fillText', 'strokeText']) { const alt = P[f]; P[f] = function (t, x, y, max) { const d = String(t), e = S.T(d); if (e === d) return max === undefined ? alt.call(this, d, x, y) : alt.call(this, d, x, y, max); return alt.call(this, e, x, y, max ?? Math.max(20, messen.call(this, d).width * 1.15)); }; } }
  for (const f of ['alert', 'confirm', 'prompt']) { const alt = window[f]; if (alt) window[f] = (t, ...r) => alt.call(window, S.T(t), ...r); }
})();
