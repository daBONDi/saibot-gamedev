// 🧪 Headless-Umgebung für Klecks-Krieg: lädt das Modul-Script aus spiele/klecks/index.html mit Stubs für THREE + DOM.
// Danach kann man mit K('ausdruck') alles im Spiel lesen/aufrufen (direktes eval im Modul-Scope).
const fs = require('fs');
const WURZEL = __dirname + '/../../spiele/klecks/';

function stub(name = 'stub') {
  const store = {};
  return new Proxy(function () {}, {
    get(t, k) {
      if (k === Symbol.toPrimitive) return () => 0;
      if (k === Symbol.iterator) return function* () {};
      if (k === 'then') return undefined;
      if (k in store) return store[k];
      if (k === 'length') return 0;
      return (store[k] = stub(name + '.' + String(k)));
    },
    set(t, k, v) { store[k] = v; return true; },
    apply() { return stub(name + '()'); },
    construct() { return stub('new ' + name); },
  });
}
function klassen() { const s = new Set(); return { add: (...a) => a.forEach(x => s.add(x)), remove: (...a) => a.forEach(x => s.delete(x)), contains: x => s.has(x), toggle(x, f) { const an = f === undefined ? !s.has(x) : !!f; if (an) s.add(x); else s.delete(x); return an; }, get liste() { return [...s]; } }; }
function element(tag, id) {
  const el = { tagName: tag, id, style: {}, dataset: {}, children: [], classList: klassen(), textContent: '', innerHTML: '', value: '', width: 1280, height: 720, disabled: false, className: '',
    append(...c) { el.children.push(...c); }, prepend(...c) { el.children.unshift(...c); }, appendChild(c) { el.children.push(c); return c; },
    replaceChildren(...c) { el.children = [...c]; }, remove() {}, addEventListener() {}, removeEventListener() {}, setAttribute() {},
    getContext() { const c = stub('ctx2d'); c.measureText = t => ({ width: String(t).length * 12 + 1 }); return c; }, focus() {}, blur() {}, click() { if (el.onclick) el.onclick(); }, requestPointerLock() {},
    getBoundingClientRect() { return { left: 0, top: 0, width: 1280, height: 720 }; }, querySelector() { return element('x'); }, querySelectorAll() { return []; }, toDataURL() { return ''; } };
  el.parentElement = { style: {}, classList: klassen() };
  return el;
}
// alle Texte in einem Element-Baum einsammeln (zum Prüfen)
function text(el) { if (!el || typeof el !== 'object') return String(el ?? ''); return (el.textContent || '') + ' ' + (el.innerHTML || '') + ' ' + (el.children || []).map(text).join(' '); }

function laden({ festCode = fs.readFileSync(WURZEL + 'fest.js', 'utf8'), suche = '', jetzt = Date.now() } = {}) {
  const html = fs.readFileSync(WURZEL + 'index.html', 'utf8');
  const code = html.match(/<script type="module">([\s\S]*?)<\/script>/)[1].replace(/^import \* as THREE from 'three';$/m, '');
  const ids = {};
  const timer = [];
  const g = globalThis;
  g.__jetzt = jetzt; Date.now = () => g.__jetzt;
  g.window = g; g.innerWidth = 1280; g.innerHeight = 720; g.devicePixelRatio = 1;
  g.addEventListener = () => {}; g.removeEventListener = () => {};
  g.location = { search: suche, href: 'http://localhost/spiele/klecks/' + suche };
  const lager = new Map();
  g.localStorage = { getItem: k => (lager.has(k) ? lager.get(k) : null), setItem: (k, v) => lager.set(k, String(v)), removeItem: k => lager.delete(k) };
  g.requestAnimationFrame = () => 0;
  g.fetch = () => Promise.reject(new Error('kein fetch im Test'));
  g.setTimeout = (f, ms) => { timer.push({ f, ms }); return timer.length; };
  g.setInterval = () => 0; g.clearInterval = () => {}; g.clearTimeout = () => {};
  g.prompt = () => null; g.alert = () => {}; g.confirm = () => true;
  g.document = { getElementById: id => ids[id] || (ids[id] = element('div', id)), createElement: t => element(t), body: element('body'), addEventListener() {}, exitPointerLock() {}, pointerLockElement: null, fonts: { ready: Promise.resolve() } };
  g.KLECKSFEST = undefined;
  if (festCode) new Function(festCode)();
  const THREE = stub('THREE');
  const lauf = new Function('THREE', code + '\n;return (s) => eval(s);');
  const K = lauf(THREE);
  return { K, ids, timer, lager, text, zeitSetzen: t => { g.__jetzt = t; }, timerLaufen() { let n = 0; while (timer.length && n < 200) { const t = timer.shift(); try { t.f(); } catch (e) { throw e; } n++; } return n; } };
}
module.exports = { laden, text, stub };
