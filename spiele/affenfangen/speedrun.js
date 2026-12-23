// =====================================================================
//  ⚡ SPEEDRUN: jede Strecke wird neu ausgewürfelt. Bewegung = genau wie immer (nur mit den Händen).
//  saat (Zahl) + stufe → bei allen Mitspielern entsteht genau dieselbe Strecke.
//  Mit dabei: ZISCH, der Speedrun-Affe (so sieht jeder in diesem Modus aus) und sein Geist, der vorausläuft.
// =====================================================================
import { fotoMerken } from './texturen.js?v=2';
export const SR_ZEIT = 300;   // höchstens 5 Minuten

const RAUSCH = `
  float hs(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hs(i), hs(i + vec2(1, 0)), f.x), mix(hs(i + vec2(0, 1)), hs(i + vec2(1, 1)), f.x), f.y); }
  uniform sampler2D rausch; float fbm(vec2 p){ return texture2D(rausch, p * 0.125).r; }`;

// Das Rauschen für Wolken/Lava wird EINMAL ausgerechnet und als Bild benutzt (das ist viel schneller). Kachelt nahtlos.
function rauschBild(THREE) {
  const n = 512, d = new Uint8Array(n * n * 4), sum = new Float32Array(n * n); let z = 9; const zf = () => { z = (z * 16807) % 2147483647; return z / 2147483647; };
  for (let o = 0, g = 8, a = 0.5; o < 5; o++, g *= 2, a *= 0.5) {
    const t = Float32Array.from({ length: g * g }, zf), f = g / n;
    for (let y = 0; y < n; y++) { const v = y * f, y0 = v | 0, y1 = (y0 + 1) % g; let b = v - y0; b = b * b * (3 - 2 * b);
      for (let x = 0; x < n; x++) { const u = x * f, x0 = u | 0, x1 = (x0 + 1) % g; let c = u - x0; c = c * c * (3 - 2 * c); const p = t[y0 * g + x0], q = t[y1 * g + x0]; sum[y * n + x] += a * ((p + (t[y0 * g + x1] - p) * c) * (1 - b) + (q + (t[y1 * g + x1] - q) * c) * b); } }
  }
  for (let i = 0; i < n * n; i++) { d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = sum[i] * 255; d[i * 4 + 3] = 255; }
  const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}

export function speedrunBauen(w) {
  const { THREE, kiste, saeule, deko, malTextur, flecken, zufall, gruppe, szene, renderer } = w;
  const V = (x, y, z) => new THREE.Vector3(x, y, z), Farbe = c => new THREE.Color(c);

  // ---------- Themen (auch das Aussehen wird ausgewürfelt) ----------
  const T = {
    stein: malTextur(256, (g, n, z) => { g.fillStyle = '#b9a98a'; g.fillRect(0, 0, n, n); flecken(g, n, z, ['#a89a7c', '#c9ba9a'], 200, 3, 14); }),
    gras: malTextur(256, (g, n, z) => { g.fillStyle = '#6f9a3c'; g.fillRect(0, 0, n, n); flecken(g, n, z, ['#7fae48', '#5d8632'], 300, 2, 9); }),
    metall: malTextur(256, (g, n) => { g.fillStyle = '#5a6478'; g.fillRect(0, 0, n, n); g.fillStyle = '#3a4254'; g.fillRect(0, 0, n, 5); g.fillRect(0, 0, 5, n); }),
    schnee: malTextur(256, (g, n, z) => { g.fillStyle = '#eef5fc'; g.fillRect(0, 0, n, n); flecken(g, n, z, ['#dce9f5', '#ffffff'], 300, 3, 12); }),
    eis: malTextur(256, (g, n, z) => { g.fillStyle = '#8cc4e6'; g.fillRect(0, 0, n, n); flecken(g, n, z, ['#a9d8f2', '#74b0d6'], 120, 4, 20); }),
    basalt: malTextur(256, (g, n, z) => { g.fillStyle = '#5c5250'; g.fillRect(0, 0, n, n); flecken(g, n, z, ['#4a4240', '#6e6260'], 250, 3, 14); }),
  };
  fotoMerken({ tempel: [T.stein], wiese: [T.gras], platten: [T.metall], schnee: [T.schnee], eis: [T.eis], fels: [T.basalt] });
  const M = (map, o = {}) => new THREE.MeshStandardMaterial({ map, roughness: 0.85, ...o });
  const THEMEN = [
    { name: '🌅 Wolken-Tempel', oben: M(T.gras), seite: M(T.stein), kante: 0xffc45a, kraft: 1.5, meer: 0, gras: [0x35601a, 0x7fa038],
      zenit: 0x2f6fc4, horizont: 0xffc795, tief: 0xffe0bd, sonne: 0xffd9a0, wolke: 0xfff0dc, dunkel: 0xd58f7c, weg: [40, 26, -60], licht: 3.0, hemi: 0.35, near: 60, far: 230, sterne: 0 },
    { name: '🌃 Neon-Nacht', oben: M(T.metall, { metalness: 0.75, roughness: 0.32 }), seite: M(T.metall, { metalness: 0.75, roughness: 0.45, color: 0x9aa4c0 }), kante: 0x22e0ff, kante2: 0xff2fb0, kraft: 3.2, meer: 2, gras: null,
      zenit: 0x060a24, horizont: 0x5a2478, tief: 0x1a1038, sonne: 0xb9c8ff, wolke: 0x4a2a78, dunkel: 0x120a30, weg: [-45, 38, -50], licht: 1.7, hemi: 0.75, near: 45, far: 200, sterne: 1 },
    { name: '❄️ Gletscher-Gipfel', oben: M(T.schnee, { roughness: 0.7 }), seite: M(T.eis, { roughness: 0.18, metalness: 0.05 }), kante: 0x8fe8ff, kraft: 1.8, meer: 0, gras: null,
      zenit: 0x1c62b8, horizont: 0xcfeaff, tief: 0xe8f6ff, sonne: 0xfff4e0, wolke: 0xffffff, dunkel: 0x9cc0e0, weg: [55, 42, -35], licht: 2.6, hemi: 0.35, near: 60, far: 230, sterne: 0 },
    { name: '🌋 Lava-Schlucht', oben: M(T.basalt), seite: M(T.basalt, { color: 0xc8b8b0 }), kante: 0xff7a1a, kraft: 2.6, meer: 1, gras: null,
      zenit: 0x2a1220, horizont: 0xd0522a, tief: 0x702010, sonne: 0xffa060, wolke: 0x7a3a34, dunkel: 0x28141a, weg: [30, 24, -62], licht: 2.8, hemi: 0.7, near: 45, far: 210, sterne: 0.25 },
  ];

  // ---------- Himmel + Wolkenmeer (eigene Shader) ----------
  const uni = { rausch: { value: rauschBild(THREE) }, zeit: { value: 0 }, zenit: { value: Farbe(0) }, horizont: { value: Farbe(0) }, tief: { value: Farbe(0) }, sonne: { value: Farbe(0) }, wolke: { value: Farbe(0) }, dunkel: { value: Farbe(0) }, kante: { value: Farbe(0) }, weg: { value: V(0, 1, 0) }, sterne: { value: 0 }, scheibe: { value: 1 }, art: { value: 0 } };
  const ENDE = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
  const himmelMat = new THREE.ShaderMaterial({ uniforms: uni, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 r; void main(){ r = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float zeit, sterne, scheibe; uniform vec3 zenit, horizont, tief, sonne, wolke, dunkel, weg; varying vec3 r; ${RAUSCH}
      void main(){
        vec3 d = normalize(r); float h = d.y, s = max(0.0, dot(d, weg));
        vec3 c = h > 0.0 ? mix(horizont, zenit, pow(clamp(h, 0.0, 1.0), 0.55)) : mix(horizont, tief, clamp(-h * 4.0, 0.0, 1.0));
        if (sterne > 0.0 && h > 0.0) { vec2 q = d.xz / (h + 0.35) * 90.0, i = floor(q); float z = hs(i); c += vec3(sterne) * smoothstep(0.985, 1.0, z) * smoothstep(0.45, 0.0, length(fract(q) - 0.5)) * (0.6 + 0.4 * sin(zeit * 2.0 + z * 90.0)) * 2.0; }
        c += sonne * (pow(s, 8.0) * 0.25 + pow(s, 90.0) * 0.5);
        if (h > 0.015) {
          vec2 q = d.xz / (h + 0.12) * 1.1 + vec2(zeit * 0.006, 0.0); float n = fbm(q), a = smoothstep(0.48, 0.78, n) * smoothstep(0.015, 0.2, h);
          float hell = clamp((n - fbm(q + weg.xz * 0.12)) * 3.0 + 0.55, 0.0, 1.0);
          c = mix(c, mix(dunkel, wolke, hell) + sonne * pow(s, 6.0) * 0.35, a * 0.85);
        }
        c += sonne * smoothstep(0.9988, 0.9994, s) * 7.0 * scheibe;
        gl_FragColor = vec4(c, 1.0); ${ENDE}
      }` });
  const meerMat = new THREE.ShaderMaterial({ uniforms: uni, fog: false,
    vertexShader: 'varying vec3 p; void main(){ vec4 q = modelMatrix * vec4(position, 1.0); p = q.xyz; gl_Position = projectionMatrix * viewMatrix * q; }',
    fragmentShader: `uniform float zeit, art; uniform vec3 horizont, tief, sonne, wolke, dunkel, weg, kante; varying vec3 p; ${RAUSCH}
      void main(){
        float weit = smoothstep(60.0, 235.0, distance(p.xz, cameraPosition.xz)); vec3 c;
        if (art < 0.5) {          // ☁️ Wolkenmeer
          vec2 q = p.xz * 0.028 + zeit * 0.012; float n = fbm(q + fbm(q * 1.7) * 0.7);
          float hell = clamp((n - fbm(q + weg.xz * 0.09 + fbm((q + weg.xz * 0.09) * 1.7) * 0.7)) * 3.5 + 0.5, 0.0, 1.0);
          c = mix(dunkel, wolke, hell * 0.75 + n * 0.25) + sonne * hell * hell * 0.18;
        } else if (art < 1.5) {   // 🌋 Lava mit dunkler Kruste
          vec2 q = p.xz * 0.07; float n = fbm(q + vec2(zeit * 0.03, zeit * 0.018) + fbm(q * 2.0 - zeit * 0.02));
          float riss = 1.0 - smoothstep(0.0, 0.085, abs(n - 0.5)); c = mix(vec3(0.03, 0.012, 0.01), vec3(3.2, 0.75, 0.09), riss * riss) + vec3(0.5, 0.06, 0.0) * smoothstep(0.52, 0.8, n);
        } else {                  // 🌃 Stadt von ganz oben: Straßen-Raster, Fenster, Dunst
          vec2 g = abs(fract(p.xz / 14.0) - 0.5); float str = smoothstep(0.47, 0.5, max(g.x, g.y));
          vec2 q = floor(p.xz / 1.4); float f = step(0.86, hs(q)) * (1.0 - str);
          c = vec3(0.012, 0.012, 0.035) + kante * str * 0.7 + mix(vec3(1.4, 0.8, 0.3), vec3(1.3, 0.2, 0.9), hs(q + 7.0)) * f * 0.8;
          c = mix(c, dunkel * 2.0, fbm(p.xz * 0.02 + zeit * 0.01) * 0.6);
        }
        gl_FragColor = vec4(mix(c, horizont, weit), 1.0); ${ENDE}
      }` });
  const portalMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { rausch: uni.rausch, zeit: uni.zeit, farbe: { value: Farbe(0) } },
    vertexShader: 'varying vec2 u; void main(){ u = uv - 0.5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float zeit; uniform vec3 farbe; varying vec2 u; ${RAUSCH}
      void main(){ float r = length(u) * 2.0, w = atan(u.y, u.x); float n = ns(vec2(w * 2.0 + r * 5.0 - zeit * 1.5, r * 5.0 - zeit)); gl_FragColor = vec4(farbe * (0.1 + n * 0.35) * smoothstep(1.0, 0.85, r) * (0.25 + r * r), 1.0); ${ENDE} }` });

  // ---------- Strecke auswürfeln ----------
  const KU = new THREE.BoxGeometry(1, 1, 1);
  const L = { saat: 1, stufe: 1, gebaut: '', thema: THEMEN[0], tore: [], weg: [], spruenge: [], teile: [], anfang: [], start: V(0, 24, 0), gold: 60 };
  let himmelMesh = null, meerMesh = null, umwelt = null, pollen = null;
  function bauen() {
    const z = zufall(L.saat * 7919 + 13), th = L.thema = THEMEN[Math.floor(z() * THEMEN.length)];
    const schwer = L.stufe < 0.9 ? 0.1 : L.stufe < 1.2 ? 0.4 : L.stufe < 1.5 ? 0.7 : 1, zw = (a, b) => a + (b - a) * z();
    L.tore = []; L.weg = []; L.spruenge = []; L.teile = []; L.anfang = []; L.gebaut = L.saat + '/' + L.stufe;
    const kanten = [], felsen = [], halme = [];
    // c = Zeiger: Mitte der Kante, an der es weitergeht. Richtung n: 0 = Norden (-z), 1 = Osten, 2 = Westen (nie zurück → nichts überschneidet sich)
    const c = { x: 0, y: 24, z: 0, n: 0 }, WEG = [[0, -1], [1, 0], [-1, 0]];
    const ort = (f, s) => { const [dx, dz] = WEG[c.n]; return [c.x + dx * f - dz * s, c.z + dz * f + dx * s]; };
    const K = (f0, f1, s0, s1, y0, y1, mat, art = 'stein', extra) => { const [ax, az] = ort(f0, s0), [bx, bz] = ort(f1, s1); return kiste(Math.min(ax, bx), c.y + y0, Math.min(az, bz), Math.max(ax, bx), c.y + y1, Math.max(az, bz), mat, art, extra); };
    const punkt = (f, s, y, art) => { const [x, zz] = ort(f, s); L.weg.push({ p: V(x, c.y + y + 0.45, zz), art }); };
    const flaeche = th.gras ? 'gras' : 'stein', belag = [th.seite, th.seite, th.oben, th.seite, th.seite, th.seite];
    const platt = (f0, f1, s0, s1, y, dick = 0.7, natur = true) => {   // Plattform: Belag, Leuchtkante, Fels darunter, Gras
      const m = K(f0, f1, s0, s1, y - dick, y, belag, flaeche), P = m.geometry.parameters, px = m.position.x, pz = m.position.z, yo = c.y + y, b = P.width, t = P.depth;
      const farbe = th.kante2 && kanten.length % 8 >= 4 ? th.kante2 : th.kante;
      for (const [x, zz, bx, bz] of [[px, pz - t / 2, b + 0.1, 0.06], [px, pz + t / 2, b + 0.1, 0.06], [px - b / 2, pz, 0.06, t], [px + b / 2, pz, 0.06, t]]) kanten.push([x, yo - 0.1, zz, bx, 0.07, bz, farbe]);
      if (natur && Math.min(b, t) > 1.4) felsen.push([px, yo - dick, pz, b * 0.52, zw(1.2, 2.6) + Math.min(b, t) * 0.3, t * 0.52]);
      if (th.gras) for (let i = 0, n = Math.min(420, b * t * 17); i < n; i++) { const x = z() - 0.5, zz = z() - 0.5; if (Math.max(Math.abs(x), Math.abs(zz)) > 0.3 || z() < 0.25) halme.push([px + x * b * 0.96, yo, pz + zz * t * 0.96, z()]); }
      return m;
    };
    const vor = (f, y, s = 0) => { const [x, zz] = ort(f, s); c.x = x; c.z = zz; c.y += y; };
    const sprung = (weite, hoch) => L.spruenge.push({ weite, hoch });
    const tor = (f, art) => {   // Leuchtring, durch den man durch muss
      const [x, zz] = ort(f, 0), g = new THREE.Group(); g.position.set(x, c.y + 1.75, zz); g.rotation.y = c.n ? Math.PI / 2 : 0;
      const mat = new THREE.MeshStandardMaterial({ color: 0x111111, emissive: art === 'ziel' ? 0xffc93a : art === 'start' ? 0x2fff78 : th.kante, emissiveIntensity: art === 'start' ? 1.6 : 3 });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(2.0, 0.07, 12, 64), mat); g.add(ring);
      const rahmen = new THREE.Mesh(new THREE.TorusGeometry(2.17, 0.13, 10, 48), new THREE.MeshStandardMaterial({ color: 0x2a2e38, metalness: 0.85, roughness: 0.3 })); rahmen.castShadow = true; g.add(rahmen);
      const pm = portalMat.clone(); pm.uniforms.zeit = uni.zeit; pm.uniforms.rausch = uni.rausch; pm.uniforms.farbe.value = mat.emissive; g.add(new THREE.Mesh(new THREE.CircleGeometry(1.95, 40), pm));
      gruppe.add(g); L.tore.push({ p: V(x, c.y + 0.4, zz), n: c.n, art, mat, ring, gr: 1, blick: c.n === 0 ? 0 : c.n === 1 ? -Math.PI / 2 : Math.PI / 2 });
    };

    const TEILE = {
      spruenge() { const n = 3 + Math.floor(z() * 3); for (let i = 0; i < n; i++) { const g = zw(1.7, 2.3) + schwer * zw(0.4, 1.7), l = zw(2.2, 3.4) - schwer * 0.4, y = zw(-0.7, 0.5), s = i === n - 1 ? 0 : zw(-1.2, 1.2), b = 1.7 - schwer * 0.5; platt(g, g + l, s - b, s + b, y); sprung(g, y); punkt(g + 0.6, s, y, 'sprung'); punkt(g + l - 0.4, s, y, 'lauf'); vor(g + l, y, s); } },
      kletterwand() { const h = zw(3.5, 5) + schwer * 2.5; K(0, 4, -2, 2, -1.5, h, belag, flaeche); kanten.push(); const m = platt(-0.02, 4, -2.02, 2.02, h, 0.5, false); m.userData.art = flaeche; const [fx, fz] = ort(2, 0); felsen.push([fx, c.y - 1.5, fz, 2.1, 3.5, 2.1]);
        for (let i = 0; i < 5; i++) K(-0.22, 0, zw(-1.6, 0.9), zw(1, 1.7), 0.7 + i * (h - 1) / 5, 0.85 + i * (h - 1) / 5, th.seite);   // Griff-Leisten (nur Hilfe – die Wand geht auch so)
        punkt(-0.6, 0, 0, 'lauf'); punkt(-0.6, 0, h - 0.3, 'kletter'); punkt(0.8, 0, h, 'kletter'); punkt(3.5, 0, h, 'lauf'); vor(4, h); },
      saeulen() { const n = 4 + Math.floor(z() * 3); let f = 0, y = 0; for (let i = 0; i < n; i++) { const r = 1.05 - schwer * 0.3, g = zw(1.4, 1.9) + schwer * 1.1, s = i % 2 ? zw(0.3, 1.1) : -zw(0.3, 1.1), dy = zw(-0.3, 0.6); f += g + r; y += dy; const [x, zz] = ort(f, s); saeule(x, zz, r, c.y + y - 5, c.y + y, th.seite, 'stein'); const ring = deko(new THREE.TorusGeometry(r * 0.94, 0.035, 6, 32), kanteMat, x, c.y + y - 0.12, zz, false); ring.rotation.x = Math.PI / 2; felsen.push([x, c.y + y - 5, zz, r, 2.4, r]); sprung(g, dy); punkt(f, s, y, 'sprung'); f += r; }
        const g = zw(1.5, 2) + schwer * 0.6; platt(f + g, f + g + 3, -1.6, 1.6, y); sprung(g, 0); punkt(f + g + 1, 0, y, 'sprung'); vor(f + g + 3, y); },
      wandlauf() { const s = z() < 0.5 ? 1 : -1, l = 7 + schwer * 2.5, wand = (f, q) => { K(f, f + l, Math.min(q * 1.6, q * 2.2), Math.max(q * 1.6, q * 2.2), -2.2, 3.6, th.seite); for (const y of [-0.2, 1.4]) { const [ax, az] = ort(f + l / 2, q * 1.59); kanten.push([ax, c.y + y, az, c.n ? l : 0.05, 0.08, c.n ? 0.05 : l, th.kante2 || th.kante]); } };
        wand(-1.2, s); wand(l - 2.2, -s); sprung(2.4, 0); punkt(0, 0, 0, 'lauf'); punkt(0.8, s * 1.15, 0.6, 'sprung'); punkt(l - 2, s * 1.15, 0.5, 'wand'); punkt(l - 0.4, -s * 1.15, 0.6, 'sprung'); punkt(2 * l - 2.8, -s * 1.15, 0.3, 'wand');
        const e = 2 * l - 2.2 + 1; platt(e, e + 9, -2.4, 2.4, -0.6); sprung(1.2, -0.6); punkt(e + 1.5, 0, -0.6, 'sprung'); punkt(e + 8, 0, -0.6, 'lauf'); vor(e + 9, -0.6); },
      trampolin() { const h = zw(2.6, 3.4) + schwer * 0.7, [x, zz] = ort(2.4, 0); saeule(x, zz, 1.7, c.y - 2.5, c.y - 1.3, huepfMat, 'pilz', { huepf: true }); const ring = deko(new THREE.TorusGeometry(1.54, 0.07, 8, 40), kanteMat, x, c.y - 1.3, zz, false); ring.rotation.x = Math.PI / 2; felsen.push([x, c.y - 2.5, zz, 1.6, 1.8, 1.6]); sprung(0.7, -1.3);
        platt(4.4, 8.4, -1.8, 1.8, h); punkt(2.4, 0, -1.3, 'sprung'); punkt(5.6, 0, h, 'sprung'); punkt(8, 0, h, 'lauf'); vor(8.4, h); },
      sprossen() { const n = 6 + Math.round(schwer * 3), d = 1.2 + schwer * 0.55; let f = 0;   // 🪜 Brücke aus einzelnen Balken: von einem zum nächsten ziehen und schwingen
        for (let i = 0; i < n; i++) { f += d; const y = Math.sin(i / (n - 1) * Math.PI) * -0.7; K(f - 0.25, f + 0.25, -1.5, 1.5, y - 0.25, y, holmMat, 'metall'); for (const s of [-1, 1]) { const [x, zz] = ort(f, s * 1.52); kanten.push([x, c.y + y - 0.12, zz, c.n ? 0.54 : 0.06, 0.29, c.n ? 0.06 : 0.54, th.kante]); } sprung(d - 0.5, i ? 0.1 : -0.1); punkt(f, 0, y, 'sprung'); }
        f += d - 0.2; platt(f, f + 3.2, -1.7, 1.7, 0); sprung(d - 0.5, 0); punkt(f + 0.8, 0, 0, 'sprung'); punkt(f + 2.8, 0, 0, 'lauf'); vor(f + 3.2, 0); },
      tunnel() { const l = 11; platt(1.6, 1.6 + l, -1.7, 1.7, 0); sprung(1.6, 0); K(1.6, 1.6 + l, -1.7, -1.4, 0, 2.7, th.seite); K(1.6, 1.6 + l, 1.4, 1.7, 0, 2.7, th.seite); K(1.6, 1.6 + l, -1.7, 1.7, 2.7, 3, th.seite);
        let s = z() < 0.5 ? 1 : -1; punkt(2.2, 0, 0, 'sprung'); for (let f = 4; f < l; f += 2.9) { K(f, f + 0.45, s > 0 ? 0 : -1.4, s > 0 ? 1.4 : 0, 0, 2.7, th.seite); punkt(f + 0.2, -s * 0.7, 0, 'lauf'); const [x, zz] = ort(f + 1.5, 0); kanten.push([x, c.y + 2.66, zz, c.n ? 0.08 : 2.6, 0.05, c.n ? 2.6 : 0.08, th.kante]); s = -s; } punkt(1.2 + l, 0, 0, 'lauf'); vor(1.6 + l, 0); },
      balken() { let s = 0; const b = 0.42 - schwer * 0.14; let f = 0; for (let i = 0; i < 3; i++) { const l = zw(3, 4); K(f, f + l, s - b, s + b, -0.35, 0, belag, flaeche); const n = clamp(s + (z() < 0.5 ? -1.6 : 1.6), -1.6, 1.6); if (i < 2) { K(f + l - 2 * b, f + l, Math.min(s, n) - b, Math.max(s, n) + b, -0.35, 0, belag, flaeche); punkt(f + l - b, s, 0, 'lauf'); punkt(f + l - b, n, 0, 'lauf'); s = n; } f += l; }
        punkt(f - 0.3, s, 0, 'lauf'); platt(f, f + 3, -2.1, 2.1, 0); punkt(f + 2, 0, 0, 'lauf'); vor(f + 3, 0); },
      abgrund() { const t = zw(5, 7); platt(1.8, 9.5, -2, 2, -t); sprung(1.8, -t); punkt(0, 0, 0, 'lauf'); punkt(3.6, 0, -t, 'sprung'); punkt(9, 0, -t, 'lauf'); vor(9.5, -t); },
    };
    const kanteMat = new THREE.MeshStandardMaterial({ color: 0x111111, emissive: th.kante, emissiveIntensity: th.kraft }), huepfMat = new THREE.MeshStandardMaterial({ color: 0xff4f8a, emissive: 0xff2f70, emissiveIntensity: 0.5, roughness: 0.35 }), holmMat = new THREE.MeshStandardMaterial({ color: 0xb9c2d0, metalness: 0.85, roughness: 0.3 });

    // 🚦 Start
    platt(-9, 0, -4, 4, 0, 1.2); L.start.set(0, 24, 6.4); punkt(-6, 0, 0, 'lauf'); punkt(-0.6, 0, 0, 'lauf'); tor(-1.6, 'start');
    const anzahl = L.stufe < 0.9 ? 8 : L.stufe < 1.2 ? 12 : L.stufe < 1.5 ? 15 : 18; let letzter = '', gerade = 0, vorletzter = '';
    for (let i = 0; i < anzahl; i++) {
      const topf = Object.keys(TEILE).filter(k => k !== letzter && k !== vorletzter && !(c.y > 33 && (k === 'kletterwand' || k === 'trampolin')) && !(c.y < 21 && k === 'abgrund') && !(i === 0 && k === 'wandlauf'));
      const name = i === 0 ? 'spruenge' : topf[Math.floor(z() * topf.length)]; vorletzter = letzter; letzter = name; L.teile.push(name); L.anfang.push(V(c.x, c.y, c.z)); TEILE[name](); gerade++;
      if (i % 2 === 1 || i === anzahl - 1) {   // 🚩 Rastplatz mit Tor – hier kann die Strecke abbiegen
        const g = zw(1.6, 2.2), ende = i === anzahl - 1, gr = ende ? 7 : 5.2; platt(g, g + gr, -gr / 2, gr / 2, 0, 0.9); sprung(g, 0); punkt(g + 0.6, 0, 0, 'sprung'); tor(g + gr / 2, ende ? 'ziel' : 'zwischen'); punkt(g + gr / 2, 0, 0, 'lauf');
        if (!ende && gerade >= 2) { vor(g + gr / 2, 0); c.n = c.n ? 0 : z() < 0.5 ? 1 : 2; vor(gr / 2, 0); L.tore[L.tore.length - 1].blick = c.n === 0 ? 0 : c.n === 1 ? -Math.PI / 2 : Math.PI / 2; gerade = 0; } else vor(g + gr, 0);
        if (!ende) punkt(-0.4, 0, 0, 'lauf');
      }
    }
    // ⏱️ Medaillen-Zeiten aus der Länge der Strecke
    const TEMPO = { lauf: 5, sprung: 6.5, kletter: 3, wand: 7 }; let t = 0;
    L.weg.forEach((q, i) => { if (i) t += Math.max(0.12, q.p.distanceTo(L.weg[i - 1].p) / TEMPO[q.art]); q.t = t; });
    L.gold = Math.round(t * 1.25); L.silber = Math.round(Math.min(230, t * 1.9)); L.bronze = Math.round(Math.min(SR_ZEIT - 10, t * 3));

    // ---------- alles, was viele Male vorkommt, auf einmal zeichnen (schnell!) ----------
    const o = new THREE.Object3D(), farbe = new THREE.Color();
    const viele = (geo, mat, liste, setzen, schatten = true) => { if (!liste.length) return null; const m = new THREE.InstancedMesh(geo, mat, liste.length); liste.forEach((q, i) => { o.rotation.set(0, 0, 0); setzen(q, i, m); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.castShadow = schatten; m.receiveShadow = true; m.receiveShadow = schatten; m.computeBoundingSphere(); gruppe.add(m); return m; };
    const lm = new THREE.MeshBasicMaterial({ color: 0xffffff });
    viele(KU, lm, kanten, ([x, y, zz, a, b, d, f], i, m) => { o.position.set(x, y, zz); o.scale.set(a, b, d); m.setColorAt(i, farbe.set(f).multiplyScalar(th.kraft)); }, false);
    const zapfen = (saat, det = 3) => {   // umgedrehter Felsen: oben flach, unten spitz und rau
      const r = zufall(saat), g = new THREE.CylinderGeometry(1, 0.08, 1, 11, 5 + det, false), p = g.attributes.position, uv = g.attributes.uv, stoss = {};
      for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = Math.round(Math.atan2(p.getZ(i), p.getX(i)) * 20) + '|' + y.toFixed(3); stoss[k] ??= 0.75 + r() * 0.5; const rund = 1 - Math.pow(0.5 - y, 1.6) * 0.75, f = y > 0.49 ? 1 : stoss[k] * rund / Math.max(0.12, 1 - (0.5 - y) * 0.92); p.setX(i, p.getX(i) * f); p.setZ(i, p.getZ(i) * f); if (y < 0.49 && y > -0.49) p.setY(i, y + (stoss[k] - 1) * 0.12); uv.setXY(i, uv.getX(i) * 3, uv.getY(i) * 2); }
      g.translate(0, -0.5, 0); g.computeVertexNormals(); return g;
    };
    const einfach = q => { const m = new THREE.MeshLambertMaterial({ color: q.color, map: q.map, emissiveMap: q.map }), hell = Farbe(th.horizont).lerp(Farbe(th.zenit), 0.35).multiplyScalar(0.5); let von = null; m.onBeforeRender = () => { if (von !== q.map) { von = q.map; m.map = m.emissiveMap = q.map; m.color.copy(q.color); m.emissive.copy(q.color).multiply(hell); } }; return m; }, felsMat = einfach(th.seite), kuppeMat = einfach(th.oben); [0, 1, 2].forEach(k => viele(zapfen(k + 5), felsMat, felsen.filter((q, i) => i % 3 === k), ([x, y, zz, a, h, b], i) => { o.position.set(x, y + 0.02, zz); o.scale.set(a, h, b); o.rotation.y = (i * 1.7) % 6; if (Math.abs(a - b) > 0.4) o.rotation.y = 0; }, false));
    // 🏝️ schwebende Felsen und Türme in der Ferne (weit genug weg von der Strecke)
    const ferne = [], frei = (x, zz, r) => L.weg.every(q => Math.hypot(q.p.x - x, q.p.z - zz) > r + 11);
    for (let i = 0; i < 260 && ferne.length < 90; i++) { const q = L.weg[Math.floor(z() * L.weg.length)].p, wk = z() * 6.28, d = 18 + z() * z() * 110, r = 2 + z() * 5 + d * 0.06, x = q.x + Math.cos(wk) * d, zz = q.z + Math.sin(wk) * d; if (frei(x, zz, r)) ferne.push([x, q.y + zw(-10, 16), zz, r, r * zw(1.3, 2.8), r * zw(0.8, 1.2)]); }
    [0, 1].forEach(k => { const li = ferne.filter((q, i) => i % 2 === k); viele(zapfen(k + 21, 3), felsMat, li, ([x, y, zz, a, h, b], i) => { o.position.set(x, y, zz); o.scale.set(a, h, b); o.rotation.y = i; }, false); });
    const kuppe = new THREE.SphereGeometry(1, 14, 4, 0, 6.3, 0, 1.5708); viele(kuppe, kuppeMat, ferne, ([x, y, zz, a, h, b], i) => { o.position.set(x, y - 0.05, zz); o.scale.set(a * 1.02, a * 0.22, b * 1.02); o.rotation.y = i >> 1; }, false);
    const lichter = ferne.filter((q, i) => i % 3 === 0); if (th.kante2 || th.meer === 1) viele(KU, lm, lichter, ([x, y, zz, a], i, m) => { o.position.set(x, y + a * 0.7, zz); o.scale.set(0.35, a * 1.2, 0.35); m.setColorAt(i, farbe.set(i % 2 && th.kante2 ? th.kante2 : th.kante).multiplyScalar(2.5)); }, false);
    // 🌿 Gras, das im Wind weht
    if (halme.length) {
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-0.016, 0, 0, 0.016, 0, 0, 0, 0.17, 0.04], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
      const gm = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, emissive: Farbe(th.gras[0]).multiplyScalar(0.7) }); gm.onBeforeCompile = s => { s.uniforms.zeit = uni.zeit; s.vertexShader = 'uniform float zeit;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n float wehen = position.y * position.y * 4.0; transformed.x += sin(zeit * 2.2 + instanceMatrix[3].x * 0.7 + instanceMatrix[3].z) * wehen * 0.35;'); };
      const a = Farbe(th.gras[0]), b = Farbe(th.gras[1]); viele(g, gm, halme, ([x, y, zz, q], i, m) => { o.position.set(x, y, zz); o.rotation.y = q * 40; o.scale.set(1 + q, 0.6 + q * 0.9, 1 + q); m.setColorAt(i, farbe.copy(a).lerp(b, q)); }, false);
    }
    // ✨ Funken / Schneeflocken / Glut in der Luft (fliegen um die Kamera herum)
    const pg = new THREE.BufferGeometry(), pp = []; for (let i = 0; i < 400; i++) pp.push(z() * 40, z() * 24, z() * 40); pg.setAttribute('position', new THREE.Float32BufferAttribute(pp, 3));
    pollen = new THREE.Points(pg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { zeit: uni.zeit, farbe: { value: Farbe(th.kante).lerp(Farbe(0xffffff), th.name[0] === '❄' ? 0.8 : 0.3) }, auf: { value: th.meer === 1 ? 1.2 : th.name[0] === '❄' ? -1.6 : 0.15 } },
      vertexShader: `uniform float zeit, auf; varying float a; void main(){ vec3 p = position + vec3(sin(zeit * 0.4 + position.z), zeit * auf, cos(zeit * 0.3 + position.x)); vec3 g = vec3(40.0, 24.0, 40.0); p = mod(p - cameraPosition + g * 0.5, g) - g * 0.5 + cameraPosition; vec4 q = viewMatrix * vec4(p, 1.0); a = smoothstep(20.0, 8.0, -q.z) * smoothstep(0.5, 2.0, -q.z); gl_PointSize = 38.0 / max(1.0, -q.z); gl_Position = projectionMatrix * q; }`,
      fragmentShader: `uniform vec3 farbe; varying float a; void main(){ float r = length(gl_PointCoord - 0.5); gl_FragColor = vec4(farbe * smoothstep(0.5, 0.0, r) * a * 0.8, 1.0); ${ENDE} }` })); pollen.frustumCulled = false; gruppe.add(pollen);
    // 🌤️ Himmel + Meer + Spiegel-Licht
    for (const k of ['zenit', 'horizont', 'tief', 'sonne', 'wolke', 'dunkel', 'kante']) uni[k].value.set(th[k]);
    uni.weg.value.set(...th.weg).normalize(); uni.sterne.value = th.sterne; uni.art.value = th.meer;
    himmelMesh = new THREE.Mesh(new THREE.SphereGeometry(280, 40, 24), himmelMat); himmelMesh.renderOrder = -10; himmelMesh.frustumCulled = false; gruppe.add(himmelMesh);
    meerMesh = new THREE.Mesh(new THREE.CircleGeometry(275, 48), meerMat); meerMesh.rotation.x = -Math.PI / 2; meerMesh.position.y = 1; meerMesh.frustumCulled = false; gruppe.add(meerMesh);
    karte.stimmung = { himmel: th.horizont, nebel: th.horizont, near: th.near, far: th.far, hemi: th.zenit, boden: th.tief, hemiI: th.hemi, sonne: th.licht, sonneFarbe: th.sonne };
    karte.sonneWeg = th.weg; umweltAn();
  }
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  function umweltAn() {   // der Himmel spiegelt sich in allem (Bild-basiertes Licht)
    umweltAus(); const pm = new THREE.PMREMGenerator(renderer), s = new THREE.Scene(); s.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), himmelMat));
    uni.scheibe.value = 0; umwelt = pm.fromScene(s, 0.02, 0.1, 200); uni.scheibe.value = 1; pm.dispose(); szene.environment = umwelt.texture;
  }
  function umweltAus() { szene.environment = null; if (umwelt) { umwelt.dispose(); umwelt = null; } }

  const karte = {
    id: 'speedrun', name: '⚡ Speedrun', rand: 1500, stimmung: { himmel: 0, nebel: 0, near: 60, far: 230, hemi: 0xffffff, boden: 0xffffff, hemiI: 0.4, sonne: 2.5, sonneFarbe: 0xffffff }, sonneWeg: [40, 26, -60],
    kennung: () => L.saat + '/' + L.stufe, bauen, abbauen: umweltAus,
    spawn: i => [L.start.x + ((i % 5) - 2) * 1.3, L.start.y + 0.5, L.start.z + Math.floor(i / 5) * 1.1], wander: () => L.start.clone(),
    menuKamera(t, k) { const n = L.weg.length - 1, q = ((t * 5) % n + n) % n, i = Math.floor(q), a = L.weg[i].p, b = L.weg[Math.min(n, i + 1)].p, x = a.x + (b.x - a.x) * (q - i), y = a.y + (b.y - a.y) * (q - i), z = a.z + (b.z - a.z) * (q - i); k.position.lerp(tmp.set(x + 7, y + 6, z + 9), k.userData.sr ? 0.02 : 1); k.userData.sr = true; k.lookAt(x, y, z); },
    update(dt, zeit) { uni.zeit.value = zeit % 5000; const p = w.kamera.position; if (himmelMesh) himmelMesh.position.copy(p); if (meerMesh) { meerMesh.position.x = p.x; meerMesh.position.z = p.z; } for (const t of L.tore) { t.gr += (1 - t.gr) * Math.min(1, dt * 5); t.ring.scale.setScalar(t.gr); } },
  };
  const tmp = V(0, 0, 0);

  // ---------------------------------------------------------------------
  //  🐒⚡ ZISCH, der Speedrun-Affe: Rennanzug, Flossen-Helm, Visier, Blitz auf der Brust, wehender Schal
  // ---------------------------------------------------------------------
  const TUERKIS = '#12c9bd';
  const blitzForm = new THREE.Shape([[0.02, 0.1], [-0.055, -0.01], [-0.008, -0.01], [-0.03, -0.1], [0.055, 0.025], [0.008, 0.025], [0.045, 0.1]].map(([x, y]) => new THREE.Vector2(x, y)));
  function baueZisch(farbe, fehlt, geist) {
    const g = w.baueAffe(TUERKIS, { hut: 'zisch' }, fehlt), U = g.userData, f = Farbe(farbe), sat = {}; f.getHSL(sat); if (sat.s < 0.25) f.set(0xff8a1a);   // graue Fellfarben → Orange, damit es leuchtet
    const anzug = new THREE.MeshStandardMaterial({ color: 0x161a24, metalness: 0.35, roughness: 0.38 }), leucht = new THREE.MeshStandardMaterial({ color: 0x222222, emissive: f, emissiveIntensity: 1.35 }), stoff = new THREE.MeshStandardMaterial({ color: f, side: THREE.DoubleSide, roughness: 0.75 });
    const visier = new THREE.MeshPhysicalMaterial({ color: 0xff9a2a, metalness: 0.2, roughness: 0.06, transparent: true, opacity: 0.38 });
    const dazu = (geo, mat, x, y, z, sx, sy, sz, t, eltern = g) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; if (t) m.userData.t = t; eltern.add(m); return m; };
    const KG = new THREE.SphereGeometry(1, 24, 16);
    dazu(KG, anzug, 0, -0.04, 0.012, 0.325, 0.455, 0.34, 'rumpf');   // Rennanzug
    for (const [y, r] of [[-0.23, 0.302], [-0.29, 0.274]]) dazu(new THREE.TorusGeometry(1, 0.03, 6, 40), leucht, 0, y, 0.012, r, r * 1.03, r, 'rumpf').rotation.x = Math.PI / 2;
    const b = dazu(new THREE.ExtrudeGeometry(blitzForm, { depth: 0.02, bevelEnabled: false }), leucht, 0, 0.03, 0.335, 1.45, 1.45, 1, 'rumpf'); b.rotation.x = -0.1;
    // Helm: Schale hinten/oben + Flosse + Streifen
    dazu(new THREE.SphereGeometry(1, 28, 16, 0, Math.PI * 2, 0, 1.25), anzug, 0, 0.53, -0.015, 0.345, 0.345, 0.35, 'kopf').rotation.x = -0.42;
    const fl = new THREE.Shape(); fl.moveTo(0.22, 0.3); fl.quadraticCurveTo(0.05, 0.47, -0.42, 0.44); fl.quadraticCurveTo(-0.3, 0.25, -0.33, 0.05); fl.lineTo(-0.2, 0.1); fl.quadraticCurveTo(0, 0.36, 0.22, 0.3);
    const fg = new THREE.ExtrudeGeometry(fl, { depth: 0.035, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 2 }); fg.translate(0, 0, -0.0175); dazu(fg, leucht, 0, 0.53, 0, 1, 1, 1, 'kopf').rotation.y = -Math.PI / 2;
    const vi = dazu(new THREE.SphereGeometry(1, 28, 10, Math.PI * 0.12, Math.PI * 0.76, 1.12, 0.62), visier, 0, 0.58, 0.02, 0.33, 0.3, 0.35, 'kopf'); vi.castShadow = false;
    // Schal: zwei Bänder, die im Fahrtwind wehen
    dazu(new THREE.TorusGeometry(0.2, 0.055, 10, 28), stoff, 0, 0.265, 0.02, 1, 1, 0.9, 'rumpf').rotation.x = Math.PI / 2;
    const baender = [-1, 1].map(s => { const pg = new THREE.PlaneGeometry(0.11, 1, 1, 12); pg.translate(0, -0.5, 0); const m = dazu(pg, stoff, s * 0.07, 0.27, -0.2, 1, 0.85 + s * 0.08, 1, 'rumpf'); m.userData.vor = pg.attributes.position.clone(); m.userData.s = s; m.frustumCulled = false; return m; });
    for (const h of U.haende) { dazu(new THREE.TorusGeometry(0.095, 0.02, 6, 20), leucht, 0, 0.09, 0, 1, 1, 1, null, h).rotation.x = Math.PI / 2; const hs = dazu(KG, anzug, 0, 0.015, -0.02, 0.117, 0.1, 0.075, null, h); hs.userData.handschuh = true; }
    let weh = 0.2;
    U.zisch = (t, tempo) => { weh += (clamp(tempo / 9, 0.08, 1) - weh) * 0.12; for (const m of baender) { const p = m.geometry.attributes.position, v = m.userData.vor; for (let i = 0; i < p.count; i++) { const y = -v.getY(i), q = Math.sin(t * (5 + weh * 9) - y * 7 + m.userData.s) * 0.1 * y * (0.4 + weh); p.setXYZ(i, v.getX(i) + q * 0.6, -y * (1 - weh * 0.85), -y * weh + q); } p.needsUpdate = true; } };
    if (geist) g.traverse(o => { if (o.isMesh) { o.castShadow = false; o.material = o.material.clone(); Object.assign(o.material, { transparent: true, opacity: 0.32 * (o.material.opacity ?? 1), depthWrite: false }); if (o.material.emissive) { o.material.emissive.lerp(Farbe(0x3fd8ff), 0.5); o.material.emissiveIntensity = Math.max(0.35, o.material.emissiveIntensity * 0.5); } } });
    return g;
  }

  // ---------------------------------------------------------------------
  //  ⏱️ Der Lauf: Uhr, Tore, Abstürze, Geist
  // ---------------------------------------------------------------------
  const S = { uhr: null, tor: 0, beste: null, letzte: null, fertig: false, spur: [], geistSpur: null, stuerze: 0, tippT: 0 };
  let geist = null, spurT = 0;
  const ichV = V(0, 0, 0), zeitText = t => t == null ? '–' : `${Math.floor(t / 60)}:${(t % 60).toFixed(2).padStart(5, '0')}`;
  const medaille = t => t <= L.gold ? '🥇' : t <= L.silber ? '🥈' : t <= L.bronze ? '🥉' : '🏁';
  function hinstellen(p, blick) { const e = w.ich(); e.pos.copy(p); e.vel.set(0, 0, 0); w.blick(blick, -0.12); }
  function neustart(still) {   // R = noch mal von vorne, gleiche Strecke
    const e = w.ich(); if (!e) return; S.uhr = null; S.tor = 0; S.fertig = false; S.spur = []; S.stuerze = 0;
    for (const t of L.tore) if (t.art === 'zwischen') { t.mat.emissive.set(L.thema.kante); t.mat.emissiveIntensity = 3; }
    if (!still) hinstellen(tmp.set(e.pos.x, L.start.y + 0.5, L.start.z).setX(clamp(e.pos.x - L.start.x, -3, 3) + L.start.x), 0);
  }
  function neu() { S.beste = S.letzte = null; S.geistSpur = null; neustart(true); geistWeg(); w.blick(0, -0.12); }
  function geistWeg() { if (geist) { szene.remove(geist); geist.traverse(o => { if (o.isMesh) o.material.dispose(); }); geist = null; } }
  function geistOrt(t, z) {
    if (S.uhr == null) { z.set(L.start.x + 2.6, L.start.y + 0.45, L.tore[0].p.z + 1.3); const e = w.ich(); return { ry: Math.atan2(-(e.pos.x - z.x), -(e.pos.z - z.z)), art: 'wartet' }; }   // wartet neben dem Start und schaut dich an
    // eigene Bestzeit nachspielen – oder Zisch läuft die Gold-Zeit vor
    if (S.geistSpur) { const i = Math.min(S.geistSpur.length - 2, Math.floor(t * 20)); if (i < 0) return null; const a = S.geistSpur[i], b = S.geistSpur[i + 1], q = clamp(t * 20 - i, 0, 1); z.set(a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q, a[2] + (b[2] - a[2]) * q); return { ry: a[3], art: 'spur', h: a }; }
    const W = L.weg, tt = t * W[W.length - 1].t / L.gold; let i = 1; while (i < W.length - 1 && W[i].t < tt) i++;
    const a = W[i - 1], b = W[i], q = clamp((tt - a.t) / Math.max(0.01, b.t - a.t), 0, 1); z.lerpVectors(a.p, b.p, q); if (b.art === 'sprung') z.y += Math.sin(q * Math.PI) * Math.min(1.4, a.p.distanceTo(b.p) * 0.22);
    return { ry: Math.hypot(b.p.x - a.p.x, b.p.z - a.p.z) > 0.2 ? Math.atan2(-(b.p.x - a.p.x), -(b.p.z - a.p.z)) : null, art: b.art };
  }
  const zA = V(0, 0, 0), zB = V(0, 0, 0);
  function geistUpdate(dt, t) {
    if (!geist) { geist = baueZisch('#3fd8ff', null, true); geist.userData.altP = V(0, 0, 0); szene.add(geist); }
    const o = geistOrt(S.uhr ?? 0, zA); if (!o) return;
    const G = geist.userData, tempo = G.altP.distanceTo(zA) / Math.max(dt, 0.001); G.altP.copy(zA); geist.position.copy(zA); geist.position.y -= 0.05;
    if (o.ry != null) { const z = o.ry + Math.PI; let d = Math.atan2(Math.sin(z - geist.rotation.y), Math.cos(z - geist.rotation.y)); geist.rotation.y += d * Math.min(1, dt * 9); }
    geist.updateMatrixWorld();
    for (let i = 0; i < 2; i++) { const s = i ? 1 : -1, sch = w.schulter[i];
      if (o.h) zB.set(o.h[4 + i * 3], o.h[5 + i * 3], o.h[6 + i * 3]), geist.worldToLocal(zB);
      else { const ph = t * (S.uhr == null ? 1.5 : 7) + i * Math.PI; if (o.art === 'kletter') zB.set(s * 0.35, 1 + Math.sin(ph) * 0.35, 0.35 + Math.cos(ph) * 0.2); else if (S.uhr == null) zB.set(s * 0.45, -0.35 + Math.sin(ph) * 0.03, 0.25); else zB.set(s * 0.45, -0.1 + Math.sin(ph) * 0.4, 0.45 + Math.cos(ph) * 0.55); }
      w.armSetzen(G.arme[i], G.haende[i], sch, zB, 1.1); }
    G.zisch(t, tempo); geist.visible = !(w.ich().pos.distanceTo(geist.position) < 0.9);
  }
  function update(dt) {
    const e = w.ich(), sp = w.spiel; if (!e) return; const t = performance.now() / 1000;
    for (const a of w.affen.values()) if (a.modell && a.modell.userData.zisch) a.modell.userData.zisch(t + a.farbe.charCodeAt(1), a.vel.length());
    if (sp.phase === 'ende') { geistWeg(); return; }
    geistUpdate(dt, t);
    if (S.uhr == null && !S.fertig) { if (e.pos.z < L.tore[0].p.z && e.pos.y > L.start.y - 2) { S.uhr = 0; S.tor = 1; S.spur = []; spurT = 0; L.tore[0].gr = 1.35; w.SFX.los(); } }
    else if (!S.fertig) {
      S.uhr += dt; spurT -= dt;
      while (spurT <= 0) { spurT += 0.05; const r = x => Math.round(x * 100) / 100, h = e.haende; S.spur.push([r(e.pos.x), r(e.pos.y), r(e.pos.z), r(e.ry), r(h[0].x), r(h[0].y), r(h[0].z), r(h[1].x), r(h[1].y), r(h[1].z)]); }
      const T0 = L.tore[S.tor];
      if (T0 && Math.hypot(e.pos.x - T0.p.x, e.pos.z - T0.p.z) < 2.7 && Math.abs(e.pos.y - T0.p.y) < 3.6) {
        T0.gr = 1.4; S.tor++;
        if (T0.art === 'ziel') ziel(e); else { T0.mat.emissive.set(0x4dff88); T0.mat.emissiveIntensity = 2; w.SFX.piep(); w.meldung(`🚩 ${S.tor - 1} / ${L.tore.length - 2}<br><small>${zeitText(S.uhr)}</small>`, '#b7f5c5', 1.1); }
      }
    }
    // 🕳️ Abgestürzt → zurück zum letzten Tor, die Uhr läuft weiter
    const l = L.tore[Math.max(0, S.tor - 1)], n = L.tore[Math.min(L.tore.length - 1, S.tor)];
    if (e.pos.y < Math.max(4, Math.min(l.p.y, n.p.y) - 13)) { if (S.uhr == null || S.tor < 2) { const u = S.uhr; neustart(); if (u != null) w.meldung('🔄 Neuer Versuch!', '#ffd23f', 1); } else { S.stuerze++; hinstellen(ichV.copy(l.p), l.blick); w.meldung('🕳️ Abgestürzt!<br><small>Zurück zum letzten Tor</small>', '#ffb070', 1); } w.SFX.sprung(); }
  }
  function ziel(e) {
    S.fertig = true; const t = S.uhr, rekord = S.beste == null || t < S.beste, m = medaille(t), erster = S.beste == null; S.letzte = t; if (rekord) { S.beste = t; S.geistSpur = S.spur; }
    let st = {}; try { st = JSON.parse(localStorage.getItem('affenfangen-speedrun')) || {}; } catch (x) { /* egal */ } st.ziele = (st.ziele || 0) + 1; st.zeit = Math.min(st.zeit || 9999, Math.round(t * 100) / 100); if (rekord) st[m] = (st[m] || 0) + 1; try { localStorage.setItem('affenfangen-speedrun', JSON.stringify(st)); } catch (x) { /* egal */ }
    w.SFX.sieg(); if (rekord) w.bananen({ '🥇': 25, '🥈': 15, '🥉': 10, '🏁': 5 }[m], 'Speedrun ' + m);
    w.meldung(`${m} ZIEL! ${zeitText(t)}<br><small>${rekord ? (erster ? 'Geschafft!' : '✨ Neue Bestzeit!') : 'Deine Bestzeit: ' + zeitText(S.beste)} · R = nochmal${w.chef() ? ' · Enter = neue Strecke' : ''}</small>`, '#ffd23f', 6); w.geschafft(Math.round(t * 100) / 100);
  }
  return { karte, L, S, THEMEN, baueZisch, geistOrt, update, neustart, neu, geistWeg, umweltAus, zeitText, medaille,
    wuerfeln() { L.saat = 1 + Math.floor(Math.random() * 99999); return L.saat; },
    zumTor() { if (S.uhr == null || S.tor < 2 || S.fertig) neustart(); else { const l = L.tore[S.tor - 1]; hinstellen(ichV.copy(l.p), l.blick); } },
    hudZeit: () => zeitText(S.fertig ? S.letzte : S.uhr ?? 0),
    hudInfo(rest) { const s = Math.max(0, Math.ceil(rest)); return `${L.thema.name} · 🚩 ${Math.max(0, Math.min(S.tor - 1, L.tore.length - 2))}/${L.tore.length - 2} · 🥇 ${zeitText(L.gold).slice(0, -3)} 🥈 ${zeitText(L.silber).slice(0, -3)} 🥉 ${zeitText(L.bronze).slice(0, -3)}${S.beste != null ? ' · ⭐ ' + zeitText(S.beste) : ''} · ⏳ noch ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; },
  };
}
