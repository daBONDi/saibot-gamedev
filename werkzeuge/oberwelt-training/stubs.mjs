const ctx2d = new Proxy({}, { get(t, p) {
  if (p in t) return t[p];
  if (p === 'measureText') return () => ({ width: 10 });
  if (p === 'getImageData') return (x, y, w, h) => ({ data: new Uint8ClampedArray((w||1) * (h||1) * 4) });
  if (p === 'createImageData') return (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) });
  return () => ({ addColorStop() {} });
}, set(t, p, v) { t[p] = v; return true; } });
const els = {};
function el(tag = 'div') {
  return { tagName: tag, style: {}, dataset: {}, children: [], innerHTML: '', textContent: '', className: '', width: 300, height: 150, offsetWidth: 500,
    classList: { _s: new Set(), add(c) { this._s.add(c); }, remove(c) { this._s.delete(c); }, toggle(c, f) { if (f === undefined) f = !this._s.has(c); f ? this._s.add(c) : this._s.delete(c); return f; }, contains(c) { return this._s.has(c); } },
    appendChild(c) { this.children.push(c); return c; }, addEventListener() {}, removeEventListener() {}, querySelectorAll() { return []; }, querySelector() { return null; },
    getContext() { return ctx2d; }, requestPointerLock() { return Promise.resolve(); }, closest() { return null; }, click() { this.onclick && this.onclick({}); },
    get firstChild() { const k = this.children; return { remove() { k.shift(); } }; }, getBoundingClientRect() { return { left: 0, top: 0, width: 500, height: 500 }; }, setAttribute() {}, remove() {} };
}
globalThis._els = els;
globalThis.document = { getElementById: id => els[id] || (els[id] = el()), createElement: t => el(t), addEventListener() {}, pointerLockElement: null, exitPointerLock() {}, body: el(), querySelectorAll: () => [] };
globalThis._ls = {};
globalThis.addEventListener = (t, f) => (globalThis._ls[t] ||= []).push(f);
globalThis.innerWidth = 1280; globalThis.innerHeight = 720; globalThis.devicePixelRatio = 1;
const store = {}; globalThis.localStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); } };
globalThis._raf = null; globalThis.requestAnimationFrame = f => { globalThis._raf = f; };
const deep = () => new Proxy(function () {}, { get: (t, p) => p === 'currentTime' ? 0 : p === 'sampleRate' ? 44100 : p === 'state' ? 'running' : p === Symbol.toPrimitive ? (() => 0) : p === 'then' ? undefined : deep(), apply: () => deep(), construct: () => deep(), set: () => true });
globalThis.AudioContext = function () { return deep(); };
globalThis.window = globalThis;
