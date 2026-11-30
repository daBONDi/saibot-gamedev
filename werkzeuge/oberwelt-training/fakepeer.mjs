const PEERS = new Map();
class Ereignisse { constructor() { this.h = {}; } on(ev, f) { (this.h[ev] ||= []).push(f); } emit(ev, ...a) { for (const f of this.h[ev] || []) f(...a); } }
class FakeConn extends Ereignisse {
  constructor() { super(); this.open = false; this.other = null; }
  send(d) { const o = this.other, c = structuredClone(d); globalThis.NETZBYTES = (globalThis.NETZBYTES || 0) + JSON.stringify(d).length; setTimeout(() => o.open && o.emit('data', c), 1); }
  close() { const o = this.other; this.open = false; if (o) { o.open = false; setTimeout(() => o.emit('close'), 1); } this.emit('close'); }
}
class Peer extends Ereignisse {
  constructor(id) { super(); this.id = id || 'anon' + Math.random(); PEERS.set(this.id, this); setTimeout(() => this.emit('open', this.id), 1); }
  connect(id) {
    const a = new FakeConn();
    setTimeout(() => { const t = PEERS.get(id); if (!t) { this.emit('error', { type: 'peer-unavailable' }); return; } const b = new FakeConn(); a.other = b; b.other = a; t.emit('connection', b); a.open = b.open = true; b.emit('open'); a.emit('open'); }, 2);
    return a;
  }
  destroy() { PEERS.delete(this.id); }
}
globalThis.Peer = Peer;
