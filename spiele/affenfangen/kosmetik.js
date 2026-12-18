// =====================================================================
//  🎩 Affen-Laden: Kosmetik für deinen Affen (Hüte, Brillen, Hals, Rücken)
//  Bezahlt wird mit 🍌 Bananen, die man beim Spielen verdient.
// =====================================================================
import * as THREE from 'three';

export const SLOTS = [['hut', '🎩 Hüte'], ['gesicht', '🕶️ Gesicht'], ['hals', '🧣 Hals'], ['ruecken', '🎒 Rücken']];

const M = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...extra });
const GOLD = () => M(0xffc83a, { metalness: 0.8, roughness: 0.3 });
const LEUCHT = c => M(c, { emissive: c, emissiveIntensity: 1.2 });

// Der Affe: Kopf-Mitte (0, 0.52, 0) mit Radius 0.31, Gesicht zeigt nach +z, Bauch-Kugel (0, -0.05, 0) Radius 0.42
// add(geo, mat, x, y, z, [sx, sy, sz], [rx, ry, rz])
export const KOSMETIK = {
  // 🎩 Hüte
  kappe: { slot: 'hut', name: '🧢 Kappe', preis: 0, bau(add) {
    const m = M(0xe23b3b);
    add(new THREE.SphereGeometry(0.33, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), m, 0, 0.6, 0, [1, 0.75, 1]);
    add(new THREE.CylinderGeometry(0.2, 0.2, 0.025, 16), m, 0, 0.66, 0.28, [1, 1, 0.75], [0.15, 0, 0]);
    add(new THREE.SphereGeometry(0.035, 8, 6), M(0xffffff), 0, 0.85, 0);
  } },
  bommel: { slot: 'hut', name: '🧶 Bommelmütze', preis: 20, bau(add) {
    add(new THREE.SphereGeometry(0.335, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), M(0x3a7bd5, { roughness: 1 }), 0, 0.6, 0, [1, 0.85, 1]);
    add(new THREE.TorusGeometry(0.31, 0.05, 8, 20), M(0xffffff, { roughness: 1 }), 0, 0.62, 0, [1, 1, 1], [Math.PI / 2, 0, 0]);
    add(new THREE.SphereGeometry(0.1, 10, 8), M(0xffffff, { roughness: 1 }), 0, 0.92, 0);
  } },
  party: { slot: 'hut', name: '🎉 Partyhut', preis: 30, bau(add) {
    add(new THREE.ConeGeometry(0.15, 0.42, 16), M(0xff5ab4), 0, 1.0, 0, [1, 1, 1], [0, 0, 0.15]);
    add(new THREE.TorusGeometry(0.12, 0.025, 6, 14), M(0xffe14a), -0.01, 0.88, 0, [1, 1, 1], [Math.PI / 2, 0.15, 0]);
    add(new THREE.SphereGeometry(0.06, 8, 6), M(0x6fd3ff), -0.03, 1.21, 0);
  } },
  cowboy: { slot: 'hut', name: '🤠 Cowboyhut', preis: 60, bau(add) {
    const m = M(0x8a5a2b, { roughness: 0.9 });
    add(new THREE.CylinderGeometry(0.46, 0.46, 0.03, 20), m, 0, 0.78, 0, [1, 1, 0.85]);
    add(new THREE.CylinderGeometry(0.2, 0.24, 0.24, 16), m, 0, 0.91, 0);
    add(new THREE.TorusGeometry(0.235, 0.02, 6, 18), M(0x2a1a0a), 0, 0.82, 0, [1, 1, 1], [Math.PI / 2, 0, 0]);
  } },
  zylinder: { slot: 'hut', name: '🎩 Zylinder', preis: 80, bau(add) {
    const m = M(0x1a1a1a, { roughness: 0.4 });
    add(new THREE.CylinderGeometry(0.34, 0.34, 0.03, 20), m, 0, 0.8, 0);
    add(new THREE.CylinderGeometry(0.2, 0.2, 0.4, 18), m, 0, 1.0, 0);
    add(new THREE.CylinderGeometry(0.205, 0.205, 0.07, 18), M(0xc0392b), 0, 0.85, 0);
  } },
  banane: { slot: 'hut', name: '🍌 Bananenhut', preis: 100, bau(add) {
    add(new THREE.TorusGeometry(0.28, 0.07, 10, 20, Math.PI * 0.9), M(0xffe14a, { roughness: 0.5 }), 0, 0.72, 0, [1, 1, 1], [0, 0, 0.15]);
    add(new THREE.ConeGeometry(0.03, 0.08, 6), M(0x5a3a10), 0.27, 0.78, 0, [1, 1, 1], [0, 0, -0.6]);
  } },
  blumen: { slot: 'hut', name: '🌸 Blumenkranz', preis: 70, bau(add) {
    add(new THREE.TorusGeometry(0.27, 0.035, 8, 22), M(0x3f9a38), 0, 0.77, 0, [1, 1, 1], [Math.PI / 2, 0, 0]);
    const farben = [0xff6fae, 0xffe14a, 0xffffff, 0xb57bff, 0xff8a3d, 0x6fd3ff, 0xff6fae, 0xffe14a];
    farben.forEach((c, k) => { const w = k / farben.length * Math.PI * 2; add(new THREE.SphereGeometry(0.06, 8, 6), M(c), Math.sin(w) * 0.27, 0.79, Math.cos(w) * 0.27, [1, 0.6, 1]); });
  } },
  krone: { slot: 'hut', name: '👑 Krone', preis: 200, bau(add) {
    const g = GOLD();
    add(new THREE.CylinderGeometry(0.2, 0.22, 0.13, 16, 1, true), g, 0, 0.86, 0);
    for (let k = 0; k < 6; k++) { const w = k / 6 * Math.PI * 2; add(new THREE.ConeGeometry(0.045, 0.12, 6), g, Math.sin(w) * 0.2, 0.98, Math.cos(w) * 0.2); }
    for (const [c, w] of [[0xe23b3b, 0], [0x3a7bd5, 2.1], [0x3f9a38, 4.2]]) add(new THREE.SphereGeometry(0.03, 8, 6), M(c, { roughness: 0.2 }), Math.sin(w) * 0.215, 0.86, Math.cos(w) * 0.215);
  } },
  schein: { slot: 'hut', name: '😇 Heiligenschein', preis: 150, bau(add) {
    add(new THREE.TorusGeometry(0.22, 0.03, 8, 24), LEUCHT(0xffe680), 0, 1.02, 0, [1, 1, 1], [Math.PI / 2, 0, 0]);
  } },
  einhorn: { slot: 'hut', name: '🦄 Einhorn-Horn', preis: 120, bau(add) {
    add(new THREE.ConeGeometry(0.06, 0.36, 12), M(0xffd6f5, { emissive: 0xff9ae6, emissiveIntensity: 0.3 }), 0, 0.92, 0.12, [1, 1, 1], [0.45, 0, 0]);
    add(new THREE.TorusGeometry(0.05, 0.012, 6, 12), M(0xb57bff), 0, 0.84, 0.09, [1, 1, 1], [Math.PI / 2 + 0.45, 0, 0]);
  } },

  // 🕶️ Gesicht (Augen bei y 0.6, x ±0.1, vorne z ≈ 0.3)
  sonnenbrille: { slot: 'gesicht', name: '🕶️ Sonnenbrille', preis: 0, bau(add) {
    const s = M(0x111111, { roughness: 0.2 });
    for (const x of [-1, 1]) add(new THREE.BoxGeometry(0.15, 0.09, 0.02), s, x * 0.1, 0.61, 0.33);
    add(new THREE.BoxGeometry(0.08, 0.02, 0.02), s, 0, 0.63, 0.33);
    for (const x of [-1, 1]) add(new THREE.BoxGeometry(0.02, 0.02, 0.26), s, x * 0.18, 0.63, 0.2, [1, 1, 1], [0, x * 0.35, 0]);
  } },
  nerd: { slot: 'gesicht', name: '🤓 Nerd-Brille', preis: 15, bau(add) {
    const s = M(0x2a1a0a, { roughness: 0.4 });
    for (const x of [-1, 1]) add(new THREE.TorusGeometry(0.07, 0.014, 6, 16), s, x * 0.1, 0.6, 0.325);
    add(new THREE.BoxGeometry(0.06, 0.015, 0.015), s, 0, 0.61, 0.33);
  } },
  bart: { slot: 'gesicht', name: '🥸 Schnurrbart', preis: 25, bau(add) {
    const s = M(0x3a2210, { roughness: 1 });
    for (const x of [-1, 1]) add(new THREE.SphereGeometry(0.07, 10, 8), s, x * 0.065, 0.445, 0.33, [1.3, 0.45, 0.6], [0, 0, x * 0.35]);
  } },
  clown: { slot: 'gesicht', name: '🤡 Clownsnase', preis: 20, bau(add) {
    add(new THREE.SphereGeometry(0.065, 12, 10), M(0xff2a2a, { roughness: 0.3 }), 0, 0.49, 0.36);
  } },
  taucher: { slot: 'gesicht', name: '🤿 Taucherbrille', preis: 45, bau(add) {
    add(new THREE.BoxGeometry(0.32, 0.13, 0.06), M(0x6fd3ff, { transparent: true, opacity: 0.6, roughness: 0.1 }), 0, 0.61, 0.31);
    add(new THREE.BoxGeometry(0.34, 0.15, 0.04), M(0xff8a3d), 0, 0.61, 0.285);
    add(new THREE.TorusGeometry(0.315, 0.02, 6, 24), M(0x222222), 0, 0.61, 0, [1, 1, 1], [Math.PI / 2, 0, 0]);
  } },
  klappe: { slot: 'gesicht', name: '🏴‍☠️ Augenklappe', preis: 40, bau(add) {
    add(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 14), M(0x111111), 0.1, 0.6, 0.33, [1, 1, 1], [Math.PI / 2, 0, 0]);
    add(new THREE.TorusGeometry(0.315, 0.012, 6, 24), M(0x111111), 0, 0.6, 0, [1, 1, 1], [Math.PI / 2 - 0.35, 0, 0.2]);
  } },

  // 🧣 Hals (zwischen Kopf und Bauch, y ≈ 0.25)
  schal: { slot: 'hals', name: '🧣 Schal', preis: 0, bau(add) {
    const m = M(0xe23b3b, { roughness: 1 });
    add(new THREE.TorusGeometry(0.24, 0.075, 8, 20), m, 0, 0.27, 0, [1, 1, 1], [Math.PI / 2, 0, 0]);
    add(new THREE.BoxGeometry(0.11, 0.3, 0.05), m, 0.12, 0.1, 0.27, [1, 1, 1], [0.2, 0, 0.1]);
    add(new THREE.BoxGeometry(0.11, 0.04, 0.055), M(0xffffff, { roughness: 1 }), 0.13, 0.0, 0.29, [1, 1, 1], [0.2, 0, 0.1]);
  } },
  fliege: { slot: 'hals', name: '🎀 Fliege', preis: 15, bau(add) {
    const m = M(0xc0392b);
    for (const x of [-1, 1]) add(new THREE.ConeGeometry(0.06, 0.12, 4), m, x * 0.06, 0.27, 0.3, [1, 1, 0.5], [0, 0, x * Math.PI / 2]);
    add(new THREE.SphereGeometry(0.035, 8, 6), m, 0, 0.27, 0.31);
  } },
  kette: { slot: 'hals', name: '📿 Goldkette', preis: 90, bau(add) {
    const g = GOLD();
    add(new THREE.TorusGeometry(0.27, 0.022, 6, 24), g, 0, 0.22, 0.03, [1, 1, 1], [Math.PI / 2 - 0.4, 0, 0]);
    add(new THREE.CylinderGeometry(0.07, 0.07, 0.02, 16), g, 0, 0.1, 0.37, [1, 1, 1], [Math.PI / 2 - 0.4, 0, 0]);
  } },
  glocke: { slot: 'hals', name: '🔔 Glöckchen', preis: 35, bau(add) {
    add(new THREE.TorusGeometry(0.25, 0.035, 8, 20), M(0x3a7bd5), 0, 0.26, 0, [1, 1, 1], [Math.PI / 2, 0, 0]);
    add(new THREE.SphereGeometry(0.06, 10, 8), GOLD(), 0, 0.18, 0.3);
  } },

  // 🎒 Rücken (hinten = -z)
  rucksack: { slot: 'ruecken', name: '🎒 Rucksack', preis: 0, bau(add) {
    const m = M(0x3f9a38, { roughness: 0.9 });
    add(new THREE.BoxGeometry(0.42, 0.46, 0.2), m, 0, 0.0, -0.42);
    add(new THREE.BoxGeometry(0.3, 0.16, 0.06), M(0x2f7a2c), 0, -0.1, -0.54);
    for (const x of [-1, 1]) add(new THREE.TorusGeometry(0.2, 0.025, 6, 16, Math.PI), M(0x2a1a0a), x * 0.15, 0.08, -0.12, [1, 1, 1.4], [0, Math.PI / 2, 0]);
  } },
  umhang: { slot: 'ruecken', name: '🦸 Umhang', preis: 50, bau(add) {
    add(new THREE.BoxGeometry(0.62, 0.85, 0.02), M(0xc0392b, { side: THREE.DoubleSide }), 0, -0.12, -0.44, [1, 1, 1], [0.18, 0, 0]);
    add(new THREE.TorusGeometry(0.24, 0.035, 8, 20), M(0xffc83a), 0, 0.27, 0, [1, 1, 1], [Math.PI / 2, 0, 0]);
  } },
  fluegel: { slot: 'ruecken', name: '🪽 Engelsflügel', preis: 140, bau(add) {
    const m = M(0xffffff, { roughness: 0.8 });
    for (const x of [-1, 1]) {
      add(new THREE.SphereGeometry(0.3, 12, 10), m, x * 0.3, 0.2, -0.4, [0.12, 1, 0.55], [0, x * 0.4, x * -0.55]);
      add(new THREE.SphereGeometry(0.2, 10, 8), m, x * 0.42, 0.0, -0.42, [0.1, 1, 0.5], [0, x * 0.4, x * -0.9]);
    }
  } },
  jetpack: { slot: 'ruecken', name: '🚀 Jetpack', preis: 180, bau(add) {
    const s = M(0xb8bcc4, { metalness: 0.8, roughness: 0.3 });
    for (const x of [-1, 1]) {
      add(new THREE.CylinderGeometry(0.1, 0.1, 0.45, 14), s, x * 0.13, 0.0, -0.45);
      add(new THREE.ConeGeometry(0.1, 0.12, 14), M(0xe23b3b), x * 0.13, 0.28, -0.45);
      add(new THREE.ConeGeometry(0.07, 0.22, 10), LEUCHT(0xff8a1a), x * 0.13, -0.34, -0.45, [1, 1, 1], [Math.PI, 0, 0]);
    }
  } },
  panzer: { slot: 'ruecken', name: '🐢 Schildkrötenpanzer', preis: 110, bau(add) {
    add(new THREE.SphereGeometry(0.44, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), M(0x4f7a2a, { roughness: 0.7 }), 0, -0.05, -0.18, [1, 1.05, 0.65], [-Math.PI / 2, 0, 0]);
    for (const [x, y] of [[0, 0], [-0.17, 0.15], [0.17, 0.15], [-0.17, -0.18], [0.17, -0.18], [0, 0.28], [0, -0.3]]) add(new THREE.CylinderGeometry(0.08, 0.08, 0.03, 6), M(0x8a6a2a), x, y - 0.05, -0.47 + Math.abs(x) * 0.35 + Math.abs(y) * 0.25, [1, 1, 1], [Math.PI / 2, 0, 0]);
  } },
};
const IDS = Object.keys(KOSMETIK);

// Teile an den Affen hängen. t = 'kopf' oder 'rumpf' (damit sie beim Zerreißen mitfliegen)
export function kosmetikAnbauen(gruppe, ko) {
  if (!ko) return;
  for (const [slot] of SLOTS) {
    const it = KOSMETIK[ko[slot]];
    if (!it || it.slot !== slot) continue;
    const t = slot === 'hut' || slot === 'gesicht' ? 'kopf' : 'rumpf';
    it.bau((geo, mat, x, y, z, s = [1, 1, 1], r = [0, 0, 0]) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, slot === 'ruecken' ? z + 0.12 : z); m.scale.set(...s); m.rotation.set(...r);   // Rücken: näher an den (dünneren) Bauch
      m.castShadow = true; m.userData.t = t;
      gruppe.add(m);
      return m;
    });
  }
}
// Nur erlaubte Sachen übernehmen (z. B. was über das Netz kommt)
export function koOk(ko) {
  const r = {};
  if (ko && typeof ko === 'object') for (const [slot] of SLOTS) { const id = ko[slot]; if (typeof id === 'string' && KOSMETIK[id] && KOSMETIK[id].slot === slot) r[slot] = id; }
  return r;
}
export function zufallsKo() {
  const r = {};
  for (const [slot] of SLOTS) if (Math.random() < 0.65) { const l = IDS.filter(i => KOSMETIK[i].slot === slot); r[slot] = l[Math.floor(Math.random() * l.length)]; }
  return r;
}

// ---------------------------------------------------------------------
//  🍌 Bananen + Besitz (im Browser gespeichert)
// ---------------------------------------------------------------------
const lade = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch (e) { return d; } };
const speichere = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* egal */ } };
export const laden = {
  bananen: lade('affenfangen-bananen', 30),
  besitz: new Set(lade('affenfangen-besitz', []).filter(i => KOSMETIK[i])),
  ko: koOk(lade('affenfangen-ko', {})),
};
for (const id of IDS) if (KOSMETIK[id].preis === 0) laden.besitz.add(id);
function sichern() { speichere('affenfangen-bananen', laden.bananen); speichere('affenfangen-besitz', [...laden.besitz]); speichere('affenfangen-ko', laden.ko); }

let toastT = null;
export function bananenDazu(n, grund) {
  laden.bananen += n; sichern();
  let t = document.getElementById('bananeToast');
  if (!t) {
    t = document.createElement('div'); t.id = 'bananeToast';
    t.style.cssText = 'position:fixed;right:1rem;bottom:5.5rem;background:#3a2200e0;color:#ffe14a;font-weight:900;font-size:1.3rem;padding:.4rem .9rem;border-radius:.8rem;z-index:20;pointer-events:none;transition:opacity .4s;';
    document.body.appendChild(t);
  }
  t.textContent = `+${n} 🍌 ${grund || ''}`; t.style.opacity = 1;
  clearTimeout(toastT); toastT = setTimeout(() => { t.style.opacity = 0; }, 1800);
}

// ---------------------------------------------------------------------
//  🛍️ Laden-Fenster
// ---------------------------------------------------------------------
let tab = 'hut';
export function ladenZeigen(el, beiAenderung) {
  const kopf = `<h1>🛍️ Affen-Laden</h1><p class="unter">Du hast <b style="color:#ffe14a;font-size:1.3rem">${laden.bananen} 🍌</b> · Bananen gibt es fürs Spielen, Überleben und Fangen!</p>`;
  const tabs = SLOTS.map(([s, n]) => `<button class="${s === tab ? '' : 'grau'}" data-tab="${s}">${n}</button>`).join(' ');
  const karten = IDS.filter(i => KOSMETIK[i].slot === tab).map(i => {
    const it = KOSMETIK[i], hab = laden.besitz.has(i), an = laden.ko[tab] === i;
    const knopf = an ? `<button class="grau" data-aus="${i}">✅ An – ausziehen</button>`
      : hab ? `<button class="blau" data-an="${i}">👕 Anziehen</button>`
      : `<button data-kauf="${i}" ${laden.bananen < it.preis ? 'disabled style="opacity:.45;cursor:default"' : ''}>${it.preis} 🍌 kaufen</button>`;
    return `<div style="background:#0e2c19;border-radius:.8rem;padding:.5rem;text-align:center;${an ? 'outline:3px solid #ffb703' : ''}"><div style="font-size:1.05rem;margin-bottom:.35rem">${it.name}</div>${knopf}</div>`;
  }).join('');
  el.innerHTML = `${kopf}<div class="zeile">${tabs}</div><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(9.5rem,1fr));gap:.5rem;margin:.6rem 0">${karten}</div><button class="gross grau" data-zu="1">⬅ Fertig</button>`;
  el.onclick = ev => {
    const b = ev.target.closest('button'); if (!b) return;
    const d = b.dataset;
    if (d.tab) tab = d.tab;
    else if (d.kauf) { const it = KOSMETIK[d.kauf]; if (laden.bananen < it.preis) return; laden.bananen -= it.preis; laden.besitz.add(d.kauf); laden.ko[it.slot] = d.kauf; }
    else if (d.an) laden.ko[KOSMETIK[d.an].slot] = d.an;
    else if (d.aus) delete laden.ko[KOSMETIK[d.aus].slot];
    else if (d.zu) { beiAenderung(true); return; }
    sichern();
    ladenZeigen(el, beiAenderung);
    beiAenderung(false);
  };
}
