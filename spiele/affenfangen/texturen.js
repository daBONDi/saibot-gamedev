// 🧱 Foto-Texturen (Poly Haven, CC0) für die Karten.
// Zuerst ist die gemalte Textur zu sehen; sobald das Foto geladen ist, wird es ausgetauscht. Klappt das Laden nicht, bleibt die gemalte.
// Die Farbe der Karte bleibt: das Foto wird so eingefärbt, dass es im Durchschnitt so aussieht wie vorher.
//   m    = so viele Meter ist ein Foto groß         grau = Foto nur als Muster (Farbe kommt ganz vom Material)
//   ueber = gemaltes Muster behalten (Tapete, Fenster …) und das Foto nur drüberlegen, k = wie oft das Muster auf das Bild passt
//   kontrast = wie kräftig das Muster ist (1 = ganz, 0 = gar nicht)
//   tiefe = wie stark die Rillen sind
import * as THREE from 'three';
export const FOTOS = {
  rinde: { n: 'bark_brown_02', m: 2 }, bretter: { n: 'weathered_brown_planks', m: 2 }, holz: { n: 'wood_planks', m: 2 },
  tempel: { n: 'stone_brick_wall_001', m: 2.6, tiefe: 1.4 }, fels: { n: 'rock_face_03', m: 4, tiefe: 1.4 }, wiese: { n: 'leafy_grass', m: 2 },
  laub: { n: 'forest_leaves_02', m: 0.7, grau: true, tiefe: 1.4 }, waldboden: { n: 'forest_ground_04', m: 2 },
  tapete: { n: 'decrepit_wallpaper', m: 4, ueber: true, k: 2 }, teppich: { n: 'dirty_carpet', m: 1.4, grau: true }, decke: { n: 'ceiling_interior', m: 4, ueber: true, k: 2 },
  sand: { n: 'gravelly_sand', m: 2.4 }, beton: { n: 'gravel_concrete_03', m: 3.5 }, riffel: { n: 'metal_plate', m: 1, grau: true }, platten: { n: 'metal_plate_02', m: 4, ueber: true, k: 2, tiefe: 0.6 },
  container: { n: 'corrugated_iron_02', m: 2.4, grau: true }, schnee: { n: 'snow_02', m: 6, grau: true, kontrast: 0.35 }, erde: { n: 'brown_mud_dry', m: 2 }, putz: { n: 'painted_plaster_wall', m: 2.5 },
  schach: { n: 'floor_tiles_06', m: 3 }, fliesen: { n: 'large_grey_tiles', m: 2 }, ziegel: { n: 'red_brick_03', m: 1.8 }, asphalt: { n: 'asphalt_02', m: 3 },
  kies: { n: 'gravel_concrete_03', m: 3 }, gehweg: { n: 'concrete_pavement', m: 2.5 }, pflaster: { n: 'herringbone_pavement', m: 1.6 }, mond: { n: 'moon_01', m: 5, tiefe: 1.5 },
  eis: { n: 'rock_face_03', m: 4, nurTiefe: true, tiefe: 0.7 }, fassade: { n: 'red_brick_03', m: 12, ueber: true, k: 1, fein: 5, kontrast: 0.7, tiefe: 0.6 },
};
const schwach = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;   // 📱 Handy: ohne Rillen, damit es flüssig bleibt
const lader = new THREE.TextureLoader(), bilder = new Map(), fertig = new Map();
const laden = (n, art) => { const u = `assets/textures/${n}/${art}.jpg`; if (!bilder.has(u)) bilder.set(u, lader.loadAsync(u)); return bilder.get(u); };
const lin = v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
function pixel(bild, gr) { const c = document.createElement('canvas'); c.width = c.height = gr; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(bild, 0, 0, gr, gr); return [c, g, g.getImageData(0, 0, gr, gr)]; }
function schnitt(bild) {   // Durchschnittsfarbe (linear)
  const d = pixel(bild, 32)[2].data, s = [0, 0, 0]; for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) s[k] += lin(d[i + k] / 255);
  return s.map(x => x / (d.length / 4));
}
function grauBild(bild, kontrast = 1) {   // Foto als helles Grau-Muster, Durchschnitt = 180
  const [c, g, D] = pixel(bild, 1024), d = D.data; let s = 0;
  for (let i = 0; i < d.length; i += 4) { const h = d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11; d[i] = h; s += h; }
  const f = 180 / (s / (d.length / 4)); for (let i = 0; i < d.length; i += 4) d[i] = d[i + 1] = d[i + 2] = Math.max(0, Math.min(255, 180 + (d[i] * f - 180) * kontrast));
  g.putImageData(D, 0, 0); return c;
}
function drueber(gemalt, grau, o) {   // gemaltes Muster × Foto-Struktur
  const n = 1024, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d', { willReadFrequently: true }), t = n / o.k, f = n / (o.fein || 1);
  for (let x = 0; x < o.k; x++) for (let y = 0; y < o.k; y++) g.drawImage(gemalt, x * t, y * t, t, t);
  const a = g.getImageData(0, 0, n, n); g.clearRect(0, 0, n, n);
  for (let x = 0; x < (o.fein || 1); x++) for (let y = 0; y < (o.fein || 1); y++) g.drawImage(grau, x * f, y * f, f, f);
  const b = g.getImageData(0, 0, n, n).data, d = a.data;
  for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) d[i + k] = Math.min(255, d[i + k] * (0.35 + 0.65 * b[i] / 180));
  g.putImageData(a, 0, 0); return c;
}
function alsTextur(quelle, farbe, wdh) {
  const t = quelle.isTexture ? quelle.clone() : new THREE.CanvasTexture(quelle);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.colorSpace = farbe ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.repeat.set(wdh, wdh); t.needsUpdate = true; return t;
}
const einmal = (key, f) => { if (!fertig.has(key)) fertig.set(key, f()); return fertig.get(key); };
async function anwenden(mat, o) {
  mat.userData.fotoDa = 'laedt';
  const [foto, rillen] = await Promise.all([o.nurTiefe ? null : laden(o.n, 'farbe'), schwach ? null : laden(o.n, 'tiefe')]);
  const wdh = 2 / o.m, alt = mat.map;   // bei Kisten ist 1 UV = 2 Meter
  if (foto) {
    if (o.ueber && alt) {
      const grau = einmal('g' + o.n + (o.kontrast || 1), () => grauBild(foto.image, o.kontrast));
      mat.map = alsTextur(einmal('u' + alt.uuid, () => drueber(alt.image, grau, o)), true, wdh);
      if (mat.emissiveMap === alt) mat.emissiveMap = mat.map;
    } else {
      const vorher = alt && alt.image ? schnitt(alt.image) : [1, 1, 1], q = o.grau ? einmal('g' + o.n + (o.kontrast || 1), () => grauBild(foto.image, o.kontrast)) : foto, neu = einmal('s' + o.n + !!o.grau + (o.kontrast || 1), () => schnitt(q.isTexture ? q.image : q));
      const c = mat.color, st = o.grau ? 1 : 0.8;
      ['r', 'g', 'b'].forEach((k, i) => { c[k] = Math.max(0.2, Math.min(4, Math.pow(Math.max(0.004, vorher[i] * c[k]) / Math.max(0.004, neu[i]), st))); });
      mat.map = alsTextur(q, true, wdh);
    }
  }
  if (rillen) { mat.normalMap = alsTextur(rillen, false, wdh * (o.fein || 1)); mat.normalScale.setScalar(o.tiefe ?? 1); }
  mat.needsUpdate = true; mat.userData.fotoDa = 'fertig';
}
let benutzt = new Set();
export const fotoStand = () => [...benutzt].map(m => m.userData.fotoDa);
// Nach dem Bauen einer Karte: alle Materialien mit Foto suchen und laden (nur was diese Karte braucht)
export function fotosFuerKarte(gruppe) {
  const jetzt = new Set();
  gruppe.traverse(x => { for (const m of Array.isArray(x.material) ? x.material : [x.material]) { if (!m || !m.isMeshStandardMaterial) continue; const name = m.userData.foto || (m.map && m.map.userData.foto); if (name && FOTOS[name]) { m.userData.foto = name; jetzt.add(m); } } });
  for (const m of benutzt) if (!jetzt.has(m)) { if (m.map) m.map.dispose(); if (m.normalMap) m.normalMap.dispose(); }   // Grafikspeicher von der alten Karte frei machen
  benutzt = jetzt;
  for (const m of jetzt) if (!m.userData.fotoDa) anwenden(m, FOTOS[m.userData.foto]).catch(() => { m.userData.fotoDa = 'gemalt'; });
}
// { foto: [Material oder Textur, …] } → merken, welches Foto dazu gehört
export function fotoMerken(liste) { for (const [name, dinge] of Object.entries(liste)) for (const d of dinge) if (d) d.userData.foto = name; }
