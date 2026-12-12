// =====================================================================
//  🧍 FIGUREN für Heldensturm – alle Helden aus 3D-Formen gebaut
//  Jede Figur schaut nach -Z (vorne). Schwarze Comic-Umrisse inklusive!
// =====================================================================
import * as THREE from 'three';

// Umriss: die Figur wird von hinten noch einmal etwas dicker in Schwarz gemalt
const UMRISS = new THREE.ShaderMaterial({
  side: THREE.BackSide,
  vertexShader: 'void main(){ vec3 p = position + normal * 0.018; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }',
  fragmentShader: 'void main(){ gl_FragColor = vec4(0.07, 0.05, 0.11, 1.0); }',
});

// ✨ Schöneres Licht: weiche Toon-Stufen + leuchtender Rand (wie im Zeichentrick)
const STUFEN = (() => { const d = new Uint8Array([95, 150, 205, 255]); const t = new THREE.DataTexture(d, 4, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
function randLicht(shader) {
  shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `
    vec3 sichtR = normalize(vViewPosition);
    float randF = pow(1.0 - max(dot(normal, sichtR), 0.0), 3.0);
    // Schatten leicht bläulich-lila statt grau (wie im Zeichentrickfilm)
    float hell = dot(outgoingLight, vec3(0.299, 0.587, 0.114)) / max(dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114)), 0.001);
    outgoingLight = mix(outgoingLight * vec3(0.8, 0.84, 1.14), outgoingLight, smoothstep(0.5, 1.05, hell));
    #if NUM_DIR_LIGHTS > 0
      // kleiner glänzender Lichtpunkt
      vec3 hv = normalize(directionalLights[0].direction + sichtR);
      outgoingLight += vec3(smoothstep(0.95, 0.98, max(dot(normal, hv), 0.0)) * 0.14);
    #endif
    outgoingLight += diffuseColor.rgb * randF * 0.6 + vec3(randF * 0.07);
    #include <opaque_fragment>`);
}
const K = (r, a = 20, b = 14) => new THREE.SphereGeometry(r, a, b);
const C = (r1, r2, h, n = 14) => new THREE.CylinderGeometry(r1, r2, h, n);
const B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const KE = (r, h, n = 10) => new THREE.ConeGeometry(r, h, n);
const KA = (r, l) => new THREE.CapsuleGeometry(r, l, 4, 12);
const TO = (r, t, n = 18, bogen = Math.PI * 2) => new THREE.TorusGeometry(r, t, 8, n, bogen);
const HALB = (r) => new THREE.SphereGeometry(r, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2);
const KAPPE = (r, bis) => new THREE.SphereGeometry(r, 18, 12, 0, Math.PI * 2, 0, Math.PI * bis);
// 💪 Glied, das sich verjüngt (oben dicker als unten) – wie eine Kapsel mit zwei Radien
const GLIED = (oben, unten, l) => {
  const p = [];
  for (let i = 0; i <= 6; i++) { const a = -Math.PI / 2 + i / 6 * Math.PI / 2; p.push(new THREE.Vector2(Math.max(0.001, Math.cos(a) * unten), -l / 2 + Math.sin(a) * unten)); }
  for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI / 2; p.push(new THREE.Vector2(Math.max(0.001, Math.cos(a) * oben), l / 2 + Math.sin(a) * oben)); }
  return new THREE.LatheGeometry(p, 16);
};
// Oberkörper mit breiter Brust und schmaler Taille
const RUMPF = (() => {
  const p = [[0.001, -0.35], [0.1, -0.335], [0.16, -0.3], [0.185, -0.24], [0.18, -0.14], [0.176, -0.06], [0.19, 0.06], [0.208, 0.17], [0.21, 0.23], [0.19, 0.29], [0.13, 0.335], [0.001, 0.35]];
  return () => new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y)), 22);
})();

export function baueFigur(id, teamFarbe) {
  const mats = [], umrisse = [];
  const M = (farbe, extra = {}) => { const m = new THREE.MeshToonMaterial(Object.assign({ color: farbe, transparent: true, gradientMap: STUFEN }, extra)); m.onBeforeCompile = randLicht; m.customProgramCacheKey = () => 'heldRand2'; mats.push(m); return m; };
  const L = (farbe, i = 1) => M(farbe, { emissive: farbe, emissiveIntensity: i });
  function teil(el, geo, mat, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1], umriss = true) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(p[0], p[1], p[2]); m.rotation.set(r[0], r[1], r[2]); m.scale.set(s[0], s[1], s[2]);
    m.castShadow = true; el.add(m);
    if (umriss) { const u = new THREE.Mesh(geo, UMRISS); m.add(u); umrisse.push(u); }
    return m;
  }
  const team = M(teamFarbe), teamL = L(teamFarbe, 0.8), weiss = M(0xffffff), schwarz = M(0x1c1a22), dunkel = M(0x2b2b38);
  const gruppe = new THREE.Group(), koerper = new THREE.Group(); gruppe.add(koerper);
  const waffe = new THREE.Group(); waffe.position.set(0.16, 1.2, -0.42); koerper.add(waffe);
  const extra = {};

  function gesicht(kopf, o) {
    for (const x of [-0.085, 0.085]) {
      if (!o.keineAugen) {
        teil(kopf, K(0.062), weiss, [x, 0.02, -0.198], [0, 0, 0], [1, 1.25, 0.6], false);
        teil(kopf, K(0.04), M(o.augen || 0x3a6ea5), [x, 0.012, -0.228], [0, 0, 0], [1, 1.2, 0.5], false);
        teil(kopf, K(0.021), schwarz, [x, 0.012, -0.246], [0, 0, 0], [1, 1.2, 0.5], false);
        teil(kopf, K(0.011), weiss, [x + 0.013, 0.035, -0.254], [0, 0, 0], [1, 1, 1], false);
        teil(kopf, K(0.006), weiss, [x - 0.012, -0.004, -0.254], [0, 0, 0], [1, 1, 1], false);
      }
      if (!o.keineWangen) teil(kopf, K(0.04), M(0xff8a9a, { opacity: 0.55 }), [x * 1.65, -0.055, -0.19], [0, x > 0 ? -0.5 : 0.5, 0], [1, 0.6, 0.3], false);
      if (!o.keineBrauen) teil(kopf, B(0.085, 0.02, 0.02), M(o.brauen || 0x3a2a1a), [x, 0.105, -0.213], [0, 0, x > 0 ? -0.15 : 0.15], [1, 1, 1], false);
    }
    if (!o.keinMund) teil(kopf, TO(0.042, 0.011, 10, Math.PI), M(0x7a2a2a), [0, -0.085, -0.213], [0, 0, Math.PI], [1, 1, 1], false);
    if (!o.keineNase) teil(kopf, K(0.028), o.haut, [0, -0.02, -0.238], [0, 0, 0], [1, 1, 1], false);
    if (!o.keineOhren) for (const x of [-0.235, 0.235]) teil(kopf, K(0.05), o.haut, [x, 0, 0], [0, 0, 0], [0.5, 1, 0.8]);
  }
  // Grundkörper für alle "Menschen-Formen"
  function mensch(o) {
    const bein = x => {
      const p = new THREE.Group(); p.position.set(x, 0.82, 0); koerper.add(p);
      teil(p, GLIED(0.1, 0.082, 0.24), o.hose, [0, -0.19, 0]);
      teil(p, GLIED(0.083, 0.064, 0.22), o.hose2 || o.hose, [0, -0.49, 0]);
      teil(p, K(0.11), o.schuh, [0, -0.735, -0.06], [0, 0, 0], o.schuhForm || [0.85, 0.55, 1.45]);
      // Sohle (etwas dunkler als der Schuh) – macht die Füße kräftiger
      const sf = o.schuhForm || [0.85, 0.55, 1.45];
      teil(p, K(0.115, 16, 8), sohle, [0, -0.79, -0.06], [0, 0, 0], [sf[0] * 1.06, 0.2, sf[2] * 1.04], false);
      if (o.schuhStreifen) teil(p, B(0.19, 0.03, 0.14), o.schuhStreifen, [0, -0.7, -0.03], [0, 0, 0], [1, 1, 1], false);
      return p;
    };
    const sohle = M(new THREE.Color(o.schuh.color).multiplyScalar(0.55).getHex());
    const beinL = bein(-0.12), beinR = bein(0.12);
    teil(koerper, K(0.2), o.hose, [0, 0.86, 0], [0, 0, 0], [1.05, 0.62, 0.82]);
    const rumpf = teil(koerper, RUMPF(), o.oberteil, [0, 1.16, 0], [0, 0, 0], [1.1, 1, 0.8]);
    teil(koerper, C(0.07, 0.08, 0.12), o.haut, [0, 1.45, 0], [0, 0, 0], [1, 1, 1], false);
    const arm = x => {
      const p = new THREE.Group(); p.position.set(x, 1.38, 0); koerper.add(p);
      teil(p, K(0.09), o.schulter || o.oberteil, [0, 0, 0]);
      teil(p, GLIED(0.072, 0.06, 0.2), o.aermel || o.oberteil, [0, -0.15, 0]);
      teil(p, GLIED(0.062, 0.052, 0.18), o.unterarm || o.haut, [0, -0.38, 0]);
      teil(p, K(0.078), o.hand || o.haut, [0, -0.545, 0], [0, 0, 0], [0.95, 1.1, 0.9]);
      teil(p, K(0.034), o.hand || o.haut, [-Math.sign(x) * 0.045, -0.52, -0.045], [0, 0, 0], [1, 1.3, 1]);   // Daumen
      return p;
    };
    const armL = arm(-0.29), armR = arm(0.29);
    const kopf = new THREE.Group(); kopf.position.set(0, 1.67, 0); koerper.add(kopf);
    if (!o.keinKopf) { teil(kopf, K(0.24, 22, 16), o.haut, [0, 0, 0], [0, 0, 0], [1, 1.05, 1]); gesicht(kopf, o); }
    return { beinL, beinR, armL, armR, kopf, rumpf };
  }

  let t;
  if (id === 'bea') {
    // ⚡ Bea Blitz: orange Stachelhaare, Fliegerbrille, gelbe Jacke mit Blitz
    const haut = M(0xf5c7a0), gelb = M(0xffd23f), haar = M(0xff7a1a);
    t = mensch({ haut, hose: team, hose2: dunkel, schuh: weiss, schuhStreifen: team, oberteil: gelb, schulter: gelb, aermel: gelb, unterarm: haut, hand: dunkel, augen: 0x2f8f5a });
    teil(koerper, B(0.03, 0.42, 0.03), dunkel, [0, 1.16, -0.163], [0, 0, 0], [1, 1, 1], false);
    teil(koerper, TO(0.13, 0.045, 16), dunkel, [0, 1.41, 0], [Math.PI / 2, 0, 0]);
    for (const a of [t.armL, t.armR]) teil(a, C(0.072, 0.072, 0.05), dunkel, [0, -0.25, 0], [0, 0, 0], [1, 1, 1], false);
    const s = new THREE.Shape(); s.moveTo(0.02, 0.17); s.lineTo(-0.07, -0.01); s.lineTo(0, -0.01); s.lineTo(-0.04, -0.17); s.lineTo(0.08, 0.04); s.lineTo(0.01, 0.04); s.lineTo(0.06, 0.17); s.closePath();
    teil(koerper, new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false }), L(0xffe066, 0.6), [0, 1.2, 0.17], [0, Math.PI, 0], [1, 1, 1], false);
    teil(koerper, B(0.36, 0.06, 0.3), team, [0, 0.96, 0], [0, 0, 0], [1, 1, 1], false); // Gürtel
    teil(t.kopf, KAPPE(0.255, 0.42), haar, [0, 0.02, 0.02], [-0.35, 0, 0]);
    for (let i = 0; i < 8; i++) {
      const a = (i / 7 - 0.5) * 2.6;
      teil(t.kopf, KE(0.07, 0.26, 6), haar, [Math.sin(a) * 0.17, 0.18 + Math.cos(a) * 0.04, 0.1 + Math.cos(a) * 0.08], [0.9, 0, -a * 0.6]);
    }
    for (const x of [-0.09, 0.09]) {
      teil(t.kopf, C(0.058, 0.058, 0.04, 14), M(0x555566), [x, 0.17, -0.18], [Math.PI / 2 - 0.6, 0, 0]);
      teil(t.kopf, C(0.046, 0.046, 0.045, 14), L(0x8fe3ff, 0.5), [x, 0.172, -0.182], [Math.PI / 2 - 0.6, 0, 0], [1, 1, 1], false);
    }
    teil(t.kopf, TO(0.25, 0.016, 24), dunkel, [0, 0.12, 0.02], [Math.PI / 2 + 0.3, 0, 0], [1, 1, 1], false);
    teil(waffe, B(0.1, 0.13, 0.48), dunkel, [0, 0, 0]);
    teil(waffe, C(0.035, 0.035, 0.24), M(0x888899), [0, 0.02, -0.34], [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 3; i++) teil(waffe, TO(0.055, 0.016, 12), L(0xffe066), [0, 0.02, -0.18 - i * 0.07], [0, 0, 0], [1, 1, 1], false);
    teil(waffe, B(0.07, 0.09, 0.14), team, [0, 0.09, 0.06]);
    teil(waffe, B(0.05, 0.14, 0.07), dunkel, [0, -0.12, 0.08], [0.3, 0, 0]);
  } else if (id === 'bruno') {
    // 🛡️ Bruno Bollwerk: riesige Rüstung, Helm mit Leuchtvisier, Kanone
    const metall = M(0x8fa3b8), metallD = M(0x5f6f82), gold = M(0xe0b040);
    t = mensch({ haut: M(0xd9a27a), hose: metallD, hose2: metallD, schuh: metall, schuhForm: [1.1, 0.7, 1.6], oberteil: metall, schulter: metall, aermel: metallD, unterarm: metall, hand: metallD, keinKopf: true });
    teil(koerper, K(0.3), metall, [0, 1.2, -0.02], [0, 0, 0], [1.35, 1.05, 0.95]);
    teil(koerper, B(0.4, 0.3, 0.1), team, [0, 1.24, -0.26], [0.1, 0, 0]);
    teil(koerper, C(0.07, 0.07, 0.11, 6), L(0xffffff, 0.5), [0, 1.24, -0.32], [Math.PI / 2, 0, 0], [1, 1, 1], false);
    teil(koerper, C(0.3, 0.3, 0.1), dunkel, [0, 0.96, 0]);
    teil(koerper, B(0.12, 0.1, 0.06), gold, [0, 0.96, -0.29], [0, 0, 0], [1, 1, 1], false);
    for (const a of [t.armL, t.armR]) {
      teil(a, HALB(0.19), metall, [0, 0.03, 0], [0, 0, 0], [1, 0.9, 1]);
      teil(a, TO(0.17, 0.03, 18), team, [0, 0.03, 0], [Math.PI / 2, 0, 0], [1, 1, 1], false);
      teil(a, K(0.11), metall, [0, -0.52, 0]);
    }
    teil(t.kopf, K(0.27, 20, 16), metall, [0, 0.02, 0], [0, 0, 0], [1, 1.05, 1.05]);
    teil(t.kopf, B(0.36, 0.08, 0.1), teamL, [0, 0.03, -0.24], [0, 0, 0], [1, 1, 1], false);
    teil(t.kopf, B(0.05, 0.16, 0.42), team, [0, 0.27, 0.02]);
    teil(t.kopf, C(0.1, 0.12, 0.12), metallD, [0, -0.2, 0], [0, 0, 0], [1, 1, 1], false);
    for (const x of [-0.27, 0.27]) teil(t.kopf, C(0.06, 0.06, 0.05), metallD, [x, 0, 0], [0, 0, Math.PI / 2]);
    waffe.position.set(0.36, 1.12, -0.38);
    teil(waffe, C(0.13, 0.15, 0.62), dunkel, [0, 0, -0.05], [Math.PI / 2, 0, 0]);
    teil(waffe, C(0.2, 0.2, 0.22, 10), metallD, [0, 0.02, 0.16], [Math.PI / 2, 0, 0]);
    teil(waffe, TO(0.14, 0.035, 16), team, [0, 0, -0.36], [0, 0, 0], [1, 1, 1], false);
    for (let i = 0; i < 4; i++) teil(waffe, C(0.03, 0.03, 0.08), L(0xffa040, 0.6), [Math.cos(i * 1.57) * 0.07, Math.sin(i * 1.57) * 0.07, -0.37], [Math.PI / 2, 0, 0], [1, 1, 1], false);
  } else if (id === 'kiki') {
    // 🌿 Kiki Kraut: Blätterhaare, Blumenkranz, Blütenkleid, Zauberstab
    const haut = M(0xffd9b8), gruen = M(0x7ed957), gruenD = M(0x3f9a3a), rosa = M(0xff77b7), braun = M(0x8a5a32);
    t = mensch({ haut, hose: braun, hose2: braun, schuh: braun, oberteil: gruen, aermel: gruen, augen: 0x4a8a2a, brauen: 0x3f7a2a });
    teil(koerper, KE(0.36, 0.55, 14), gruen, [0, 0.9, 0], [0, 0, 0], [1, 1, 0.85]);
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; teil(koerper, K(0.12), i % 2 ? rosa : gruenD, [Math.sin(a) * 0.3, 0.66, Math.cos(a) * 0.26], [0, a, 0.3], [1, 0.4, 1.4]); }
    teil(koerper, TO(0.12, 0.05, 14), team, [0, 1.42, 0], [Math.PI / 2, 0, 0]);
    teil(koerper, B(0.08, 0.3, 0.04), team, [0.08, 1.25, -0.16], [0, 0, -0.2], [1, 1, 1], false);
    teil(t.kopf, KAPPE(0.258, 0.45), gruenD, [0, 0.02, 0.02], [-0.3, 0, 0]);
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; teil(t.kopf, K(0.1), i % 2 ? gruen : gruenD, [Math.sin(a) * 0.22, 0.1 + Math.cos(a * 2) * 0.03, Math.cos(a) * 0.2 + 0.04], [0.3, a, 0], [0.6, 0.35, 1.5]); }
    for (let i = 0; i < 5; i++) {
      const a = (i / 4 - 0.5) * 2.4, x = Math.sin(a) * 0.2, z = -Math.cos(a) * 0.12 + 0.02;
      teil(t.kopf, K(0.045), i % 2 ? M(0xffffff) : rosa, [x, 0.22, z], [0, 0, 0], [1, 0.6, 1], false);
      teil(t.kopf, K(0.02), M(0xffe066), [x, 0.245, z], [0, 0, 0], [1, 1, 1], false);
    }
    teil(koerper, K(0.15), gruenD, [0, 1.25, 0.2], [0.4, 0, 0], [1.2, 0.3, 1.6]);
    teil(waffe, C(0.025, 0.035, 0.6, 8), braun, [0, 0, -0.05], [Math.PI / 2, 0, 0]);
    teil(waffe, K(0.08), L(0x9cff70, 0.8), [0, 0, -0.37], [0, 0, 0], [1, 1, 1], false);
    for (let i = 0; i < 5; i++) teil(waffe, K(0.055), rosa, [Math.cos(i * 1.26) * 0.08, Math.sin(i * 1.26) * 0.08, -0.34], [0, 0, i * 1.26], [1, 0.4, 1], false);
    teil(waffe, K(0.06), gruen, [0.05, 0.03, -0.18], [0, 0, 0.6], [1.6, 0.3, 0.8], false);
  } else if (id === 'nox') {
    // 🦉 Nox Nachtfalke: Eulenkapuze, große Leuchtbrille, Federumhang
    const haut = M(0xe6bfa0), lila = M(0x6b4ab0), lilaD = M(0x3f2a78), gold = M(0xe0b040);
    t = mensch({ haut, hose: lilaD, hose2: dunkel, schuh: dunkel, oberteil: lila, aermel: lilaD, hand: dunkel, augen: 0x7a4aff, keinMund: true });
    teil(t.kopf, K(0.285, 20, 14), lila, [0, 0.05, 0.06], [0, 0, 0], [1.05, 1.05, 1]);
    for (const x of [-0.15, 0.15]) teil(t.kopf, KE(0.08, 0.26, 5), lila, [x, 0.34, 0.02], [0, 0, x > 0 ? -0.35 : 0.35]);
    for (const x of [-0.09, 0.09]) {
      teil(t.kopf, TO(0.072, 0.018, 18), gold, [x, 0.03, -0.24], [0, 0, 0], [1, 1, 1], false);
      teil(t.kopf, K(0.07), L(0xffd23f, 0.6), [x, 0.03, -0.235], [0, 0, 0], [1, 1, 0.35], false);
    }
    teil(t.kopf, B(0.3, 0.12, 0.08), dunkel, [0, -0.1, -0.2], [0, 0, 0], [1, 1, 1], false);
    teil(t.kopf, KE(0.03, 0.08, 4), gold, [0, -0.04, -0.27], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
    teil(koerper, TO(0.14, 0.05, 14), team, [0, 1.4, 0], [Math.PI / 2, 0, 0]);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) teil(koerper, K(0.13), r % 2 ? lilaD : lila, [(i - 1.5) * 0.13, 1.25 - r * 0.2, 0.2 + r * 0.02], [0.2, 0, 0], [0.6, 1.6, 0.25]);
    teil(koerper, C(0.24, 0.24, 0.07), M(0x5a3d22), [0, 0.96, 0]);
    for (const x of [-0.18, 0.18]) teil(koerper, B(0.1, 0.1, 0.08), M(0x5a3d22), [x, 0.93, -0.18]);
    teil(waffe, B(0.07, 0.1, 1.05), dunkel, [0, 0, -0.15]);
    teil(waffe, B(0.08, 0.16, 0.25), M(0x5a3d22), [0, -0.04, 0.32]);
    teil(waffe, C(0.045, 0.045, 0.32, 12), team, [0, 0.1, -0.08], [Math.PI / 2, 0, 0]);
    teil(waffe, C(0.03, 0.03, 0.02, 12), L(0x9fe8ff, 0.8), [0, 0.1, -0.25], [Math.PI / 2, 0, 0], [1, 1, 1], false);
  } else if (id === 'rolli') {
    // 🤖 Robo Rolli: runder Roboter mit Bildschirm-Gesicht und Laserarm
    const silber = M(0xdfe6ee), grau = M(0x7a8594), cyan = L(0x46e6ff, 1);
    const bein = x => { const p = new THREE.Group(); p.position.set(x, 0.75, 0); koerper.add(p);
      teil(p, C(0.07, 0.07, 0.45), grau, [0, -0.22, 0]); teil(p, K(0.08), silber, [0, -0.45, 0]); teil(p, B(0.22, 0.12, 0.34), silber, [0, -0.68, -0.04]); return p; };
    const beinL = bein(-0.2), beinR = bein(0.2);
    const bauch = teil(koerper, K(0.42, 24, 18), silber, [0, 1.05, 0]);
    teil(koerper, TO(0.42, 0.05, 28), team, [0, 1.05, 0], [Math.PI / 2, 0, 0]);
    teil(koerper, C(0.12, 0.12, 0.05, 16), cyan, [0, 1.12, -0.41], [Math.PI / 2, 0, 0], [1, 1, 1], false);
    for (let i = 0; i < 3; i++) teil(koerper, B(0.05, 0.03, 0.02), L(0x7aff7a, 0.8), [-0.12 + i * 0.12, 0.92, -0.4], [0, 0, 0], [1, 1, 1], false);
    const arm = x => { const p = new THREE.Group(); p.position.set(x, 1.28, 0); koerper.add(p);
      teil(p, K(0.11), team, [0, 0, 0]); teil(p, C(0.06, 0.06, 0.3), grau, [0, -0.18, 0]); teil(p, K(0.07), silber, [0, -0.34, 0]);
      teil(p, C(0.055, 0.055, 0.25), grau, [0, -0.48, 0]); teil(p, B(0.05, 0.12, 0.04), silber, [-0.04, -0.64, 0]); teil(p, B(0.05, 0.12, 0.04), silber, [0.04, -0.64, 0]); return p; };
    const armL = arm(-0.48), armR = arm(0.48);
    const kopf = new THREE.Group(); kopf.position.set(0, 1.67, 0); koerper.add(kopf);
    teil(kopf, K(0.27, 22, 16), silber, [0, -0.02, 0], [0, 0, 0], [1.1, 0.85, 1]);
    teil(kopf, K(0.21), M(0x1a2030), [0, -0.02, -0.12], [0, 0, 0], [1.15, 0.75, 0.6], false);
    const augeM = teil(kopf, K(0.07), cyan, [-0.07, 0, -0.245], [0, 0, 0], [1, 1.3, 0.3], false);
    teil(kopf, K(0.07), cyan, [0.07, 0, -0.245], [0, 0, 0], [1, 1.3, 0.3], false);
    teil(kopf, TO(0.04, 0.008, 10, Math.PI), cyan, [0, -0.09, -0.24], [0, 0, Math.PI], [1, 1, 1], false);
    teil(kopf, C(0.015, 0.015, 0.2), grau, [0, 0.3, 0]);
    teil(kopf, K(0.05), L(0xff4040, 1), [0, 0.42, 0], [0, 0, 0], [1, 1, 1], false);
    for (const x of [-0.3, 0.3]) teil(kopf, C(0.07, 0.07, 0.06), team, [x, -0.02, 0], [0, 0, Math.PI / 2]);
    waffe.position.set(0.48, 1.0, -0.38);
    teil(waffe, C(0.08, 0.1, 0.45), grau, [0, 0, 0], [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 2; i++) teil(waffe, TO(0.09, 0.02, 14), cyan, [0, 0, -0.12 - i * 0.12], [0, 0, 0], [1, 1, 1], false);
    teil(waffe, K(0.06), cyan, [0, 0, -0.25], [0, 0, 0], [1, 1, 1], false);
    // Rollmodus: eine große Kugel
    const kugel = teil(gruppe, K(0.75, 24, 16), silber, [0, 0.75, 0]);
    teil(kugel, TO(0.75, 0.06, 28), team, [0, 0, 0], [0, 0, 0]);
    teil(kugel, TO(0.75, 0.06, 28), team, [0, 0, 0], [Math.PI / 2, 0, 0]);
    kugel.visible = false;
    extra.kugel = kugel; extra.augeM = augeM;
    t = { beinL, beinR, armL, armR, kopf, rumpf: bauch };
  } else if (id === 'fritzi') {
    // 🐸 Fritzi Frosch: großer Froschkopf mit Glupschaugen, Blasenrucksack
    const gruen = M(0x6cc24a), gruenD = M(0x3f8f2f), gelb = M(0xf6e7a0);
    t = mensch({ haut: gruen, hose: team, hose2: gruen, schuh: gruen, schuhForm: [1.4, 0.4, 1.6], oberteil: gruen, aermel: gruen, unterarm: gruen, hand: gruen, keinKopf: true });
    teil(koerper, K(0.2), gelb, [0, 1.12, -0.11], [0, 0, 0], [1, 1.3, 0.5], false);
    teil(koerper, B(0.46, 0.3, 0.3), team, [0, 1.25, 0.04], [0, 0, 0], [1, 1, 1]);
    teil(t.kopf, K(0.27, 22, 16), gruen, [0, -0.04, 0], [0, 0, 0], [1.3, 0.85, 1.05]);
    for (const x of [-0.13, 0.13]) {
      teil(t.kopf, K(0.1), gruen, [x, 0.15, -0.08]);
      teil(t.kopf, K(0.075), weiss, [x, 0.17, -0.14], [0, 0, 0], [1, 1, 0.8], false);
      teil(t.kopf, K(0.04), schwarz, [x, 0.17, -0.2], [0, 0, 0], [1, 1.3, 0.5], false);
      teil(t.kopf, K(0.015), weiss, [x + 0.015, 0.19, -0.215], [0, 0, 0], [1, 1, 1], false);
      teil(t.kopf, K(0.04), M(0xff9fb0), [x * 1.6, -0.06, -0.2], [0, 0, 0], [1, 0.6, 0.4], false);
    }
    teil(t.kopf, TO(0.17, 0.016, 20, Math.PI), M(0x7a2a2a), [0, -0.04, -0.2], [0.25, 0, Math.PI], [1, 0.7, 1], false);
    for (let i = 0; i < 5; i++) teil(t.kopf, K(0.03), gruenD, [rnd(-0.2, 0.2), rnd(0, 0.12), rnd(0.05, 0.2)], [0, 0, 0], [1, 1, 0.5], false);
    const glas = M(0xbfefff, { opacity: 0.55 });
    teil(koerper, K(0.2), glas, [0, 1.2, 0.28]);
    teil(koerper, K(0.08), L(0x7fe6ff, 0.5), [0.05, 1.18, 0.3], [0, 0, 0], [1, 1, 1], false);
    teil(koerper, TO(0.12, 0.025, 12, Math.PI), team, [0.18, 1.25, 0.1], [0, Math.PI / 2, 0], [1, 1, 1], false);
    teil(waffe, C(0.05, 0.12, 0.42, 12), M(0x3fa0d0), [0, 0, -0.08], [Math.PI / 2, 0, 0]);
    teil(waffe, K(0.08), glas, [0, 0.1, 0.05]);
    teil(waffe, TO(0.12, 0.025, 14), team, [0, 0, -0.29], [0, 0, 0], [1, 1, 1], false);
  } else if (id === 'rocky') {
    // 🎸 Rocky Riff: Irokese, Sonnenbrille, Lederjacke, Gitarre, Lautsprecher-Rucksack
    const haut = M(0xc98a5f), leder = M(0x24222b), jeans = M(0x3f5f9a), lila = M(0xb84aff);
    t = mensch({ haut, hose: jeans, hose2: jeans, schuh: dunkel, oberteil: leder, aermel: leder, unterarm: haut, hand: haut, augen: 0x5a3a1a, keineAugen: true });
    for (const s of [-1, 1]) teil(koerper, B(0.05, 0.42, 0.33), team, [s * 0.18, 1.16, 0], [0, 0, 0], [1, 1, 1], false);
    teil(koerper, B(0.14, 0.3, 0.04), M(0xffffff), [0, 1.2, -0.16], [0, 0, 0], [1, 1, 1], false);
    for (let i = 0; i < 6; i++) teil(t.kopf, KE(0.055, 0.22, 6), lila, [0, 0.22 + Math.sin(i / 5 * Math.PI) * 0.05, -0.15 + i * 0.07], [-0.5 + i * 0.22, 0, 0]);
    teil(t.kopf, B(0.32, 0.075, 0.04), schwarz, [0, 0.03, -0.235], [0, 0, 0], [1, 1, 1], false);
    for (const x of [-0.08, 0.08]) teil(t.kopf, B(0.11, 0.08, 0.02), L(team.color.getHex(), 0.3), [x, 0.03, -0.258], [0, 0, 0], [1, 1, 1], false);
    teil(t.kopf, TO(0.02, 0.006, 8), M(0xe0b040), [0.24, -0.06, 0], [0, Math.PI / 2, 0], [1, 1, 1], false);
    const box = teil(koerper, B(0.4, 0.45, 0.2), dunkel, [0, 1.15, 0.26]);
    const boxen = [];
    for (const y of [1.27, 1.03]) { teil(koerper, C(0.09, 0.09, 0.03, 16), schwarz, [0, y, 0.37], [Math.PI / 2, 0, 0], [1, 1, 1], false); const k2 = teil(koerper, C(0.05, 0.05, 0.035, 12), L(teamFarbe, 0.6), [0, y, 0.375], [Math.PI / 2, 0, 0], [1, 1, 1], false); boxen.push(k2); }
    extra.boxen = boxen; extra.box = box;
    // Gitarre als Waffe
    waffe.position.set(0.05, 1.1, -0.35);
    teil(waffe, K(0.17), M(0xd8343a), [0, 0, 0.05], [0, 0, 0], [1.2, 1, 0.3]);
    teil(waffe, K(0.12), M(0xd8343a), [0, 0.18, 0.05], [0, 0, 0], [1, 1, 0.3]);
    teil(waffe, K(0.08), weiss, [0.05, -0.02, 0.0], [0, 0, 0], [1, 1, 0.1], false);
    teil(waffe, B(0.05, 0.03, 0.55), M(0x6b4a2b), [0, 0, -0.32]);
    teil(waffe, B(0.08, 0.03, 0.12), schwarz, [0, 0, -0.62]);
    // Aura-Ring für die Lieder
    const ring = new THREE.Mesh(new THREE.RingGeometry(9.6, 10, 64), new THREE.MeshBasicMaterial({ color: 0x7ed957, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.06; gruppe.add(ring); extra.ring = ring;
  } else if (id === 'kai') {
    // 🥷 Kai Klinge: Ninja mit Leucht-Visier, Stirnband, Schwert auf dem Rücken
    const stoff = M(0x2b2b3a), stoffH = M(0x40405a), stahl = M(0xd9e2ec);
    t = mensch({ haut: stoff, hose: stoff, hose2: stoffH, schuh: stoffH, oberteil: stoffH, aermel: stoff, unterarm: stoff, hand: stoff, keinKopf: true });
    teil(t.kopf, K(0.24, 22, 16), stoff, [0, 0, 0], [0, 0, 0], [1, 1.05, 1]);
    teil(t.kopf, B(0.3, 0.06, 0.08), teamL, [0, 0.03, -0.2], [0, 0, 0], [1, 1, 1], false);
    teil(t.kopf, TO(0.245, 0.025, 24), team, [0, 0.12, 0], [Math.PI / 2, 0, 0]);
    for (const x of [-0.05, 0.05]) teil(t.kopf, B(0.05, 0.35, 0.01), team, [x, 0.0, 0.3], [0.6, 0, x * 3], [1, 1, 1], false);
    teil(koerper, TO(0.13, 0.05, 14), team, [0, 1.41, 0], [Math.PI / 2, 0, 0]);
    teil(koerper, B(0.06, 0.5, 0.04), team, [0, 1.15, -0.15], [0, 0, 0.6], [1, 1, 1], false);
    for (const a of [t.armL, t.armR]) for (let i = 0; i < 3; i++) teil(a, C(0.064, 0.064, 0.025), weiss, [0, -0.3 - i * 0.05, 0], [0, 0, 0], [1, 1, 1], false);
    const scheide = new THREE.Group(); scheide.position.set(0, 1.2, 0.2); scheide.rotation.z = 0.7; koerper.add(scheide);
    teil(scheide, B(0.06, 0.8, 0.04), stoffH, [0, 0, 0]);
    teil(scheide, C(0.025, 0.025, 0.25), team, [0, 0.52, 0]);
    teil(scheide, B(0.14, 0.02, 0.06), M(0xe0b040), [0, 0.4, 0]);
    // Wurfsterne
    for (const a of [0, Math.PI / 4]) teil(waffe, B(0.18, 0.02, 0.05), stahl, [0, 0, -0.1], [0, a, 0], [1, 1, 1]);
    // Schwert für die Ulti
    const schwert = new THREE.Group(); waffe.add(schwert);
    teil(schwert, B(0.04, 0.02, 0.9), stahl, [0, 0, -0.5]);
    teil(schwert, B(0.14, 0.03, 0.04), M(0xe0b040), [0, 0, -0.04]);
    teil(schwert, C(0.025, 0.025, 0.2), team, [0, 0, 0.08], [Math.PI / 2, 0, 0]);
    teil(schwert, B(0.02, 0.025, 0.9), L(teamFarbe, 1.2), [0, 0.015, -0.5], [0, 0, 0], [1, 1, 1], false);
    schwert.visible = false; extra.schwert = schwert; extra.scheide = scheide;
  } else if (id === 'greta') {
    // 🪨 Greta Granit: Steinriesin mit Lavaadern, Moos und Kristallen
    const stein = M(0x8a8478, { flatShading: true }), steinD = M(0x5f5a52, { flatShading: true }), lava = L(0xff7a1a, 1.2), moos = M(0x5f9a3a), kristall = L(0x9fe8ff, 0.7);
    const bein = x => { const p = new THREE.Group(); p.position.set(x, 0.8, 0); koerper.add(p);
      teil(p, new THREE.DodecahedronGeometry(0.17), steinD, [0, -0.2, 0], [0, 0, 0], [1, 1.4, 1]);
      teil(p, new THREE.DodecahedronGeometry(0.15), stein, [0, -0.5, 0], [0.3, 0, 0], [1, 1.3, 1]);
      teil(p, B(0.26, 0.16, 0.36), steinD, [0, -0.72, -0.05]); return p; };
    const beinL = bein(-0.17), beinR = bein(0.17);
    const rumpf = teil(koerper, new THREE.DodecahedronGeometry(0.4), stein, [0, 1.15, 0], [0.2, 0.3, 0], [1.15, 1, 0.85]);
    teil(koerper, TO(0.2, 0.025, 6), lava, [0, 1.2, -0.3], [0, 0, 0.4], [1, 1.3, 1], false);
    teil(koerper, B(0.03, 0.35, 0.03), lava, [-0.12, 1.08, -0.33], [0, 0, 0.5], [1, 1, 1], false);
    teil(koerper, HALB(0.3), moos, [0, 1.42, 0.05], [0, 0, 0], [1.2, 0.4, 1]);
    teil(koerper, TO(0.3, 0.05, 16), team, [0, 0.9, 0], [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 3; i++) teil(koerper, KE(0.07, 0.3, 5), kristall, [-0.15 + i * 0.15, 1.5 + (i % 2) * 0.08, 0.25], [-0.4, 0, (i - 1) * 0.4], [1, 1, 1], false);
    const arm = x => { const p = new THREE.Group(); p.position.set(x, 1.38, 0); koerper.add(p);
      teil(p, new THREE.DodecahedronGeometry(0.2), stein, [0, 0, 0]); teil(p, HALB(0.12), moos, [0, 0.12, 0], [0, 0, 0], [1, 0.5, 1]);
      teil(p, new THREE.DodecahedronGeometry(0.13), steinD, [0, -0.22, 0], [0, 0, 0], [1, 1.4, 1]);
      teil(p, new THREE.DodecahedronGeometry(0.12), stein, [0, -0.45, 0], [0, 0, 0], [1, 1.3, 1]);
      teil(p, new THREE.DodecahedronGeometry(0.15), steinD, [0, -0.62, 0]); teil(p, TO(0.13, 0.03, 10), lava, [0, -0.35, 0], [Math.PI / 2, 0, 0], [1, 1, 1], false); return p; };
    const armL = arm(-0.42), armR = arm(0.42);
    const kopf = new THREE.Group(); kopf.position.set(0, 1.67, 0); koerper.add(kopf);
    teil(kopf, new THREE.DodecahedronGeometry(0.24), stein, [0, 0, 0], [0.2, 0.4, 0], [1.05, 1, 1]);
    for (const x of [-0.08, 0.08]) teil(kopf, K(0.05), lava, [x, 0.03, -0.21], [0, 0, 0], [1.3, 0.8, 0.5], false);
    teil(kopf, B(0.2, 0.04, 0.05), steinD, [0, 0.1, -0.21], [0, 0, 0], [1, 1, 1], false);
    teil(kopf, TO(0.05, 0.012, 10, Math.PI), lava, [0, -0.09, -0.21], [0, 0, Math.PI], [1, 1, 1], false);
    teil(kopf, HALB(0.16), moos, [0, 0.17, 0.02], [0, 0, 0], [1.3, 0.5, 1.2]);
    for (let i = 0; i < 4; i++) teil(kopf, K(0.03), M(i % 2 ? 0xffd23f : 0xff77b7), [Math.cos(i * 1.6) * 0.12, 0.24, Math.sin(i * 1.6) * 0.1], [0, 0, 0], [1, 0.6, 1], false);
    waffe.position.set(0.42, 0.85, -0.25);
    teil(waffe, new THREE.DodecahedronGeometry(0.2), steinD, [0, 0, -0.1]);
    teil(waffe, K(0.08), lava, [0, 0.05, -0.25], [0, 0, 0], [1, 1, 1], false);
    t = { beinL, beinR, armL, armR, kopf, rumpf };
  } else if (id === 'zara') {
    // 🔮 Zara Zauber: Spitzhut mit Sternen, langer Umhang, Zauberstab mit Kristall
    const haut = M(0xf2c9a8), blau = M(0x3f4ab0), blauD = M(0x26286a), gold = M(0xe0b040), haar = M(0xe8e8ff), kristall = L(0xff6ad5, 1);
    t = mensch({ haut, hose: blauD, hose2: blauD, schuh: M(0x5a3d22), oberteil: blau, aermel: blau, unterarm: blau, hand: haut, augen: 0xb04ad0, brauen: 0xc8c8e8 });
    teil(koerper, KE(0.4, 0.7, 16), blau, [0, 0.82, 0], [0, 0, 0], [1, 1, 0.9]);
    teil(koerper, TO(0.38, 0.03, 20), gold, [0, 0.5, 0], [Math.PI / 2, 0, 0], [1, 0.9, 1], false);
    teil(koerper, C(0.25, 0.25, 0.06), team, [0, 0.98, 0]);
    teil(koerper, K(0.05), kristall, [0, 0.98, -0.26], [0, 0, 0], [1, 1, 1], false);
    const umhang = teil(koerper, B(0.55, 1.0, 0.04), team, [0, 1.0, 0.22], [0.12, 0, 0]);
    for (let i = 0; i < 5; i++) teil(umhang, K(0.025), L(0xffe066, 0.8), [rnd(-0.22, 0.22), rnd(-0.4, 0.4), 0.025], [0, 0, 0], [1, 1, 0.3], false);
    teil(koerper, TO(0.14, 0.04, 14), gold, [0, 1.42, 0], [Math.PI / 2, 0, 0], [1, 1, 1], false);
    teil(t.kopf, KAPPE(0.258, 0.5), haar, [0, 0.02, 0.03], [-0.3, 0, 0]);
    for (const x of [-0.2, 0.2]) teil(t.kopf, KA(0.07, 0.3), haar, [x, -0.18, 0.08]);
    teil(t.kopf, C(0.4, 0.4, 0.03, 24), blauD, [0, 0.2, 0], [-0.1, 0, 0]);
    const hut = teil(t.kopf, KE(0.24, 0.6, 16), blauD, [0, 0.5, 0.03], [-0.15, 0, 0]);
    teil(hut, KE(0.09, 0.2, 10), blauD, [0, 0.33, 0.06], [0.7, 0, 0]);
    teil(t.kopf, TO(0.235, 0.025, 20), team, [0, 0.23, 0.01], [Math.PI / 2 - 0.1, 0, 0], [1, 1, 1], false);
    for (let i = 0; i < 3; i++) teil(hut, K(0.03), L(0xffe066, 1), [Math.sin(i * 2) * 0.12, -0.15 + i * 0.12, -0.13 + i * 0.03], [0, 0, 0], [1, 1, 0.4], false);
    teil(waffe, C(0.022, 0.03, 0.65, 8), M(0x5a3d22), [0, 0, -0.08], [Math.PI / 2, 0, 0]);
    teil(waffe, TO(0.07, 0.018, 12), gold, [0, 0, -0.42], [0, 0, 0], [1, 1, 1], false);
    teil(waffe, new THREE.OctahedronGeometry(0.075), kristall, [0, 0, -0.45], [0, 0, 0], [1, 1.4, 1], false);
  } else if (id === 'pia') {
    // 🐧 Pia Pinguin: kleiner Pinguin mit Mütze, Schal und Fischtasche
    const schw = M(0x22243a), bauchW = M(0xf8f8ff), orange = M(0xffa030), muetze = M(0xe8473f);
    const bein = x => { const p = new THREE.Group(); p.position.set(x, 0.5, 0); koerper.add(p);
      teil(p, KA(0.08, 0.2), schw, [0, -0.2, 0]); teil(p, K(0.12), orange, [0, -0.44, -0.08], [0, 0, 0], [1.1, 0.35, 1.6]); return p; };
    const beinL = bein(-0.14), beinR = bein(0.14);
    const rumpf = teil(koerper, K(0.42, 22, 16), schw, [0, 0.95, 0], [0, 0, 0], [1, 1.35, 0.95]);
    teil(koerper, K(0.36, 20, 14), bauchW, [0, 0.9, -0.1], [0, 0, 0], [0.95, 1.3, 0.85], false);
    teil(koerper, TO(0.2, 0.08, 16), team, [0, 1.42, 0], [Math.PI / 2, 0, 0]);
    teil(koerper, B(0.12, 0.4, 0.06), team, [0.15, 1.2, -0.22], [0.2, 0, 0.1], [1, 1, 1], false);
    for (let i = 0; i < 3; i++) teil(koerper, B(0.13, 0.03, 0.065), M(0xffffff), [0.15, 1.32 - i * 0.12, -0.23], [0.2, 0, 0.1], [1, 1, 1], false);
    // Fischtasche
    teil(koerper, B(0.32, 0.3, 0.16), M(0x8a5a32), [0, 1.0, 0.42]);
    teil(koerper, K(0.08), M(0x7fb4d9), [0.06, 1.2, 0.42], [0, 0, 0.5], [1.8, 0.7, 0.5], false);
    const arm = x => { const p = new THREE.Group(); p.position.set(x, 1.25, 0); koerper.add(p);
      teil(p, K(0.13), schw, [0, -0.25, 0], [0, 0, 0], [0.35, 1.6, 0.8]); return p; };
    const armL = arm(-0.4), armR = arm(0.4);
    const kopf = new THREE.Group(); kopf.position.set(0, 1.67, 0); koerper.add(kopf);
    teil(kopf, K(0.27, 22, 16), schw, [0, -0.04, 0]);
    teil(kopf, K(0.2), bauchW, [0, -0.06, -0.1], [0, 0, 0], [1.15, 0.9, 0.85], false);
    for (const x of [-0.08, 0.08]) {
      teil(kopf, K(0.055), weiss, [x, 0.0, -0.245], [0, 0, 0], [1, 1.25, 0.6], false);
      teil(kopf, K(0.035), schwarz, [x, -0.005, -0.27], [0, 0, 0], [1, 1.2, 0.5], false);
      teil(kopf, K(0.012), weiss, [x + 0.012, 0.015, -0.29], [0, 0, 0], [1, 1, 1], false);
      teil(kopf, K(0.035), M(0xff9fb0), [x * 1.9, -0.09, -0.21], [0, 0, 0], [1, 0.6, 0.4], false);
    }
    teil(kopf, KE(0.06, 0.16, 8), orange, [0, -0.08, -0.32], [-Math.PI / 2, 0, 0]);
    teil(kopf, KAPPE(0.285, 0.38), muetze, [0, 0.0, 0], [0, 0, 0]);
    teil(kopf, TO(0.25, 0.04, 20), weiss, [0, 0.1, 0], [Math.PI / 2, 0, 0], [1, 1, 1], false);
    teil(kopf, K(0.08), weiss, [0, 0.3, 0.05]);
    teil(waffe, K(0.11), M(0xf8f8ff), [0, 0, -0.05]);
    teil(waffe, K(0.04), M(0xddeeff), [0.05, 0.05, -0.1], [0, 0, 0], [1, 1, 1], false);
    t = { beinL, beinR, armL, armR, kopf, rumpf };
  } else if (id === 'toni') {
    // 🔧 Toni Tüftler: Mechaniker mit Schutzbrille, Latzhose, Werkzeuggürtel, Raketenstiefeln
    const haut = M(0xe0a878), latz = M(0xe08a1e), shirt = M(0xffffff), braun = M(0x6b4a2b), metall = M(0x9aa5b4);
    t = mensch({ haut, hose: latz, hose2: latz, schuh: metall, schuhForm: [1, 0.7, 1.5], schuhStreifen: L(0xff7a1a, 0.8), oberteil: shirt, aermel: shirt, unterarm: haut, hand: M(0x3a3a48), augen: 0x3a6ea5, brauen: 0x6b3a1a });
    teil(koerper, B(0.32, 0.3, 0.06), latz, [0, 1.12, -0.15], [0, 0, 0], [1, 1, 1]);
    for (const x of [-0.12, 0.12]) { teil(koerper, B(0.05, 0.3, 0.33), latz, [x, 1.32, 0], [0, 0, 0], [1, 1, 1], false); teil(koerper, K(0.025), M(0xe0b040), [x, 1.23, -0.19], [0, 0, 0], [1, 1, 1], false); }
    teil(koerper, B(0.12, 0.08, 0.03), team, [0, 1.12, -0.19], [0, 0, 0], [1, 1, 1], false);
    teil(koerper, C(0.26, 0.26, 0.08), braun, [0, 0.95, 0]);
    for (const [x, z, f] of [[-0.2, -0.12, 0xd8343a], [0.22, -0.06, 0x3f7fbf], [0, 0.24, 0x5a5a68]]) teil(koerper, B(0.07, 0.14, 0.07), M(f), [x, 0.9, z]);
    teil(koerper, C(0.015, 0.015, 0.25), metall, [0.24, 1.02, 0.05], [0.3, 0, 0], [1, 1, 1], false);
    // Haare & Schutzbrille auf der Stirn
    teil(t.kopf, KAPPE(0.255, 0.4), M(0x6b3a1a), [0, 0.02, 0.03], [-0.3, 0, 0]);
    for (let i = 0; i < 5; i++) teil(t.kopf, K(0.07), M(0x6b3a1a), [(i - 2) * 0.08, 0.2, -0.12], [0, 0, 0], [1, 0.6, 1], false);
    teil(t.kopf, TO(0.25, 0.022, 24), M(0x3a3a48), [0, 0.13, 0], [Math.PI / 2 + 0.1, 0, 0], [1, 1, 1], false);
    for (const x of [-0.09, 0.09]) { teil(t.kopf, C(0.065, 0.065, 0.05, 14), metall, [x, 0.16, -0.2], [Math.PI / 2 - 0.5, 0, 0]); teil(t.kopf, C(0.05, 0.05, 0.055, 14), L(0xffb040, 0.5), [x, 0.162, -0.203], [Math.PI / 2 - 0.5, 0, 0], [1, 1, 1], false); }
    teil(t.kopf, K(0.03), M(0x3a3a48), [-0.1, -0.12, -0.19], [0, 0, 0], [1.4, 0.6, 0.5], false);
    // Raketen-Düsen an den Stiefeln
    for (const b of [t.beinL, t.beinR]) teil(b, C(0.05, 0.07, 0.12, 10), M(0x5a5a68), [0, -0.72, 0.12], [Math.PI / 2, 0, 0]);
    // Nietpistole
    teil(waffe, B(0.1, 0.14, 0.34), latz, [0, 0, -0.02]);
    teil(waffe, C(0.035, 0.035, 0.22), metall, [0, 0.03, -0.27], [Math.PI / 2, 0, 0]);
    teil(waffe, C(0.06, 0.06, 0.08, 12), M(0x5a5a68), [0, 0.03, -0.17], [Math.PI / 2, 0, 0]);
    teil(waffe, B(0.05, 0.15, 0.07), braun, [0, -0.12, 0.06], [0.3, 0, 0]);
    teil(waffe, B(0.04, 0.04, 0.04), L(0x7aff7a, 0.9), [0, 0.09, 0.05], [0, 0, 0], [1, 1, 1], false);
  }
  else if (id === 'walter') {
    // 🦭 Walter Walross: dicker Bauch, Stoßzähne, Schnauzbart, Matrosenmütze, Anker auf dem Rücken
    const fell = M(0xa07a5a), fellD = M(0x7a5a42), bauch = M(0xd2ad86), zahn = M(0xfff8e8), flosse = M(0x5e4433), holz = M(0x8a5a32), metall = M(0x9aa5b4);
    t = mensch({ haut: fell, hose: fellD, hose2: fell, schuh: flosse, schuhForm: [1.5, 0.35, 1.9], oberteil: fell, schulter: fell, aermel: fell, unterarm: fell, hand: flosse, keinKopf: true });
    teil(koerper, K(0.42, 22, 16), fell, [0, 1.08, 0], [0, 0, 0], [1.25, 1.2, 1.05]);
    teil(koerper, K(0.36, 20, 14), bauch, [0, 1.02, -0.12], [0, 0, 0], [1.15, 1.15, 0.85], false);
    // Gurte in Teamfarbe mit Muschel-Patronen
    for (const sx of [-1, 1]) teil(koerper, B(0.09, 0.8, 0.04), team, [sx * 0.15, 1.15, -0.38], [0.1, 0, sx * 0.45], [1, 1, 1], false);
    for (let i = 0; i < 5; i++) teil(koerper, K(0.035), M(0xf4c6d0), [-0.26 + i * 0.13, 1.14 + Math.abs(i - 2) * 0.05, -0.41], [0, 0, 0], [1, 0.7, 0.6], false);
    teil(koerper, C(0.44, 0.44, 0.09, 20), team, [0, 0.84, 0]);
    // Anker auf dem Rücken
    const anker = new THREE.Group(); anker.position.set(0, 1.2, 0.48); anker.rotation.z = 0.35; koerper.add(anker);
    teil(anker, C(0.035, 0.035, 0.8, 8), metall, [0, 0, 0]);
    teil(anker, TO(0.09, 0.025, 12), metall, [0, 0.44, 0], [0, Math.PI / 2, 0]);
    teil(anker, TO(0.26, 0.035, 16, Math.PI), metall, [0, -0.28, 0], [0, 0, Math.PI]);
    for (const x of [-0.26, 0.26]) teil(anker, KE(0.06, 0.14, 6), metall, [x, -0.22, 0], [0, 0, x > 0 ? 0.6 : -0.6]);
    teil(anker, B(0.32, 0.04, 0.04), metall, [0, 0.22, 0]);
    // Flossen-Arme dicker
    for (const a of [t.armL, t.armR]) teil(a, K(0.13), fell, [0, -0.05, 0], [0, 0, 0], [1.1, 1, 1.1]);
    // Kopf
    teil(t.kopf, K(0.31, 22, 16), fell, [0, 0.02, 0.02], [0, 0, 0], [1.05, 0.95, 1]);
    for (const x of [-0.11, 0.11]) teil(t.kopf, K(0.14), bauch, [x, -0.09, -0.22], [0, 0, 0], [1, 0.85, 0.8]);   // dicke Backen
    teil(t.kopf, K(0.06), M(0x3a2a22), [0, 0.0, -0.3], [0, 0, 0], [1.3, 0.8, 0.8], false);                           // Nase
    for (const x of [-0.1, 0.1]) {
      teil(t.kopf, KE(0.04, 0.32, 8), zahn, [x * 0.9, -0.3, -0.28], [Math.PI - 0.15, 0, x > 0 ? -0.08 : 0.08]);   // Stoßzähne
      teil(t.kopf, K(0.045), weiss, [x, 0.12, -0.24], [0, 0, 0], [1, 1.1, 0.6], false);
      teil(t.kopf, K(0.028), schwarz, [x, 0.115, -0.27], [0, 0, 0], [1, 1.1, 0.5], false);
      teil(t.kopf, K(0.01), weiss, [x + 0.01, 0.13, -0.285], [0, 0, 0], [1, 1, 1], false);
      teil(t.kopf, B(0.08, 0.02, 0.02), M(0x3a2a22), [x, 0.19, -0.25], [0, 0, x > 0 ? -0.25 : 0.25], [1, 1, 1], false);
      for (let k = 0; k < 3; k++) teil(t.kopf, C(0.006, 0.006, 0.18, 4), M(0xf0e6d0), [x * 2.1, -0.07 + k * 0.035, -0.3], [0, 0, Math.PI / 2 + (k - 1) * 0.2 * Math.sign(x)], [1, 1, 1], false);   // Schnurrhaare
    }
    // Matrosenmütze
    teil(t.kopf, KAPPE(0.29, 0.32), team, [0, 0.12, 0.03], [-0.15, 0, 0]);
    teil(t.kopf, TO(0.25, 0.05, 20), M(0xffffff), [0, 0.18, 0.03], [Math.PI / 2 - 0.15, 0, 0], [1, 1, 1], false);
    teil(t.kopf, K(0.06), M(0xffffff), [0, 0.38, 0.06]);
    // Muschel-Schrotflinte (Trichter vorne)
    waffe.position.set(0.32, 1.1, -0.42);
    teil(waffe, C(0.07, 0.08, 0.6, 12), M(0x4a4f5a), [0, 0, -0.08], [Math.PI / 2, 0, 0]);
    teil(waffe, C(0.17, 0.07, 0.2, 14), M(0x6a707c), [0, 0, -0.46], [Math.PI / 2, 0, 0]);
    teil(waffe, B(0.12, 0.16, 0.34), holz, [0, -0.04, 0.28], [0.15, 0, 0]);
    teil(waffe, C(0.1, 0.1, 0.16, 10), team, [0, 0.02, 0.05], [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 3; i++) teil(waffe, K(0.04), M(0xf4c6d0), [0, 0.1, 0.12 - i * 0.1], [0, 0, 0], [1, 0.6, 1], false);
  } else if (id === 'lumi') {
    // 🪼 Lumi Leuchtqualle: Quallenschirm als Hut, leuchtende Tentakel-Haare, Tiefsee-Kleid mit Leuchtpunkten
    const haut = M(0xffe6f0), kleid = M(0x243a6a), kleidD = M(0x182848), pink = L(0xff8de0, 0.6), gelb = L(0xffe066, 0.9), hell = L(0xffc0f0, 0.5);
    t = mensch({ haut, hose: kleidD, hose2: kleidD, schuh: M(0x5a3a8a), oberteil: kleid, aermel: kleid, unterarm: haut, hand: haut, augen: 0xc86bff, brauen: 0xff8de0 });
    teil(koerper, KE(0.38, 0.6, 16), kleid, [0, 0.9, 0], [0, 0, 0], [1, 1, 0.9]);
    for (let i = 0; i < 10; i++) { const w = i / 10 * Math.PI * 2; teil(koerper, K(0.03), i % 2 ? gelb : pink, [Math.sin(w) * 0.28, 0.75 + (i % 3) * 0.08, Math.cos(w) * 0.24], [0, 0, 0], [1, 1, 1], false); }
    teil(koerper, TO(0.24, 0.04, 18), team, [0, 1.0, 0], [Math.PI / 2, 0, 0]);
    teil(koerper, K(0.05), gelb, [0, 1.25, -0.17], [0, 0, 0], [1, 1, 0.5], false);
    // Quallenschirm-Hut
    teil(t.kopf, KAPPE(0.37, 0.48), M(0xff8de0, { emissive: 0xff8de0, emissiveIntensity: 0.45 }), [0, 0.08, 0.02], [-0.12, 0, 0], [1, 0.85, 1]);
    for (let i = 0; i < 8; i++) { const w = i / 8 * Math.PI * 2; teil(t.kopf, K(0.04), gelb, [Math.sin(w) * 0.3, 0.13, Math.cos(w) * 0.3 + 0.02], [0, 0, 0], [1, 0.6, 1], false); }
    teil(t.kopf, TO(0.34, 0.025, 24), team, [0, 0.07, 0.02], [Math.PI / 2 - 0.12, 0, 0], [1, 1, 1], false);
    // Tentakel-Haare (hinten und an den Seiten)
    for (let i = 0; i < 9; i++) {
      const w = Math.PI * 0.35 + i / 8 * Math.PI * 1.3, x = Math.cos(w) * 0.27, z = Math.sin(w) * 0.25 + 0.04;
      const lang = 0.35 + (i % 3) * 0.12;
      teil(t.kopf, C(0.025, 0.012, lang, 6), i % 2 ? hell : pink, [x, -lang / 2 + 0.02, z], [z * 0.6, 0, -x * 0.5], [1, 1, 1], false);
      teil(t.kopf, K(0.025), gelb, [x * 1.1, -lang + 0.02, z * 1.1], [0, 0, 0], [1, 1, 1], false);
    }
    // Leuchtkugel in der Hand
    teil(waffe, K(0.09), gelb, [0, 0, -0.12], [0, 0, 0], [1, 1, 1], false);
    teil(waffe, TO(0.12, 0.015, 16), pink, [0, 0, -0.12], [0, 0, 0], [1, 1, 1], false);
    teil(waffe, TO(0.12, 0.015, 16), team, [0, 0, -0.12], [Math.PI / 2, 0, 0], [1, 1, 1], false);
  } else if (id === 'bodo') {
    // 🐻 Bodo Bär: runder Bauch, Brille, Labor-Schutzbrille auf der Stirn, Strompfoten, Batterie-Rucksack
    const fell = M(0x8a5a36), fellH = M(0xd2a06a), fellD = M(0x5e3c22), metall = M(0x9aa5b4), metallD = M(0x5a6270), cyan = L(0x46e6ff, 1.1);
    t = mensch({ haut: fell, hose: fellD, hose2: fell, schuh: fellD, schuhForm: [1.15, 0.6, 1.45], oberteil: fell, schulter: fell, aermel: fell, unterarm: metall, hand: fell, keinKopf: true });
    teil(koerper, K(0.4, 22, 16), fell, [0, 1.08, 0], [0, 0, 0], [1.2, 1.15, 1.0]);
    teil(koerper, K(0.33, 20, 14), fellH, [0, 1.02, -0.12], [0, 0, 0], [1.1, 1.1, 0.85], false);   // heller Bauch
    teil(koerper, C(0.45, 0.45, 0.09, 20), team, [0, 0.84, 0]);                                  // Gürtel
    teil(koerper, B(0.14, 0.1, 0.05), M(0xe0b040), [0, 0.84, -0.45], [0, 0, 0], [1, 1, 1], false);
    for (const sx of [-1, 1]) teil(koerper, B(0.08, 0.55, 0.04), team, [sx * 0.2, 1.24, -0.38], [0.25, 0, 0], [1, 1, 1], false);   // Rucksack-Gurte
    // Batterie-Rucksack mit 3 Leuchtzellen
    teil(koerper, B(0.46, 0.52, 0.2), metallD, [0, 1.18, 0.46]);
    for (const x of [-0.13, 0, 0.13]) {
      teil(koerper, C(0.05, 0.05, 0.4, 10), cyan, [x, 1.18, 0.57], [0, 0, 0], [1, 1, 1], false);
      teil(koerper, C(0.06, 0.06, 0.04, 10), metall, [x, 1.4, 0.57], [0, 0, 0], [1, 1, 1], false);
    }
    teil(koerper, B(0.48, 0.06, 0.22), team, [0, 0.95, 0.46], [0, 0, 0], [1, 1, 1], false);
    // Strompfoten: Metall-Handschuhe mit Leuchtspulen
    for (const a of [t.armL, t.armR]) {
      teil(a, K(0.12), fell, [0, -0.05, 0], [0, 0, 0], [1.1, 1, 1.1]);
      teil(a, C(0.095, 0.1, 0.24, 14), metall, [0, -0.42, 0]);
      for (const y of [-0.35, -0.47]) teil(a, TO(0.1, 0.018, 14), cyan, [0, y, 0], [Math.PI / 2, 0, 0], [1, 1, 1], false);
      for (let k = 0; k < 3; k++) teil(a, KE(0.018, 0.05, 6), M(0xf0e6d0), [(k - 1) * 0.04, -0.6, -0.06], [-2.6, 0, 0], [1, 1, 1], false);   // Krallen
    }
    // Kopf
    teil(t.kopf, K(0.3, 22, 16), fell, [0, 0, 0], [0, 0, 0], [1.05, 0.95, 1]);
    for (const x of [-0.2, 0.2]) {
      teil(t.kopf, K(0.09), fell, [x, 0.23, 0.02], [0, 0, 0], [1, 1, 0.6]);                       // runde Ohren
      teil(t.kopf, K(0.052), fellH, [x, 0.23, -0.025], [0, 0, 0], [1, 1, 0.4], false);
      teil(t.kopf, K(0.045), weiss, [x * 0.5, 0.05, -0.255], [0, 0, 0], [1, 1.15, 0.6], false);    // Augen
      teil(t.kopf, K(0.028), schwarz, [x * 0.5, 0.045, -0.282], [0, 0, 0], [1, 1.15, 0.5], false);
      teil(t.kopf, K(0.01), weiss, [x * 0.5 + 0.01, 0.06, -0.296], [0, 0, 0], [1, 1, 1], false);
      teil(t.kopf, TO(0.06, 0.012, 14), M(0x3a3a48), [x * 0.5, 0.05, -0.29], [0, 0, 0], [1, 1, 1], false);   // runde Brille
      teil(t.kopf, K(0.056), M(0xbfefff, { opacity: 0.35 }), [x * 0.5, 0.05, -0.29], [0, 0, 0], [1, 1, 0.15], false);
      teil(t.kopf, C(0.05, 0.05, 0.05, 14), metall, [x * 0.45, 0.2, -0.23], [Math.PI / 2 - 0.6, 0, 0]);       // Schutzbrille oben
      teil(t.kopf, C(0.04, 0.04, 0.055, 14), L(0x46e6ff, 0.5), [x * 0.45, 0.202, -0.233], [Math.PI / 2 - 0.6, 0, 0], [1, 1, 1], false);
    }
    teil(t.kopf, B(0.06, 0.012, 0.012), M(0x3a3a48), [0, 0.06, -0.3], [0, 0, 0], [1, 1, 1], false);
    teil(t.kopf, TO(0.3, 0.02, 24), dunkel, [0, 0.15, 0], [Math.PI / 2 + 0.15, 0, 0], [1, 1, 1], false);   // Brillenband
    teil(t.kopf, K(0.13), fellH, [0, -0.1, -0.24], [0, 0, 0], [1.1, 0.8, 0.9]);                  // Schnauze
    teil(t.kopf, K(0.05), schwarz, [0, -0.06, -0.35], [0, 0, 0], [1.3, 0.9, 0.8], false);        // Nase
    teil(t.kopf, K(0.012), weiss, [0.015, -0.045, -0.385], [0, 0, 0], [1, 1, 1], false);
    teil(t.kopf, TO(0.04, 0.01, 10, Math.PI), M(0x5a2a1a), [0, -0.14, -0.34], [0, 0, Math.PI], [1, 1, 1], false);
    // Waffe: rechter Strom-Emitter
    waffe.position.set(0.3, 1.12, -0.42);
    teil(waffe, C(0.1, 0.12, 0.3, 14), metall, [0, 0, 0], [Math.PI / 2, 0, 0]);
    for (const z of [-0.05, 0.07]) teil(waffe, TO(0.12, 0.02, 14), cyan, [0, 0, z], [0, 0, 0], [1, 1, 1], false);
    teil(waffe, C(0.05, 0.08, 0.1, 12), metallD, [0, 0, -0.19], [Math.PI / 2, 0, 0]);
    for (const x of [-0.06, 0.06]) teil(waffe, KE(0.022, 0.1, 6), metallD, [x, 0, -0.26], [-Math.PI / 2, 0, 0]);
    teil(waffe, K(0.06), cyan, [0, 0, -0.27], [0, 0, 0], [1, 1, 1], false);
    teil(waffe, B(0.05, 0.05, 0.2), team, [0, 0.12, 0.02], [0, 0, 0], [1, 1, 1], false);
  } else if (id === 'nora') {
    // 🦏 Nora Nashorn: großes Horn, Brustpanzer in Teamfarbe, pinke Energiezellen, Energiekanone
    const grau = M(0x8e8e96), grauD = M(0x6a6a72), horn = M(0xf0e6d0), pink = L(0xff5fc8, 1), metall = M(0x9aa5b4), rosa = M(0xffb0c8);
    t = mensch({ haut: grau, hose: grauD, hose2: grau, schuh: grauD, schuhForm: [1.2, 0.6, 1.5], oberteil: grau, schulter: grauD, aermel: grau, unterarm: grau, hand: grauD, keinKopf: true });
    teil(koerper, K(0.38, 22, 16), grau, [0, 1.12, 0], [0, 0, 0], [1.25, 1.15, 1]);
    teil(koerper, K(0.3, 20, 14), team, [0, 1.18, -0.2], [0, 0, 0], [1.2, 1.1, 0.55]);          // Brustpanzer
    teil(koerper, B(0.2, 0.04, 0.04), metall, [0, 1.3, -0.37], [0, 0, 0], [1, 1, 1], false);
    teil(koerper, C(0.06, 0.06, 0.03, 6), pink, [0, 1.15, -0.37], [Math.PI / 2, 0, 0], [1, 1, 1], false);
    teil(koerper, C(0.42, 0.42, 0.08, 20), dunkel, [0, 0.86, 0]);
    teil(koerper, B(0.4, 0.45, 0.16), grauD, [0, 1.18, 0.38]);                                   // Generator auf dem Rücken
    for (const x of [-0.1, 0.1]) teil(koerper, C(0.045, 0.045, 0.36, 10), pink, [x, 1.18, 0.47], [0, 0, 0], [1, 1, 1], false);
    for (const a of [t.armL, t.armR]) {
      teil(a, HALB(0.16), grauD, [0, 0.03, 0], [0, 0, 0], [1, 0.9, 1]);                          // Schulterplatte
      teil(a, TO(0.15, 0.025, 16), team, [0, 0.03, 0], [Math.PI / 2, 0, 0], [1, 1, 1], false);
      teil(a, K(0.055), pink, [0, 0.18, 0], [0, 0, 0], [1, 1.4, 1], false);                      // Energiezelle
    }
    // Kopf
    teil(t.kopf, K(0.27, 22, 16), grau, [0, 0, 0.02], [0, 0, 0], [1, 0.95, 1.1]);
    teil(t.kopf, K(0.2), grau, [0, -0.08, -0.22], [0, 0, 0], [1, 0.85, 1.1]);                   // Schnauze
    teil(t.kopf, KE(0.075, 0.3, 10), horn, [0, 0.07, -0.42], [-0.45, 0, 0]);                     // großes Horn
    teil(t.kopf, KE(0.045, 0.14, 8), horn, [0, 0.12, -0.27], [-0.25, 0, 0]);                     // kleines Horn
    for (const x of [-0.06, 0.06]) teil(t.kopf, K(0.02), schwarz, [x, -0.1, -0.42], [0, 0, 0], [1, 0.7, 0.6], false);   // Nasenlöcher
    teil(t.kopf, TO(0.06, 0.012, 10, Math.PI), M(0x5a2a2a), [0, -0.17, -0.35], [0.3, 0, Math.PI], [1, 1, 1], false);
    for (const x of [-0.14, 0.14]) {
      teil(t.kopf, K(0.045), weiss, [x, 0.07, -0.2], [0, x > 0 ? -0.5 : 0.5, 0], [1, 1.15, 0.6], false);
      teil(t.kopf, K(0.027), schwarz, [x * 1.04, 0.065, -0.23], [0, 0, 0], [1, 1.1, 0.5], false);
      teil(t.kopf, K(0.01), weiss, [x * 1.04 + 0.01, 0.08, -0.245], [0, 0, 0], [1, 1, 1], false);
      teil(t.kopf, B(0.07, 0.018, 0.02), M(0x3a3a48), [x, 0.135, -0.22], [0, 0, x > 0 ? -0.2 : 0.2], [1, 1, 1], false);
      teil(t.kopf, KE(0.055, 0.14, 8), grau, [x * 1.1, 0.25, 0.08], [0, 0, x > 0 ? -0.4 : 0.4]);   // Ohren
      teil(t.kopf, KE(0.03, 0.09, 8), rosa, [x * 1.1, 0.24, 0.045], [0, 0, x > 0 ? -0.4 : 0.4], [1, 1, 0.4], false);
      teil(t.kopf, K(0.04), M(0xff9fb0), [x * 1.2, -0.08, -0.25], [0, 0, 0], [1, 0.6, 0.4], false);
    }
    // Energiekanone (zweihändig)
    waffe.position.set(0.24, 1.1, -0.45);
    teil(waffe, C(0.11, 0.13, 0.7, 14), dunkel, [0, 0, -0.12], [Math.PI / 2, 0, 0]);
    teil(waffe, B(0.26, 0.26, 0.3), grauD, [0, 0, 0.3]);
    for (let i = 0; i < 3; i++) teil(waffe, TO(0.135, 0.028, 16), pink, [0, 0, -0.15 - i * 0.12], [0, 0, 0], [1, 1, 1], false);
    teil(waffe, C(0.15, 0.11, 0.09, 14), metall, [0, 0, -0.5], [Math.PI / 2, 0, 0]);
    teil(waffe, B(0.07, 0.07, 0.34), team, [0, 0.16, 0.22]);
    teil(waffe, B(0.06, 0.18, 0.08), dunkel, [0, -0.2, 0.06], [0.3, 0, 0]);
  } else if (id === 'bella') {
    // 🐝 Bella Biene: gestreift, flauschig, Fühler, Glitzeraugen, 4 Flügel, Waben-Jetpack, Honig-Raketenwerfer
    const gelb = M(0xffd23f), schw = M(0x2a2630), flausch = M(0xfff0b0), honig = M(0xe0a020), honigD = M(0xb87a10);
    const fluegelM = M(0xdff4ff, { opacity: 0.45, side: THREE.DoubleSide, emissive: 0xbfe8ff, emissiveIntensity: 0.25, depthWrite: false });
    t = mensch({ haut: gelb, hose: schw, hose2: gelb, schuh: schw, oberteil: gelb, schulter: flausch, aermel: schw, unterarm: gelb, hand: schw, keinKopf: true });
    teil(koerper, K(0.3, 22, 16), gelb, [0, 1.08, 0], [0, 0, 0], [1.05, 1.25, 0.95]);
    for (const y of [0.98, 1.2]) teil(koerper, TO(0.295, 0.045, 22), schw, [0, y, 0], [Math.PI / 2, 0, 0], [1, 0.92, 1], false);   // Streifen
    teil(koerper, TO(0.15, 0.055, 16), team, [0, 1.42, 0], [Math.PI / 2, 0, 0]);                   // Halstuch
    teil(koerper, KE(0.06, 0.14, 8), team, [0.07, 1.33, -0.19], [0.3, 0, -0.4], [1, 1, 0.5], false);
    for (let i = 0; i < 5; i++) teil(koerper, K(0.045), flausch, [(i - 2) * 0.09, 1.33 - Math.abs(i - 2) * 0.03, -0.2 + Math.abs(i - 2) * 0.03], [0, 0, 0], [1, 1, 0.6], false);   // Flausch
    teil(koerper, KE(0.04, 0.14, 8), schw, [0, 0.8, 0.27], [Math.PI / 2 + 0.4, 0, 0]);           // kleiner Stachel
    // Waben-Jetpack
    teil(koerper, B(0.28, 0.32, 0.14), honig, [0, 1.12, 0.32]);
    for (const [x, y] of [[-0.06, 1.18], [0.06, 1.18], [0, 1.08], [-0.06, 0.98], [0.06, 0.98]]) teil(koerper, C(0.045, 0.045, 0.02, 6), honigD, [x, y, 0.395], [Math.PI / 2, 0, Math.PI / 6], [1, 1, 1], false);
    teil(koerper, B(0.3, 0.05, 0.16), team, [0, 1.25, 0.32], [0, 0, 0], [1, 1, 1], false);
    for (const x of [-0.09, 0.09]) teil(koerper, C(0.04, 0.055, 0.1, 10), dunkel, [x, 0.92, 0.33]);
    // 4 Flügel (Drehpunkt am Rücken)
    const fluegel = [];
    for (const s of [-1, 1]) for (let i = 0; i < 2; i++) {
      const p = new THREE.Group(); p.position.set(s * 0.06, 1.34 - i * 0.12, 0.4); koerper.add(p);
      if (i === 0) teil(p, K(0.2, 16, 8), fluegelM, [s * 0.2, 0.08, 0], [0, 0, s * 0.45], [1, 0.42, 0.06], false);
      else teil(p, K(0.14, 16, 8), fluegelM, [s * 0.14, -0.05, 0], [0, 0, -s * 0.4], [1, 0.45, 0.06], false);
      fluegel.push(p);
    }
    extra.fluegel = fluegel;
    // Kopf
    teil(t.kopf, K(0.25, 22, 16), gelb, [0, 0, 0], [0, 0, 0], [1.05, 1, 1]);
    teil(t.kopf, KAPPE(0.262, 0.42), schw, [0, 0.02, 0.02], [-0.3, 0, 0]);                     // schwarzer Bob
    for (const x of [-0.1, 0.1]) {
      teil(t.kopf, K(0.085), M(0x1c1a22), [x, 0.02, -0.18], [0, 0, 0], [1, 1.25, 0.6], false);  // große Glitzeraugen
      teil(t.kopf, K(0.026), weiss, [x + 0.028, 0.07, -0.225], [0, 0, 0], [1, 1, 1], false);
      teil(t.kopf, K(0.013), weiss, [x - 0.025, -0.02, -0.228], [0, 0, 0], [1, 1, 1], false);
      teil(t.kopf, K(0.035), M(0xff9fb0), [x * 1.6, -0.09, -0.19], [0, 0, 0], [1, 0.6, 0.4], false);
      const sx = Math.sign(x);
      teil(t.kopf, C(0.012, 0.012, 0.22, 6), schw, [x * 1.3, 0.3, -0.02], [0, 0, -sx * 0.4], [1, 1, 1], false);   // Fühler
      teil(t.kopf, K(0.04), gelb, [x * 1.3 + sx * 0.045, 0.41, -0.02]);
    }
    teil(t.kopf, TO(0.035, 0.01, 10, Math.PI), M(0x7a2a2a), [0, -0.1, -0.235], [0, 0, Math.PI], [1, 1, 1], false);
    // Honig-Raketenwerfer
    waffe.position.set(0.26, 1.18, -0.42);
    teil(waffe, C(0.075, 0.075, 0.55, 14), honig, [0, 0, -0.08], [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 3; i++) teil(waffe, TO(0.08, 0.018, 14), honigD, [0, 0, -0.05 - i * 0.08], [0, 0, 0], [1, 1, 1], false);
    teil(waffe, TO(0.08, 0.022, 14), team, [0, 0, -0.34], [0, 0, 0], [1, 1, 1], false);
    teil(waffe, KE(0.05, 0.16, 10), schw, [0, 0, -0.43], [-Math.PI / 2, 0, 0]);                   // Stachel-Rakete
    teil(waffe, B(0.05, 0.15, 0.07), dunkel, [0, -0.12, 0.05], [0.3, 0, 0]);
  } else if (id === 'willi') {
    // 🦝 Willi Waschbär: Banditenmaske, Ringelschwanz, geflickte Latzhose, Dosen-Rucksack, Dosenwerfer
    const grau = M(0x8f8f98), grauH = M(0xe2e2e8), maske = M(0x2a2830), jeans = M(0x5a7aa8), pfote = M(0x3a3a44), metall = M(0xb8c0c8), metallD = M(0x7a8490);
    t = mensch({ haut: grau, hose: jeans, hose2: jeans, schuh: pfote, oberteil: grau, aermel: grau, unterarm: grau, hand: pfote, keinKopf: true });
    teil(koerper, B(0.32, 0.3, 0.06), jeans, [0, 1.1, -0.15]);
    for (const x of [-0.12, 0.12]) { teil(koerper, B(0.05, 0.3, 0.33), jeans, [x, 1.32, 0], [0, 0, 0], [1, 1, 1], false); teil(koerper, K(0.025), M(0xe0b040), [x, 1.23, -0.19], [0, 0, 0], [1, 1, 1], false); }
    teil(koerper, B(0.11, 0.1, 0.02), team, [0.07, 1.08, -0.185], [0, 0, 0.2], [1, 1, 1], false);   // Flicken
    teil(koerper, B(0.14, 0.03, 0.01), maske, [-0.07, 1.0, -0.185], [0, 0, -0.5], [1, 1, 1], false);   // Riss
    teil(t.beinL, B(0.13, 0.11, 0.02), team, [0, -0.38, -0.085], [0, 0, 0.3], [1, 1, 1], false);
    teil(t.beinR, B(0.1, 0.03, 0.01), maske, [0, -0.2, -0.095], [0, 0, 0.4], [1, 1, 1], false);
    // Ringelschwanz
    const schwanz = new THREE.Group(); schwanz.position.set(0, 0.88, 0.2); schwanz.rotation.x = 0.9; koerper.add(schwanz);
    for (let i = 0; i < 5; i++) teil(schwanz, K(0.1 - i * 0.006), i % 2 ? maske : grau, [0, 0.06 + i * 0.1, 0], [0, 0, 0], [1, 0.75, 1]);
    // Rucksack voller Dosen
    teil(koerper, B(0.36, 0.38, 0.18), M(0x6b5a3a), [0, 1.15, 0.28]);
    teil(koerper, B(0.37, 0.1, 0.19), team, [0, 1.3, 0.28], [0, 0, 0], [1, 1, 1], false);
    for (const [x, f] of [[-0.12, 0xd8343a], [0, 0x3f7fbf], [0.12, 0x7ed957]]) {
      teil(koerper, C(0.05, 0.05, 0.13, 10), metall, [x, 1.4, 0.28 + (x === 0 ? 0.03 : 0)], [x * 1.5, 0, 0]);
      teil(koerper, C(0.052, 0.052, 0.05, 10), M(f), [x, 1.4, 0.28 + (x === 0 ? 0.03 : 0)], [x * 1.5, 0, 0], [1, 1, 1], false);
    }
    // Kopf
    teil(t.kopf, K(0.26, 22, 16), grau, [0, 0, 0], [0, 0, 0], [1.08, 0.95, 1]);
    teil(t.kopf, K(0.12), grauH, [0, -0.08, -0.2], [0, 0, 0], [1.1, 0.75, 1]);                    // helle Schnauze
    teil(t.kopf, K(0.1), grauH, [0, 0.13, -0.19], [0, 0, 0], [1.6, 0.35, 0.5], false);              // weiße Stirn
    teil(t.kopf, K(0.04), schwarz, [0, -0.05, -0.31], [0, 0, 0], [1.3, 0.9, 0.8], false);           // Nase
    teil(t.kopf, TO(0.035, 0.01, 10, Math.PI), M(0x7a2a2a), [0, -0.13, -0.29], [0, 0, Math.PI], [1, 1, 1], false);
    for (const x of [-0.09, 0.09]) {
      teil(t.kopf, K(0.12), maske, [x, 0.04, -0.17], [0, 0, x > 0 ? -0.2 : 0.2], [1.1, 0.62, 0.6], false);   // Banditenmaske
      teil(t.kopf, K(0.042), weiss, [x, 0.045, -0.235], [0, 0, 0], [1, 1.1, 0.5], false);
      teil(t.kopf, K(0.026), schwarz, [x, 0.04, -0.255], [0, 0, 0], [1, 1.1, 0.5], false);
      teil(t.kopf, K(0.01), weiss, [x + 0.01, 0.055, -0.27], [0, 0, 0], [1, 1, 1], false);
      teil(t.kopf, KE(0.075, 0.16, 8), grau, [x * 1.8, 0.23, 0.02], [0, 0, x > 0 ? -0.4 : 0.4]);   // Ohren
      teil(t.kopf, KE(0.045, 0.1, 8), maske, [x * 1.8, 0.22, -0.02], [0, 0, x > 0 ? -0.4 : 0.4], [1, 1, 0.4], false);
      teil(t.kopf, K(0.06), grauH, [x * 1.9, -0.08, -0.15], [0, 0, 0], [0.8, 1, 0.8], false);        // Wangen-Flausch
    }
    // Dosenwerfer
    waffe.position.set(0.24, 1.12, -0.42);
    teil(waffe, C(0.12, 0.12, 0.14, 12), dunkel, [0, 0, 0.08], [Math.PI / 2, 0, 0]);                  // Trommel
    teil(waffe, C(0.085, 0.085, 0.34, 14), metall, [0, 0, -0.17], [Math.PI / 2, 0, 0]);              // Dosen-Lauf
    teil(waffe, C(0.088, 0.088, 0.13, 14), M(0xd8343a), [0, 0, -0.17], [Math.PI / 2, 0, 0], [1, 1, 1], false);
    for (const z of [-0.01, -0.34]) teil(waffe, TO(0.085, 0.014, 14), metallD, [0, 0, z], [0, 0, 0], [1, 1, 1], false);
    teil(waffe, B(0.05, 0.05, 0.3), team, [0, 0.11, -0.05], [0, 0, 0], [1, 1, 1], false);
    teil(waffe, B(0.05, 0.15, 0.07), M(0x6b4a2b), [0, -0.14, 0.12], [0.3, 0, 0]);
  } else if (id === 'graf') {
    // 🦇 Graf Flatter: lustiger Fledermaus-Graf mit Umhang, Stehkragen, Mini-Zähnchen und zwei alten Pistolen
    const fell = M(0x4a3a5e), fellD = M(0x2e2440), innen = M(0xd8a8d0), rot = M(0xc8303a), gold = M(0xe0b040), holz = M(0x6b3a2a);
    t = mensch({ haut: fell, hose: M(0x2a2a38), hose2: M(0x2a2a38), schuh: schwarz, oberteil: M(0x8a1a2a), aermel: M(0x24222b), unterarm: M(0x24222b), hand: M(0xe8dcf0), keinKopf: true, augen: 0x7a4aff });
    for (let i = 0; i < 3; i++) teil(koerper, K(0.055), weiss, [0, 1.36 - i * 0.06, -0.17], [0, 0, 0], [1.5, 0.6, 0.5], false);   // Rüschen
    teil(koerper, C(0.06, 0.06, 0.02, 14), gold, [0, 1.15, -0.19], [Math.PI / 2, 0, 0], [1, 1, 1], false);   // Medaillon
    teil(koerper, K(0.035), teamL, [0, 1.15, -0.205], [0, 0, 0], [1, 1, 0.6], false);
    teil(koerper, C(0.24, 0.24, 0.06), team, [0, 0.97, 0]);                                           // Schärpe/Gürtel
    // Umhang mit rotem Futter und hohem Kragen
    teil(koerper, B(0.62, 1.0, 0.03), schwarz, [0, 0.98, 0.26], [0.12, 0, 0]);
    teil(koerper, B(0.58, 0.96, 0.02), rot, [0, 0.98, 0.24], [0.12, 0, 0], [1, 1, 1], false);
    const kragen = (r, mat) => new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.75, 0.28, 16, 1, true, Math.PI * 1.25, Math.PI * 1.5), mat);
    const kA = kragen(0.24, M(0x1c1a22, { side: THREE.FrontSide })); kA.position.set(0, 1.55, 0.02); koerper.add(kA);
    const kI = kragen(0.235, M(0xc8303a, { side: THREE.BackSide })); kI.position.set(0, 1.55, 0.02); koerper.add(kI);
    teil(koerper, TO(0.24, 0.015, 20, Math.PI * 1.5), team, [0, 1.69, 0.02], [Math.PI / 2, 0, Math.PI * 1.75], [1, 1, 1], false);   // Kragenrand in Teamfarbe
    // Kopf
    teil(t.kopf, K(0.25, 22, 16), fell, [0, 0, 0], [0, 0, 0], [1.05, 1, 1]);
    teil(t.kopf, KAPPE(0.257, 0.38), fellD, [0, 0.02, 0.02], [-0.35, 0, 0]);
    teil(t.kopf, KE(0.05, 0.1, 4), fellD, [0, 0.13, -0.225], [Math.PI, 0, 0], [1, 1, 0.4], false);   // Haar-Spitze
    teil(t.kopf, K(0.11), M(0x6a5a7e), [0, -0.08, -0.19], [0, 0, 0], [1.2, 0.8, 0.9]);              // Schnäuzchen
    teil(t.kopf, K(0.03), M(0xff9fc8), [0, -0.04, -0.29], [0, 0, 0], [1.3, 0.9, 0.8], false);
    teil(t.kopf, TO(0.045, 0.011, 10, Math.PI), M(0x7a2a2a), [0, -0.11, -0.27], [0, 0, Math.PI], [1, 1, 1], false);
    for (const x of [-0.09, 0.09]) {
      teil(t.kopf, KE(0.014, 0.045, 6), weiss, [x * 0.38, -0.165, -0.265], [Math.PI, 0, 0], [1, 1, 1], false);   // Mini-Zähnchen
      teil(t.kopf, K(0.058), weiss, [x, 0.04, -0.2], [0, 0, 0], [1, 1.25, 0.6], false);
      teil(t.kopf, K(0.037), M(0x9a6aff), [x, 0.03, -0.228], [0, 0, 0], [1, 1.2, 0.5], false);
      teil(t.kopf, K(0.02), schwarz, [x, 0.03, -0.244], [0, 0, 0], [1, 1.2, 0.5], false);
      teil(t.kopf, K(0.01), weiss, [x + 0.012, 0.05, -0.252], [0, 0, 0], [1, 1, 1], false);
      teil(t.kopf, B(0.08, 0.018, 0.02), fellD, [x, 0.125, -0.21], [0, 0, x > 0 ? 0.2 : -0.2], [1, 1, 1], false);   // fröhliche Brauen
      teil(t.kopf, KE(0.11, 0.32, 10), fell, [x * 1.9, 0.3, 0.02], [0, 0, x > 0 ? -0.35 : 0.35]);    // große Ohren
      teil(t.kopf, KE(0.07, 0.24, 8), innen, [x * 1.9, 0.28, -0.035], [0, 0, x > 0 ? -0.35 : 0.35], [1, 1, 0.3], false);
    }
    // Zwei Doppellauf-Pistolen
    waffe.position.set(0.22, 1.15, -0.42);
    for (const x of [0, -0.44]) {
      teil(waffe, B(0.07, 0.09, 0.2), holz, [x, 0, 0]);
      teil(waffe, B(0.05, 0.14, 0.07), holz, [x, -0.1, 0.08], [0.4, 0, 0]);
      for (const dx of [-0.022, 0.022]) teil(waffe, C(0.02, 0.02, 0.3, 8), M(0x5a5a68), [x + dx, 0.03, -0.22], [Math.PI / 2, 0, 0]);
      teil(waffe, TO(0.05, 0.012, 12), gold, [x, 0.03, -0.12], [0, 0, 0], [1.3, 1, 1], false);
      teil(waffe, K(0.022), teamL, [x, 0.05, 0.02], [0, 0, 0], [1, 1, 1], false);
    }
    // Fledermaus-Schwarm (für die Fledermaus-Form, von spiel.js gedreht)
    const schwarm = new THREE.Group(); schwarm.visible = false; gruppe.add(schwarm);
    const fs = new THREE.Shape(); fs.moveTo(0, 0.02); fs.lineTo(0.17, 0.06); fs.lineTo(0.14, -0.02); fs.lineTo(0.1, 0); fs.lineTo(0.06, -0.04); fs.lineTo(0.03, -0.01); fs.lineTo(0, -0.03); fs.closePath();
    const fgeo = new THREE.ShapeGeometry(fs), fmat = M(0x2e2440, { side: THREE.DoubleSide });
    for (let i = 0; i < 8; i++) {
      const w = i / 8 * Math.PI * 2, r = 0.35 + (i % 3) * 0.15;
      const fm = new THREE.Group(); fm.position.set(Math.cos(w) * r, 0.7 + (i % 4) * 0.2, Math.sin(w) * r); fm.rotation.y = -w; schwarm.add(fm);
      teil(fm, K(0.055, 10, 8), i % 2 ? fell : fellD, [0, 0, 0], [0, 0, 0], [1, 0.9, 1.2]);
      teil(fm, fgeo, fmat, [0.03, 0, 0], [Math.PI / 2, 0, 0], [1, 1, 1], false);
      teil(fm, fgeo, fmat, [-0.03, 0, 0], [Math.PI / 2, 0, 0], [-1, 1, 1], false);
      teil(fm, K(0.012, 6, 4), L(0xff5a6a, 0.8), [0, 0.02, -0.055], [0, 0, 0], [1, 1, 1], false);
    }
    extra.fledermaeuse = schwarm;
  } else if (id === 'fina') {
    // 🦊 Fina Fuchs: Bogenschützin mit grünem Kapuzenumhang, Köcher und buschigem Schwanz
    const orange = M(0xff8a2a), weissF = M(0xfff4e6), pfote = M(0x3a2a22), gruen = M(0x3f8a4a), gruenD = M(0x2c6a36), holz = M(0x8a5a32), holzD = M(0x6b4226);
    t = mensch({ haut: orange, hose: M(0x6b4a2b), hose2: M(0x6b4a2b), schuh: pfote, oberteil: gruenD, aermel: gruenD, unterarm: orange, hand: pfote, keinKopf: true });
    teil(koerper, K(0.15), weissF, [0, 1.27, -0.13], [0, 0, 0], [1, 1.2, 0.5], false);              // weiße Brust
    teil(koerper, C(0.24, 0.24, 0.06), holzD, [0, 0.98, 0]);
    teil(koerper, B(0.08, 0.07, 0.04), team, [0, 0.98, -0.24], [0, 0, 0], [1, 1, 1], false);
    // Kapuzenumhang + Schal
    teil(koerper, B(0.5, 0.75, 0.03), gruen, [0, 1.08, 0.22], [0.12, 0, 0]);
    teil(koerper, K(0.2), gruen, [0, 1.5, 0.18], [0, 0, 0], [1.3, 0.8, 0.8]);                       // Kapuze (hinten unten)
    teil(koerper, TO(0.14, 0.06, 16), gruen, [0, 1.43, 0], [Math.PI / 2, 0, 0]);
    teil(koerper, C(0.05, 0.05, 0.025, 12), team, [0, 1.38, -0.19], [Math.PI / 2, 0, 0], [1, 1, 1], false);   // Spange
    teil(koerper, K(0.025), teamL, [0, 1.38, -0.205], [0, 0, 0], [1, 1, 1], false);
    // Köcher
    const koecher = new THREE.Group(); koecher.position.set(0.12, 1.22, 0.29); koecher.rotation.z = -0.4; koerper.add(koecher);
    teil(koecher, C(0.07, 0.06, 0.5, 12), holzD, [0, 0, 0]);
    teil(koecher, TO(0.07, 0.015, 12), team, [0, 0.12, 0], [Math.PI / 2, 0, 0], [1, 1, 1], false);
    for (let i = 0; i < 3; i++) {
      teil(koecher, C(0.008, 0.008, 0.2, 5), holz, [(i - 1) * 0.03, 0.32, (i % 2) * 0.02], [0, 0, 0], [1, 1, 1], false);
      teil(koecher, B(0.04, 0.07, 0.005), i % 2 ? weiss : M(0xd8343a), [(i - 1) * 0.03, 0.4, (i % 2) * 0.02], [0, 0, 0], [1, 1, 1], false);
    }
    // Buschiger Schwanz mit weißer Spitze
    const schwanz = new THREE.Group(); schwanz.position.set(0, 0.85, 0.2); schwanz.rotation.x = 1.0; koerper.add(schwanz);
    teil(schwanz, K(0.13), orange, [0, 0.2, 0], [0, 0, 0], [1, 1.8, 1]);
    teil(schwanz, K(0.09), weissF, [0, 0.44, 0], [0, 0, 0], [1, 1.2, 1]);
    // Kopf
    teil(t.kopf, K(0.24, 22, 16), orange, [0, 0, 0], [0, 0, 0], [1.05, 0.95, 1]);
    teil(t.kopf, K(0.11), weissF, [0, -0.07, -0.2], [0, 0, 0], [1, 0.7, 1.3]);                    // Schnauze
    teil(t.kopf, K(0.035), schwarz, [0, -0.05, -0.335], [0, 0, 0], [1.2, 0.9, 0.9], false);
    teil(t.kopf, TO(0.03, 0.009, 10, Math.PI), M(0x7a2a2a), [0, -0.12, -0.29], [0, 0, Math.PI], [1, 1, 1], false);
    for (const x of [-0.09, 0.09]) {
      const sx = Math.sign(x);
      teil(t.kopf, K(0.1), weissF, [x * 1.35, -0.06, -0.13], [0, 0, 0], [1, 0.8, 0.8], false);      // weiße Wangen
      teil(t.kopf, K(0.05), weiss, [x, 0.04, -0.2], [0, 0, 0], [1, 1.2, 0.6], false);
      teil(t.kopf, K(0.033), M(0xd08a1a), [x, 0.035, -0.225], [0, 0, 0], [1, 1.2, 0.5], false);
      teil(t.kopf, K(0.018), schwarz, [x, 0.035, -0.24], [0, 0, 0], [1, 1.2, 0.5], false);
      teil(t.kopf, K(0.009), weiss, [x + 0.01, 0.052, -0.248], [0, 0, 0], [1, 1, 1], false);
      teil(t.kopf, KE(0.09, 0.26, 8), orange, [sx * 0.15, 0.27, 0.02], [0, 0, -sx * 0.3]);       // spitze Ohren
      teil(t.kopf, KE(0.055, 0.18, 8), weissF, [sx * 0.15, 0.25, -0.03], [0, 0, -sx * 0.3], [1, 1, 0.4], false);
      teil(t.kopf, KE(0.05, 0.1, 8), pfote, [sx * 0.177, 0.356, 0.02], [0, 0, -sx * 0.3], [1, 1, 1], false);
    }
    // Holzbogen (senkrecht) mit Pfeil
    waffe.position.set(0.2, 1.2, -0.42);
    teil(waffe, TO(0.32, 0.025, 16, Math.PI * 0.7), holz, [0, 0, 0.25], [0, Math.PI / 2, -Math.PI * 0.35]);
    teil(waffe, C(0.004, 0.004, 0.57, 4), weiss, [0, 0, 0.105], [0, 0, 0], [1, 1, 1], false);       // Sehne
    teil(waffe, C(0.03, 0.03, 0.1, 10), team, [0, 0, -0.07]);                                       // Griff
    teil(waffe, C(0.008, 0.008, 0.6, 5), holzD, [0, 0, -0.2], [Math.PI / 2, 0, 0], [1, 1, 1], false);
    teil(waffe, KE(0.022, 0.06, 6), M(0x9aa5b4), [0, 0, -0.52], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
    teil(waffe, B(0.005, 0.05, 0.07), team, [0, 0, 0.07], [0, 0, 0], [1, 1, 1], false);
  } else if (id === 'okti') {
    // 🐙 Okti Tintenfisch: großer Kopf, Hacker-Visier, Kopfhörer, Tentakel hinten, Tinten-MP
    const lila = M(0x9a5ad8), lilaH = M(0xc89af0), saug = M(0xffc8e8), hoodie = M(0x2f3a4a), metall = M(0x9aa5b4);
    t = mensch({ haut: lila, hose: M(0x2a2a38), hose2: M(0x2a2a38), schuh: M(0x3a3a4a), schuhStreifen: team, oberteil: hoodie, aermel: hoodie, unterarm: lila, hand: lila, keinKopf: true });
    teil(koerper, TO(0.14, 0.05, 14), team, [0, 1.42, 0], [Math.PI / 2, 0, 0]);
    teil(koerper, B(0.14, 0.1, 0.03), team, [0, 1.22, -0.17], [0, 0, 0], [1, 1, 1], false);
    teil(koerper, K(0.025), L(0x7aff7a, 0.8), [0, 1.22, -0.185], [0, 0, 0], [1, 1, 1], false);
    teil(koerper, B(0.26, 0.08, 0.03), M(0x26303e), [0, 1.0, -0.17], [0, 0, 0], [1, 1, 1], false);   // Bauchtasche
    // Tentakel an Hüfte/Rücken
    for (let i = 0; i < 6; i++) {
      const w = -1.3 + i / 5 * 2.6;
      const p = new THREE.Group(); p.position.set(Math.sin(w) * 0.2, 0.92, Math.cos(w) * 0.16); p.rotation.set(0.35 * Math.cos(w), 0, -Math.sin(w) * 0.35); koerper.add(p);
      teil(p, C(0.05, 0.03, 0.34, 8), lila, [0, -0.17, 0]);
      teil(p, K(0.035), lila, [0, -0.35, -0.02], [0, 0, 0], [1, 1, 1.3]);
      for (let k = 0; k < 2; k++) teil(p, K(0.016, 8, 6), saug, [0, -0.1 - k * 0.12, -0.04 + k * 0.008], [0, 0, 0], [1, 1, 0.5], false);
    }
    // Kopf mit großem Mantel
    teil(t.kopf, K(0.25, 22, 16), lila, [0, -0.02, 0], [0, 0, 0], [1.05, 1, 1]);
    teil(t.kopf, K(0.29, 22, 16), lila, [0, 0.16, 0.08], [-0.25, 0, 0], [1, 1.35, 1.05]);
    for (const [x, y, z] of [[-0.12, 0.3, -0.12], [0.14, 0.38, -0.02], [0.02, 0.48, 0.05], [-0.18, 0.2, 0.2], [0.2, 0.18, 0.15]]) teil(t.kopf, K(0.04), lilaH, [x, y, z], [0, 0, 0], [1, 1, 0.5], false);
    for (const x of [-0.1, 0.1]) {
      teil(t.kopf, K(0.075), weiss, [x, -0.01, -0.2], [0, 0, 0], [1, 1.2, 0.6], false);
      teil(t.kopf, K(0.045), schwarz, [x, -0.02, -0.235], [0, 0, 0], [1, 1.2, 0.5], false);
      teil(t.kopf, K(0.014), weiss, [x + 0.016, 0.01, -0.255], [0, 0, 0], [1, 1, 1], false);
      teil(t.kopf, K(0.035), M(0xff9fd0), [x * 1.7, -0.11, -0.19], [0, 0, 0], [1, 0.6, 0.4], false);
      teil(t.kopf, C(0.08, 0.08, 0.06, 14), dunkel, [x * 2.6, -0.02, 0], [0, 0, Math.PI / 2]);     // Kopfhörer
      teil(t.kopf, TO(0.06, 0.018, 12), team, [x * 2.95, -0.02, 0], [0, Math.PI / 2, 0], [1, 1, 1], false);
    }
    teil(t.kopf, TO(0.27, 0.022, 20, Math.PI), dunkel, [0, -0.02, 0], [Math.PI / 2, 0, 0], [1, 1, 1], false);   // Bügel hinten
    teil(t.kopf, B(0.38, 0.1, 0.03), M(teamFarbe, { emissive: teamFarbe, emissiveIntensity: 0.7, opacity: 0.55 }), [0, 0.0, -0.275], [0, 0, 0], [1, 1, 1], false);   // Hacker-Visier
    teil(t.kopf, B(0.4, 0.02, 0.04), dunkel, [0, 0.055, -0.275], [0, 0, 0], [1, 1, 1], false);
    teil(t.kopf, TO(0.03, 0.009, 10, Math.PI), M(0x7a2a2a), [0, -0.12, -0.225], [0, 0, Math.PI], [1, 1, 1], false);
    // Tinten-MP
    waffe.position.set(0.2, 1.18, -0.42);
    teil(waffe, B(0.09, 0.12, 0.32), dunkel, [0, 0, -0.02]);
    teil(waffe, C(0.025, 0.025, 0.14, 10), metall, [0, 0.02, -0.24], [Math.PI / 2, 0, 0]);
    teil(waffe, TO(0.032, 0.012, 10), lila, [0, 0.02, -0.31], [0, 0, 0], [1, 1, 1], false);
    teil(waffe, K(0.06), L(0xb070ff, 0.9), [0, 0.11, 0.02], [0, 0, 0], [1, 1, 1], false);           // Tintentank
    teil(waffe, TO(0.06, 0.012, 12), team, [0, 0.11, 0.02], [Math.PI / 2, 0, 0], [1, 1, 1], false);
    teil(waffe, B(0.05, 0.16, 0.06), team, [0, -0.13, -0.08]);
    teil(waffe, B(0.05, 0.13, 0.07), dunkel, [0, -0.11, 0.1], [0.3, 0, 0]);
  } else if (id === 'fee') {
    // 🦋 Fee Flatterflügel: Blumenkranz, wehende Haare, Kleid, große Schmetterlingsflügel, Blumenstab
    const haut = M(0xffe2cc), blau = M(0x9fd8ff), rosa = M(0xffb0d8), kleid = M(0xfff0f6), kleidP = M(0xffc0dc);
    t = mensch({ haut, hose: M(0xffd0e8), hose2: M(0xffd0e8), schuh: M(0xff8ac0), schuhForm: [0.75, 0.5, 1.3], oberteil: kleid, aermel: kleid, unterarm: haut, hand: haut, augen: 0x4aa0d0, brauen: 0xc89ab8 });
    teil(koerper, KE(0.38, 0.6, 16), kleid, [0, 0.88, 0], [0, 0, 0], [1, 1, 0.9]);
    teil(koerper, TO(0.35, 0.035, 20), kleidP, [0, 0.6, 0], [Math.PI / 2, 0, 0], [1, 0.9, 1], false);
    for (let i = 0; i < 8; i++) { const w = i / 8 * Math.PI * 2; teil(koerper, K(0.035), i % 2 ? rosa : L(0xffe066, 0.5), [Math.sin(w) * 0.27, 0.72, Math.cos(w) * 0.24], [0, 0, 0], [1, 1, 0.6], false); }
    teil(koerper, TO(0.24, 0.045, 18), team, [0, 1.0, 0], [Math.PI / 2, 0, 0]);                    // Schärpe
    for (const s of [-1, 1]) teil(koerper, K(0.07), team, [s * 0.07, 1.0, 0.24], [0, 0, 0], [1.4, 0.8, 0.5]);   // Schleife
    // Haare + Blumenkranz
    teil(t.kopf, KAPPE(0.262, 0.5), blau, [0, 0.02, 0.03], [-0.3, 0, 0]);
    for (let i = 0; i < 5; i++) teil(t.kopf, KA(0.06, 0.35), i % 2 ? rosa : blau, [(i - 2) * 0.09, -0.15, 0.17 + (2 - Math.abs(i - 2)) * 0.015], [0.25, 0, (i - 2) * 0.12]);
    for (const x of [-0.21, 0.21]) teil(t.kopf, KA(0.05, 0.28), rosa, [x, -0.15, -0.02], [0, 0, x * 0.5]);
    teil(t.kopf, TO(0.235, 0.015, 22), M(0x5aa05a), [0, 0.17, 0.02], [Math.PI / 2 - 0.25, 0, 0], [1, 1, 1], false);
    const blumen = [0xff6aa8, 0xffffff, 0xffd23f, 0xb48aff, 0xff9a5a, 0xffffff, 0xff6aa8];
    for (let i = 0; i < 7; i++) {
      const w = -Math.PI * 0.75 + i / 6 * Math.PI * 1.5, x = Math.sin(w) * 0.235, z = -Math.cos(w) * 0.235 + 0.02, y = 0.17 + Math.cos(w) * 0.06;
      teil(t.kopf, K(0.045), M(blumen[i]), [x, y, z], [0, 0, 0], [1, 0.55, 1], false);
      teil(t.kopf, K(0.018), M(0xffe066), [x, y + 0.025, z], [0, 0, 0], [1, 1, 1], false);
    }
    // Große Schmetterlingsflügel (Drehpunkt am Rücken)
    const fluegel = [];
    const fM1 = M(0xc8a0ff, { emissive: 0x9a7aff, emissiveIntensity: 0.35, opacity: 0.8, side: THREE.DoubleSide }), fM2 = M(0xff9ad8, { emissive: 0xff6ac0, emissiveIntensity: 0.35, opacity: 0.8, side: THREE.DoubleSide });
    for (const s of [-1, 1]) for (let i = 0; i < 2; i++) {
      const p = new THREE.Group(); p.position.set(s * 0.06, 1.3 - i * 0.14, 0.2); koerper.add(p);
      if (i === 0) {
        teil(p, K(0.3, 18, 10), fM1, [s * 0.28, 0.16, 0], [0, 0, s * 0.5], [1, 0.68, 0.05], false);
        teil(p, K(0.06), L(0xffe066, 0.8), [s * 0.36, 0.22, 0.02], [0, 0, 0], [1, 1, 0.3], false);
        teil(p, K(0.035), L(0x8fe3ff, 0.8), [s * 0.2, 0.12, 0.02], [0, 0, 0], [1, 1, 0.3], false);
      } else {
        teil(p, K(0.2, 18, 10), fM2, [s * 0.17, -0.13, 0], [0, 0, -s * 0.55], [1, 0.62, 0.05], false);
        teil(p, K(0.045), L(0xffffff, 0.6), [s * 0.2, -0.17, 0.02], [0, 0, 0], [1, 1, 0.3], false);
      }
      fluegel.push(p);
    }
    extra.fluegel = fluegel;
    // Zauberstab mit leuchtender Blume
    teil(waffe, C(0.018, 0.026, 0.6, 8), M(0xfff0f6), [0, 0, -0.08], [Math.PI / 2, 0, 0]);
    for (const z of [0.05, -0.12]) teil(waffe, TO(0.03, 0.01, 10), team, [0, 0, z], [0, 0, 0], [1, 1, 1], false);
    const spitze = teil(waffe, K(0.055), L(0xffe066, 1), [0, 0, -0.42], [0, 0, 0], [1, 1, 1], false);
    for (let i = 0; i < 5; i++) teil(spitze, K(0.045), L(0xff8ac0, 0.7), [Math.cos(i * 1.257) * 0.07, Math.sin(i * 1.257) * 0.07, 0.01], [0, 0, i * 1.257], [1, 0.55, 0.5], false);
    extra.spitze = spitze;
  } else if (id === 'koko') {
    // 🐨 Koko Koala: flauschige Ohren, große Nase, Eukalyptus-Stirnband, Ranger-Weste, Betäubungsgewehr
    const grau = M(0x9a9aa6), grauH = M(0xe2e2ea), nase = M(0x2a2830), khaki = M(0xc8b080), holz = M(0x8a5a32), metall = M(0x9aa5b4), blatt = M(0x7ab89a);
    t = mensch({ haut: grau, hose: M(0x7a6a4a), hose2: M(0x7a6a4a), schuh: M(0x5a3d22), oberteil: khaki, aermel: khaki, unterarm: grau, hand: grau, keinKopf: true });
    for (const s of [-1, 1]) {
      teil(koerper, B(0.17, 0.4, 0.06), team, [s * 0.11, 1.17, -0.15], [0, 0, s * 0.05]);          // Ranger-Weste
      teil(koerper, B(0.09, 0.08, 0.03), M(0x5a4a30), [s * 0.11, 1.08, -0.19], [0, 0, 0], [1, 1, 1], false);
    }
    teil(koerper, B(0.42, 0.42, 0.05), team, [0, 1.17, 0.16]);
    teil(koerper, K(0.03), M(0xe0b040), [-0.11, 1.28, -0.19], [0, 0, 0], [1, 1, 0.5], false);       // Abzeichen
    teil(koerper, C(0.24, 0.24, 0.06), M(0x5a3d22), [0, 0.97, 0]);
    // Kopf
    teil(t.kopf, K(0.27, 22, 16), grau, [0, 0, 0], [0, 0, 0], [1.08, 0.95, 0.95]);
    teil(t.kopf, K(0.08), grauH, [0, -0.15, -0.17], [0, 0, 0], [1.2, 0.6, 0.7], false);              // helles Kinn
    teil(t.kopf, K(0.075), nase, [0, -0.04, -0.25], [0, 0, 0], [0.9, 1.2, 0.8]);                    // große Nase
    teil(t.kopf, K(0.016), weiss, [0.02, 0.0, -0.31], [0, 0, 0], [1, 1, 1], false);
    teil(t.kopf, TO(0.03, 0.009, 10, Math.PI), M(0x7a2a2a), [0, -0.15, -0.23], [0, 0, Math.PI], [1, 1, 1], false);
    for (const x of [-0.11, 0.11]) {
      teil(t.kopf, K(0.14), grau, [x * 2.45, 0.13, 0.02], [0, 0, 0], [1, 1, 0.55]);                   // große Flausch-Ohren
      teil(t.kopf, K(0.09), grauH, [x * 2.45, 0.13, -0.035], [0, 0, 0], [1, 1, 0.4], false);
      teil(t.kopf, K(0.05), grauH, [x * 3.25, 0.09, -0.02], [0, 0, 0], [1, 1, 0.8], false);
      teil(t.kopf, K(0.04), weiss, [x, 0.06, -0.22], [0, 0, 0], [1, 1.1, 0.6], false);
      teil(t.kopf, K(0.026), schwarz, [x, 0.055, -0.245], [0, 0, 0], [1, 1.1, 0.5], false);
      teil(t.kopf, K(0.009), weiss, [x + 0.01, 0.07, -0.258], [0, 0, 0], [1, 1, 1], false);
      teil(t.kopf, K(0.035), M(0xff9fb0), [x * 1.5, -0.08, -0.2], [0, 0, 0], [1, 0.6, 0.4], false);
    }
    teil(t.kopf, TO(0.258, 0.022, 24), M(0x3f7a4a), [0, 0.12, 0], [Math.PI / 2 + 0.15, 0, 0], [1, 1, 1], false);   // Stirnband
    for (let i = 0; i < 4; i++) teil(t.kopf, K(0.06), blatt, [-0.14 + i * 0.09, 0.24 + (i % 2) * 0.02, -0.06 + i * 0.02], [0.2, 0, (i - 1.5) * 0.3], [0.45, 1.5, 0.15]);   // Eukalyptus
    // Langes Betäubungsgewehr
    waffe.position.set(0.22, 1.15, -0.42);
    teil(waffe, B(0.08, 0.14, 0.32), holz, [0, -0.03, 0.26], [0.1, 0, 0]);
    teil(waffe, B(0.08, 0.1, 0.36), holz, [0, 0, -0.06]);
    teil(waffe, C(0.025, 0.025, 0.6, 10), metall, [0, 0.02, -0.52], [Math.PI / 2, 0, 0]);
    teil(waffe, C(0.045, 0.045, 0.12, 10), L(0x6aff8a, 0.9), [0, 0.02, -0.28], [Math.PI / 2, 0, 0], [1, 1, 1], false);   // Pfeil-Kammer
    teil(waffe, C(0.03, 0.03, 0.24, 10), dunkel, [0, 0.11, -0.06], [Math.PI / 2, 0, 0]);             // Zielfernrohr
    teil(waffe, C(0.026, 0.026, 0.01, 10), L(0x8fe3ff, 0.6), [0, 0.11, -0.185], [Math.PI / 2, 0, 0], [1, 1, 1], false);
    teil(waffe, B(0.085, 0.04, 0.12), team, [0, 0.06, 0.12], [0, 0, 0], [1, 1, 1], false);
    teil(waffe, B(0.05, 0.13, 0.06), holz, [0, -0.11, 0.05], [0.3, 0, 0]);
  } else if (id === 'spinella') {
    // 🕷️ Spinella Spinne: elegante Scharfschützin, lila Haut, 4 Spinnenbeine am Rücken, 6 Glanzaugen, Netz-Zielfernrohr
    const haut = M(0x8a5ac0), anzug = M(0x2e1f48), anzugH = M(0x4a3270), silber = M(0xc8c8d8), haar = M(0x24163a), glanz = M(0x1c1a22), bein = M(0x3a2458);
    t = mensch({ haut, hose: anzug, hose2: anzug, schuh: glanz, schuhForm: [0.75, 0.55, 1.5], schuhStreifen: team, oberteil: anzug, schulter: anzugH, aermel: anzug, unterarm: anzug, hand: haut, keinKopf: true });
    teil(koerper, B(0.03, 0.42, 0.02), team, [0, 1.16, -0.163], [0, 0, 0], [1, 1, 1], false);       // Teamstreifen vorne
    for (const s of [-1, 1]) teil(koerper, B(0.02, 0.4, 0.02), silber, [s * 0.11, 1.15, -0.15], [0, 0, s * 0.12], [1, 1, 1], false);   // Silbernähte
    teil(koerper, KE(0.045, 0.07, 8), teamL, [0, 1.285, -0.175], [Math.PI, 0, 0], [1, 1, 0.4], false);   // Sanduhr-Abzeichen
    teil(koerper, KE(0.045, 0.07, 8), teamL, [0, 1.215, -0.175], [0, 0, 0], [1, 1, 0.4], false);
    teil(koerper, C(0.235, 0.235, 0.05), silber, [0, 0.98, 0]);                                       // Gürtel
    teil(koerper, C(0.04, 0.04, 0.02, 6), team, [0, 0.98, -0.235], [Math.PI / 2, 0, 0], [1, 1, 1], false);
    teil(koerper, TO(0.13, 0.03, 14), anzugH, [0, 1.42, 0], [Math.PI / 2, 0, 0]);                    // Stehkragen
    for (const a of [t.armL, t.armR]) teil(a, TO(0.062, 0.012, 12), silber, [0, -0.3, 0], [Math.PI / 2, 0, 0], [1, 1, 1], false);
    // Kleiner Spinnen-Rucksack (Hinterleib) mit Teamfleck
    teil(koerper, K(0.17), anzugH, [0, 1.12, 0.27], [0, 0, 0], [0.95, 1.15, 0.8]);
    teil(koerper, K(0.06), team, [0, 1.16, 0.4], [0, 0, 0], [1, 1.3, 0.4], false);
    // 4 dünne Spinnenbeine mit Gelenk (2 pro Seite, nach oben/hinten)
    const spinnenbeine = [];
    for (const s of [-1, 1]) for (let i = 0; i < 2; i++) {
      const p = new THREE.Group(); p.position.set(s * 0.1, 1.28 - i * 0.14, 0.3); p.rotation.set(0.55 + i * 0.25, 0, -s * (0.75 + i * 0.55)); koerper.add(p);
      teil(p, K(0.035), bein, [0, 0, 0]);
      teil(p, C(0.024, 0.018, 0.36, 8), bein, [0, 0.18, 0]);
      const knie = new THREE.Group(); knie.position.set(0, 0.36, 0); knie.rotation.z = -s * 1.7; p.add(knie);
      teil(knie, K(0.03), team, [0, 0, 0]);
      teil(knie, C(0.018, 0.007, 0.42, 8), bein, [0, 0.21, 0]);
      teil(knie, KE(0.012, 0.06, 6), silber, [0, 0.45, 0], [0, 0, 0], [1, 1, 1], false);
      spinnenbeine.push(p);
    }
    extra.spinnenbeine = spinnenbeine;
    // Kopf
    teil(t.kopf, K(0.24, 22, 16), haut, [0, 0, 0], [0, 0, 0], [1.03, 1.02, 1]);
    teil(t.kopf, KAPPE(0.255, 0.45), haar, [0, 0.02, 0.03], [-0.4, 0, 0]);                          // glatte Haare
    teil(t.kopf, K(0.11), haar, [0, 0.2, 0.17]);                                                     // Dutt
    teil(t.kopf, TO(0.09, 0.018, 14), team, [0, 0.2, 0.17], [0.6, 0, 0], [1, 1, 1], false);
    teil(t.kopf, KA(0.05, 0.3), haar, [0, -0.08, 0.27], [0.3, 0, 0]);                               // Zopf
    for (const x of [-0.09, 0.09]) {
      teil(t.kopf, K(0.06), glanz, [x, 0.02, -0.19], [0, 0, 0], [1, 1.25, 0.6], false);              // große Glanzaugen
      teil(t.kopf, K(0.022), weiss, [x + 0.022, 0.055, -0.226], [0, 0, 0], [1, 1, 1], false);
      teil(t.kopf, K(0.011), weiss, [x - 0.02, -0.01, -0.228], [0, 0, 0], [1, 1, 1], false);
      teil(t.kopf, K(0.008), L(0xd08aff, 0.6), [x, 0.0, -0.232], [0, 0, 0], [1, 1, 1], false);
      for (let w = 0; w < 3; w++) teil(t.kopf, B(0.008, 0.035, 0.008), glanz, [x + Math.sign(x) * (0.02 + w * 0.018), 0.095 - w * 0.006, -0.19], [0, 0, -Math.sign(x) * (0.4 + w * 0.3)], [1, 1, 1], false);   // Wimpern
      teil(t.kopf, K(0.035), M(0xff8ad8, { opacity: 0.5 }), [x * 1.65, -0.07, -0.19], [0, 0, 0], [1, 0.6, 0.4], false);
    }
    for (const [x, y] of [[-0.12, 0.13], [-0.045, 0.155], [0.045, 0.155], [0.12, 0.13]]) {           // 4 kleine Extra-Augen
      teil(t.kopf, K(0.022), glanz, [x, y, -Math.sqrt(0.24 * 0.24 - x * x - y * y) - 0.004], [0, 0, 0], [1, 1, 0.6], false);
      teil(t.kopf, K(0.007), weiss, [x + 0.006, y + 0.007, -Math.sqrt(0.24 * 0.24 - x * x - y * y) - 0.02], [0, 0, 0], [1, 1, 1], false);
    }
    teil(t.kopf, TO(0.035, 0.01, 10, Math.PI), M(0x5a1a5a), [0, -0.1, -0.215], [0, 0, Math.PI], [1, 1, 1], false);   // Lächeln
    for (const x of [-0.018, 0.018]) teil(t.kopf, KE(0.008, 0.025, 5), weiss, [x, -0.14, -0.205], [Math.PI, 0, 0], [1, 1, 1], false);   // Mini-Kieferklauen
    // Langes Scharfschützengewehr mit großem Netz-Zielfernrohr
    waffe.position.set(0.2, 1.18, -0.42);
    teil(waffe, B(0.07, 0.13, 0.3), anzugH, [0, -0.03, 0.26], [0.1, 0, 0]);                          // Schaft
    teil(waffe, B(0.08, 0.1, 0.42), glanz, [0, 0, -0.08]);
    teil(waffe, C(0.022, 0.022, 0.8, 10), silber, [0, 0.01, -0.68], [Math.PI / 2, 0, 0]);
    teil(waffe, C(0.035, 0.03, 0.1, 10), glanz, [0, 0.01, -1.1], [Math.PI / 2, 0, 0]);               // Mündung
    teil(waffe, B(0.085, 0.03, 0.2), team, [0, 0.055, 0.0], [0, 0, 0], [1, 1, 1], false);
    teil(waffe, B(0.05, 0.14, 0.07), glanz, [0, -0.12, 0.06], [0.3, 0, 0]);
    teil(waffe, B(0.04, 0.1, 0.06), anzugH, [0, -0.09, -0.12]);                                      // Magazin
    teil(waffe, C(0.055, 0.055, 0.34, 14), anzugH, [0, 0.13, -0.08], [Math.PI / 2, 0, 0]);           // Zielfernrohr
    teil(waffe, C(0.07, 0.055, 0.06, 14), glanz, [0, 0.13, -0.27], [Math.PI / 2, 0, 0]);
    teil(waffe, C(0.06, 0.06, 0.01, 14), L(0xd08aff, 0.7), [0, 0.13, -0.302], [Math.PI / 2, 0, 0], [1, 1, 1], false);
    for (let i = 0; i < 4; i++) teil(waffe, B(0.11, 0.004, 0.004), weiss, [0, 0.13, -0.31], [0, 0, i * Math.PI / 4], [1, 1, 1], false);   // Netzmuster
    for (const r of [0.02, 0.04]) teil(waffe, TO(r, 0.003, 12), weiss, [0, 0.13, -0.31], [0, 0, 0], [1, 1, 1], false);
    for (const z of [0.0, -0.16]) teil(waffe, B(0.03, 0.05, 0.03), glanz, [0, 0.07, z], [0, 0, 0], [1, 1, 1], false);
  } else if (id === 'schildi') {
    // 🐢 Schildi Schildkröte: dicker Panzer mit Sechseck-Platten, Schutzbrille auf der Stirn, Gewehr + Minigun
    const gruen = M(0x6aa84a), gruenD = M(0x4a8034), bauch = M(0xe8d890), panzer = M(0x5a6a2e), platte = M(0x8a9a48), metall = M(0x9aa5b4), metallD = M(0x5a6270), gold = M(0xe0b040);
    t = mensch({ haut: gruen, hose: M(0x5a5a40), hose2: gruen, schuh: gruenD, schuhForm: [1.15, 0.6, 1.4], oberteil: gruen, schulter: gruen, aermel: gruen, unterarm: metall, hand: gruen, keinKopf: true });
    teil(koerper, K(0.34, 22, 16), gruen, [0, 1.1, 0], [0, 0, 0], [1.12, 1.12, 0.95]);
    teil(koerper, K(0.29, 20, 14), bauch, [0, 1.08, -0.14], [0, 0, 0], [1.05, 1.15, 0.6]);           // Bauchpanzer
    for (const y of [0.96, 1.1, 1.24]) teil(koerper, B(0.36, 0.015, 0.02), M(0xc0b070), [0, y, -0.315 + Math.abs(y - 1.1) * 0.25], [0, 0, 0], [1, 1, 1], false);
    teil(koerper, B(0.015, 0.4, 0.02), M(0xc0b070), [0, 1.1, -0.32], [0, 0, 0], [1, 1, 1], false);
    // Großer Rückenpanzer (Halbkugel nach hinten) mit Teamrand
    teil(koerper, HALB(0.4), panzer, [0, 1.12, 0.06], [Math.PI / 2, 0, 0], [1.05, 1.18, 0.75]);
    teil(koerper, TO(0.4, 0.045, 24), team, [0, 1.12, 0.06], [0, 0, 0], [1.05, 1.18, 1]);
    const plattenRichtungen = [[0, 0, 1]];
    for (let i = 0; i < 6; i++) { const w = i / 6 * Math.PI * 2; plattenRichtungen.push([Math.cos(w) * 0.72, Math.sin(w) * 0.72, 0.69]); }
    for (const [dx, dy, dz] of plattenRichtungen) {
      const m = teil(koerper, C(0.1, 0.1, 0.03, 6), platte, [dx * 0.42, 1.12 + dy * 0.47, 0.06 + dz * 0.31]);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / 1.05, dy / 1.18, dz / 0.75).normalize());
    }
    teil(koerper, KE(0.06, 0.16, 8), gruen, [0, 0.82, 0.25], [Math.PI / 2 + 0.6, 0, 0]);             // Schwänzchen
    // Munitionsgurt quer über die Brust
    teil(koerper, B(0.08, 0.78, 0.04), M(0x6b4a2b), [0, 1.13, -0.33], [0, 0, 0.75]);
    for (let i = 0; i < 6; i++) teil(koerper, C(0.016, 0.016, 0.07, 6), gold, [-0.2 + i * 0.08, 0.93 + i * 0.08 - 0.0, -0.36], [0, 0, 0.75], [1, 1, 1], false);
    teil(koerper, C(0.4, 0.4, 0.07, 20), M(0x5a4a30), [0, 0.86, 0]);                                // Gürtel
    teil(koerper, B(0.12, 0.08, 0.04), team, [0, 0.86, -0.41], [0, 0, 0], [1, 1, 1], false);
    for (const a of [t.armL, t.armR]) {
      teil(a, HALB(0.13), metallD, [0, 0.02, 0], [0, 0, 0], [1, 0.9, 1]);                          // Schulterschutz
      teil(a, TO(0.07, 0.015, 12), team, [0, -0.34, 0], [Math.PI / 2, 0, 0], [1, 1, 1], false);
      teil(a, B(0.13, 0.14, 0.13), metallD, [0, -0.42, 0]);                                         // Robo-Unterarm
    }
    // Kopf
    teil(t.kopf, K(0.26, 22, 16), gruen, [0, 0, 0], [0, 0, 0], [1.05, 0.95, 1.05]);
    teil(t.kopf, K(0.15), M(0x8ac86a), [0, -0.09, -0.17], [0, 0, 0], [1.15, 0.75, 0.75]);           // Schnabel-Maul
    for (const x of [-0.03, 0.03]) teil(t.kopf, K(0.012), schwarz, [x, -0.04, -0.27], [0, 0, 0], [1, 1, 1], false);
    teil(t.kopf, TO(0.06, 0.012, 12, Math.PI), M(0x3a5a2a), [0, -0.1, -0.27], [0.2, 0, Math.PI], [1, 1, 1], false);
    for (const x of [-0.1, 0.1]) {
      teil(t.kopf, K(0.05), weiss, [x, 0.04, -0.21], [0, 0, 0], [1, 1.15, 0.6], false);
      teil(t.kopf, K(0.032), M(0x6a3a1a), [x, 0.035, -0.237], [0, 0, 0], [1, 1.15, 0.5], false);
      teil(t.kopf, K(0.017), schwarz, [x, 0.035, -0.252], [0, 0, 0], [1, 1.1, 0.5], false);
      teil(t.kopf, K(0.009), weiss, [x + 0.012, 0.052, -0.258], [0, 0, 0], [1, 1, 1], false);
      teil(t.kopf, B(0.08, 0.02, 0.02), M(0x2a4a1a), [x, 0.11, -0.22], [0, 0, x > 0 ? -0.15 : 0.15], [1, 1, 1], false);
      teil(t.kopf, C(0.06, 0.06, 0.05, 14), metallD, [x, 0.18, -0.2], [Math.PI / 2 - 0.7, 0, 0]);   // Schutzbrille auf der Stirn
      teil(t.kopf, C(0.048, 0.048, 0.055, 14), L(0xffb040, 0.5), [x, 0.182, -0.202], [Math.PI / 2 - 0.7, 0, 0], [1, 1, 1], false);
    }
    teil(t.kopf, TO(0.265, 0.022, 24), team, [0, 0.14, 0.02], [Math.PI / 2 + 0.35, 0, 0], [1, 1, 1], false);   // Brillenband
    // Waffe: normales Gewehr (extra.gewehr) + versteckte Minigun (extra.minigun, Läufe drehen: extra.laeufe)
    waffe.position.set(0.24, 1.12, -0.45);
    const gewehr = new THREE.Group(); waffe.add(gewehr);
    teil(gewehr, B(0.14, 0.16, 0.44), metallD, [0, 0, 0]);
    teil(gewehr, B(0.1, 0.14, 0.22), panzer, [0, -0.03, 0.3], [0.1, 0, 0]);
    teil(gewehr, C(0.04, 0.04, 0.4, 12), metall, [0, 0.02, -0.4], [Math.PI / 2, 0, 0]);
    teil(gewehr, B(0.1, 0.08, 0.1), metallD, [0, 0.02, -0.6]);                                      // Mündungsbremse
    teil(gewehr, B(0.08, 0.18, 0.1), panzer, [0, -0.15, -0.08], [-0.15, 0, 0]);                     // Magazin
    teil(gewehr, B(0.06, 0.14, 0.07), dunkel, [0, -0.13, 0.12], [0.3, 0, 0]);
    teil(gewehr, B(0.145, 0.05, 0.2), team, [0, 0.07, 0.02], [0, 0, 0], [1, 1, 1], false);
    teil(gewehr, C(0.03, 0.03, 0.14, 10), dunkel, [0, 0.13, -0.05], [Math.PI / 2, 0, 0]);
    teil(gewehr, C(0.025, 0.025, 0.01, 10), L(0xffb040, 0.6), [0, 0.13, -0.125], [Math.PI / 2, 0, 0], [1, 1, 1], false);
    const minigun = new THREE.Group(); minigun.visible = false; waffe.add(minigun);
    teil(minigun, C(0.15, 0.15, 0.34, 16), metallD, [0, 0, 0.08], [Math.PI / 2, 0, 0]);
    teil(minigun, TO(0.15, 0.03, 16), team, [0, 0, -0.08], [0, 0, 0], [1, 1, 1], false);
    teil(minigun, C(0.1, 0.1, 0.2, 14), panzer, [0.2, -0.04, 0.1], [Math.PI / 2, 0, 0]);             // Munitionstrommel
    teil(minigun, B(0.05, 0.05, 0.2), gold, [0.12, -0.02, 0.1], [0, 0, 0], [1, 1, 1], false);
    teil(minigun, B(0.06, 0.06, 0.26), dunkel, [0, 0.18, 0.1]);                                     // Tragegriff
    teil(minigun, B(0.06, 0.16, 0.07), dunkel, [0, -0.18, 0.18], [0.3, 0, 0]);
    const laeufe = new THREE.Group(); laeufe.position.set(0, 0, -0.1); minigun.add(laeufe);
    for (let i = 0; i < 6; i++) { const w = i / 6 * Math.PI * 2; teil(laeufe, C(0.026, 0.026, 0.6, 8), metall, [Math.cos(w) * 0.075, Math.sin(w) * 0.075, -0.3], [Math.PI / 2, 0, 0]); }
    teil(laeufe, C(0.03, 0.03, 0.62, 8), dunkel, [0, 0, -0.3], [Math.PI / 2, 0, 0]);
    for (const z of [-0.2, -0.56]) teil(laeufe, C(0.115, 0.115, 0.04, 14), metallD, [0, 0, z], [Math.PI / 2, 0, 0]);
    extra.gewehr = gewehr; extra.minigun = minigun; extra.laeufe = laeufe;
  } else if (id === 'hasi') {
    // 🐰 Hasi Hoppel: kleiner Hase im Pilotenanzug – steuert eine dicke Roboter-Rüstung (extra.mechTeile)
    const fell = M(0xf6f2f6), rosa = M(0xffb0c8), anzugF = M(0x7ab0e0), anzugD = M(0x4a7ab0), metall = M(0xc8d0dc), metallD = M(0x6a7484), glas = M(0xbfefff, { opacity: 0.28, depthWrite: false }), blau = L(0x46e6ff, 1);
    t = mensch({ haut: fell, hose: anzugF, hose2: anzugF, schuh: anzugD, oberteil: anzugF, schulter: anzugF, aermel: anzugF, unterarm: anzugF, hand: fell, keinKopf: true, augen: 0xd04a7a });
    // Pilotenanzug-Details (bleiben auch ohne Rüstung)
    teil(koerper, B(0.03, 0.4, 0.02), anzugD, [0, 1.16, -0.163], [0, 0, 0], [1, 1, 1], false);
    teil(koerper, TO(0.13, 0.04, 14), team, [0, 1.42, 0], [Math.PI / 2, 0, 0]);                      // Teamschal
    teil(koerper, B(0.1, 0.06, 0.02), team, [-0.1, 1.28, -0.16], [0, 0, 0], [1, 1, 1], false);       // Abzeichen
    teil(koerper, C(0.235, 0.235, 0.05), anzugD, [0, 0.98, 0]);
    teil(koerper, K(0.07), fell, [0, 0.9, 0.2]);                                                     // Puschelschwanz
    for (const a of [t.armL, t.armR]) teil(a, TO(0.062, 0.014, 12), anzugD, [0, -0.46, 0], [Math.PI / 2, 0, 0], [1, 1, 1], false);
    // Kopf
    teil(t.kopf, K(0.24, 22, 16), fell, [0, 0, 0], [0, 0, 0], [1.05, 1, 1]);
    for (const x of [-0.05, 0.05]) teil(t.kopf, K(0.06), fell, [x, -0.08, -0.19], [0, 0, 0], [1, 0.8, 0.8]);   // Pausbäckchen
    teil(t.kopf, K(0.025), M(0xff7aa0), [0, -0.04, -0.245], [0, 0, 0], [1.3, 0.9, 0.8], false);      // Näschen
    teil(t.kopf, B(0.04, 0.04, 0.01), weiss, [0, -0.135, -0.22], [0, 0, 0], [1, 1, 1], false);      // Hasenzähne
    teil(t.kopf, B(0.002, 0.04, 0.012), M(0xd0d0d0), [0, -0.135, -0.222], [0, 0, 0], [1, 1, 1], false);
    for (const x of [-0.09, 0.09]) {
      const sx = Math.sign(x);
      teil(t.kopf, K(0.058), weiss, [x, 0.03, -0.198], [0, 0, 0], [1, 1.25, 0.6], false);
      teil(t.kopf, K(0.038), M(0xd04a7a), [x, 0.022, -0.226], [0, 0, 0], [1, 1.2, 0.5], false);
      teil(t.kopf, K(0.02), schwarz, [x, 0.022, -0.243], [0, 0, 0], [1, 1.2, 0.5], false);
      teil(t.kopf, K(0.01), weiss, [x + 0.012, 0.045, -0.25], [0, 0, 0], [1, 1, 1], false);
      teil(t.kopf, K(0.035), M(0xff8a9a, { opacity: 0.55 }), [x * 1.65, -0.06, -0.19], [0, 0, 0], [1, 0.6, 0.3], false);
      teil(t.kopf, KA(0.06, 0.3), fell, [sx * 0.08, 0.38, 0.02], [0, 0, -sx * 0.12]);              // lange Ohren
      teil(t.kopf, KA(0.035, 0.26), rosa, [sx * 0.082, 0.38, -0.03], [0, 0, -sx * 0.12], [1, 1, 0.4], false);
      for (const w of [-0.2, 0.2]) teil(t.kopf, C(0.003, 0.003, 0.12, 4), M(0xc0b0b8), [sx * 0.11, -0.06 + w * 0.05, -0.22], [0, 0, Math.PI / 2 + w * sx], [1, 1, 1], false);   // Schnurrhaare
    }
    teil(t.kopf, TO(0.032, 0.009, 10, Math.PI), M(0x7a2a2a), [0, -0.105, -0.218], [0, 0, Math.PI], [1, 1, 1], false);
    teil(t.kopf, C(0.006, 0.006, 0.14, 5), dunkel, [0.2, -0.05, -0.12], [Math.PI / 2, 0.5, 0], [1, 1, 1], false);   // Pilotenmikro
    teil(t.kopf, K(0.02), team, [0.17, -0.08, -0.19], [0, 0, 0], [1, 1, 1], false);
    // ===== ROBOTER-RÜSTUNG (alles hier landet in extra.mechTeile) =====
    const mechTeile = [];
    const p = (el, geo, mat, pos, r = [0, 0, 0], s = [1, 1, 1], u = true) => { const m = teil(el, geo, mat, pos, r, s, u); mechTeile.push(m); return m; };
    p(t.kopf, K(0.36, 22, 16), glas, [0, 0.14, 0], [0, 0, 0], [1, 1.45, 1], false);                 // Glaskuppel
    p(t.kopf, TO(0.3, 0.04, 22), metallD, [0, -0.2, 0], [Math.PI / 2, 0, 0]);                        // Kuppelring
    p(t.kopf, K(0.03), L(0xff5a5a, 1), [0, 0.67, 0], [0, 0, 0], [1, 1, 1], false);                  // Antennenlicht
    p(koerper, B(0.66, 0.56, 0.5), metall, [0, 1.17, 0.0]);                                          // Rumpfpanzer
    p(koerper, B(0.34, 0.22, 0.04), team, [0, 1.22, -0.26]);                                         // Brustplatte in Teamfarbe
    for (const x of [-0.1, 0, 0.1]) p(koerper, K(0.025), blau, [x, 1.05, -0.26], [0, 0, 0], [1, 1, 0.5], false);
    p(koerper, B(0.56, 0.16, 0.44), metallD, [0, 0.88, 0]);                                          // Hüftpanzer
    p(koerper, B(0.4, 0.06, 0.06), team, [0, 1.44, -0.22]);
    for (const x of [-0.16, 0.16]) {                                                                 // Rücken-Düsen
      p(koerper, C(0.07, 0.09, 0.26, 12), metallD, [x, 1.15, 0.33]);
      p(koerper, C(0.06, 0.06, 0.02, 12), L(0x8fe3ff, 1.2), [x, 1.01, 0.33], [0, 0, 0], [1, 1, 1], false);
    }
    for (const a of [t.armL, t.armR]) {
      p(a, B(0.3, 0.2, 0.32), metall, [0, 0.04, 0]);                                                 // dicke Schulterpolster
      p(a, B(0.31, 0.05, 0.33), team, [0, 0.16, 0]);
      p(a, B(0.17, 0.2, 0.17), metallD, [0, -0.15, 0]);
      p(a, C(0.11, 0.11, 0.3, 12), metall, [0, -0.44, 0]);                                          // Unterarm-Kanone
      p(a, TO(0.095, 0.02, 14), blau, [0, -0.6, 0], [Math.PI / 2, 0, 0], [1, 1, 1], false);
    }
    for (const b of [t.beinL, t.beinR]) {
      p(b, B(0.22, 0.26, 0.24), metallD, [0, -0.19, 0]);                                             // Oberschenkel
      p(b, B(0.21, 0.3, 0.25), metall, [0, -0.5, 0]);                                                // Schienbein
      p(b, B(0.1, 0.06, 0.02), team, [0, -0.45, -0.13]);
      p(b, B(0.27, 0.15, 0.4), metallD, [0, -0.74, -0.05]);                                          // Stiefel
    }
    extra.mechTeile = mechTeile;
    // Zwillings-Fusionskanone
    waffe.position.set(0.26, 1.12, -0.45);
    teil(waffe, B(0.32, 0.16, 0.26), metallD, [0, 0, 0.08]);
    for (const x of [-0.09, 0.09]) {
      teil(waffe, C(0.075, 0.09, 0.3, 14), metall, [x, 0, -0.18], [Math.PI / 2, 0, 0]);
      teil(waffe, TO(0.085, 0.018, 14), team, [x, 0, -0.08], [0, 0, 0], [1, 1, 1], false);
      teil(waffe, C(0.06, 0.06, 0.02, 14), L(0x8fe3ff, 1.2), [x, 0, -0.335], [Math.PI / 2, 0, 0], [1, 1, 1], false);
    }
    teil(waffe, B(0.06, 0.14, 0.08), dunkel, [0, -0.14, 0.12], [0.3, 0, 0]);
  } else if (id === 'lola') {
    // 🦙 Lola Lama: Cowgirl mit Hut, Poncho, Wollkragen, Bananenohren und Unterhebel-Gewehr
    const wolle = M(0xf2e6c8), wolleD = M(0xd8c49a), huf = M(0x5a4030), poncho = M(0xc0603a), ponchoD = M(0x8a3a24), hut = M(0x8a5a32), hutD = M(0x6b4226), holz = M(0x9a6236), metall = M(0x6a6a78);
    t = mensch({ haut: wolle, hose: M(0x4a6a9a), hose2: M(0x4a6a9a), schuh: M(0x7a4a28), schuhForm: [0.85, 0.6, 1.5], oberteil: M(0xfff4dc), schulter: wolle, aermel: M(0xfff4dc), unterarm: wolle, hand: huf, keinKopf: true, augen: 0x7a4a1a });
    t.kopf.position.y = 1.74;                                                                        // langer Lama-Hals
    teil(koerper, KA(0.1, 0.18), wolle, [0, 1.57, 0], [0, 0, 0], [1, 1, 1], false);
    // Poncho mit Teamstreifen + Fransen
    teil(koerper, KE(0.44, 0.48, 18), poncho, [0, 1.2, 0], [0, 0, 0], [1, 1, 0.82]);
    teil(koerper, TO(0.33, 0.03, 22), team, [0, 1.1, 0], [Math.PI / 2, 0, 0], [1, 0.82, 1], false);
    teil(koerper, TO(0.25, 0.02, 22), ponchoD, [0, 1.2, 0], [Math.PI / 2, 0, 0], [1, 0.82, 1], false);
    for (let i = 0; i < 12; i++) { const w = i / 12 * Math.PI * 2; teil(koerper, KE(0.025, 0.08, 5), ponchoD, [Math.sin(w) * 0.42, 0.93, Math.cos(w) * 0.345], [Math.PI, 0, 0], [1, 1, 1], false); }
    teil(koerper, C(0.235, 0.235, 0.06), M(0x6b4226), [0, 0.92, 0]);                                // Gürtel
    teil(koerper, B(0.12, 0.08, 0.04), M(0xe0b040), [0, 0.92, -0.235], [0, 0, 0], [1, 1, 1], false);
    teil(koerper, B(0.1, 0.16, 0.08), M(0x6b4226), [0.25, 0.86, 0.02]);                              // Patronentasche
    // Flauschiger Wollkragen
    for (let i = 0; i < 9; i++) { const w = i / 9 * Math.PI * 2; teil(koerper, K(0.075), wolle, [Math.sin(w) * 0.13, 1.47 + (i % 2) * 0.03, Math.cos(w) * 0.12]); }
    teil(koerper, K(0.06), wolle, [0, 0.9, 0.25]);                                                    // Wollschwänzchen
    // Kopf
    teil(t.kopf, K(0.22, 22, 16), wolle, [0, 0, 0], [0, 0, 0], [0.95, 1.05, 1.05]);
    teil(t.kopf, K(0.13), M(0xfff4dc), [0, -0.08, -0.2], [0, 0, 0], [1.05, 0.85, 1.1]);              // Schnauze
    for (const x of [-0.04, 0.04]) teil(t.kopf, K(0.014), huf, [x, -0.04, -0.335], [0, 0, 0], [1.3, 0.8, 0.6], false);
    teil(t.kopf, B(0.008, 0.04, 0.01), huf, [0, -0.1, -0.335], [0, 0, 0], [1, 1, 1], false);        // Lama-Spaltlippe
    teil(t.kopf, TO(0.035, 0.009, 10, Math.PI), M(0x7a2a2a), [0, -0.13, -0.3], [0.3, 0, Math.PI], [1, 1, 1], false);
    for (let i = 0; i < 5; i++) teil(t.kopf, K(0.06), wolle, [(i - 2) * 0.05, 0.2 + (i % 2) * 0.03, -0.08 + Math.abs(i - 2) * 0.02]);   // Wollschopf
    for (const x of [-0.09, 0.09]) {
      const sx = Math.sign(x);
      teil(t.kopf, K(0.055), weiss, [x, 0.03, -0.18], [0, 0, 0], [1, 1.2, 0.6], false);
      teil(t.kopf, K(0.036), M(0x7a4a1a), [x, 0.024, -0.205], [0, 0, 0], [1, 1.2, 0.5], false);
      teil(t.kopf, K(0.019), schwarz, [x, 0.024, -0.221], [0, 0, 0], [1, 1.2, 0.5], false);
      teil(t.kopf, K(0.009), weiss, [x + 0.011, 0.043, -0.228], [0, 0, 0], [1, 1, 1], false);
      teil(t.kopf, B(0.075, 0.03, 0.02), wolleD, [x, 0.075, -0.19], [0, 0, sx * -0.25], [1, 1, 1], false);   // halb geschlossene Lider (cool)
      for (let w = 0; w < 2; w++) teil(t.kopf, B(0.008, 0.03, 0.008), schwarz, [x + sx * (0.035 + w * 0.012), 0.06, -0.19], [0, 0, -sx * (0.6 + w * 0.3)], [1, 1, 1], false);   // Wimpern
      teil(t.kopf, K(0.03), M(0xff9fb0, { opacity: 0.55 }), [x * 1.5, -0.05, -0.17], [0, 0, 0], [1, 0.6, 0.3], false);
      // Bananenohren: unten gerade, oben nach innen gebogen
      const ohr = new THREE.Group(); ohr.position.set(sx * 0.15, 0.1, 0.03); ohr.rotation.z = -sx * 1.0; t.kopf.add(ohr);
      teil(ohr, KA(0.045, 0.12), wolle, [0, 0.08, 0]);
      teil(ohr, KA(0.04, 0.1), wolle, [-sx * Math.sin(0.6) * 0.07, 0.18 + Math.cos(0.6) * 0.06, 0], [0, 0, sx * 0.6]);
      teil(ohr, KA(0.025, 0.12), wolleD, [0, 0.1, -0.03], [0, 0, 0], [1, 1, 0.4], false);
    }
    // Cowboyhut mit Teamband
    teil(t.kopf, C(0.3, 0.3, 0.02, 22), hut, [0, 0.26, 0.02], [-0.12, 0, 0]);
    teil(t.kopf, TO(0.3, 0.02, 22), hutD, [0, 0.27, 0.02], [Math.PI / 2 - 0.12, 0, 0], [1, 1, 1], false);
    teil(t.kopf, C(0.14, 0.17, 0.18, 16), hut, [0, 0.36, 0.03], [-0.12, 0, 0]);
    teil(t.kopf, C(0.172, 0.172, 0.04, 16), team, [0, 0.3, 0.025], [-0.12, 0, 0], [1, 1, 1], false);
    teil(t.kopf, B(0.2, 0.02, 0.2), hutD, [0, 0.45, 0.04], [-0.12, 0, 0], [1, 1, 1], false);         // Delle oben
    teil(t.kopf, C(0.03, 0.03, 0.01, 5), M(0xe0b040), [0, 0.31, -0.15], [Math.PI / 2 - 0.12, 0, 0], [1, 1, 1], false);   // Sheriffsternchen
    // Langes Unterhebel-Gewehr (Holz + Metall)
    waffe.position.set(0.2, 1.15, -0.42);
    teil(waffe, B(0.07, 0.13, 0.3), holz, [0, -0.04, 0.28], [0.15, 0, 0]);                          // Schaft
    teil(waffe, B(0.075, 0.11, 0.18), metall, [0, 0, 0.03]);                                          // Verschluss
    teil(waffe, C(0.02, 0.02, 0.78, 10), metall, [0, 0.025, -0.45], [Math.PI / 2, 0, 0]);             // Lauf
    teil(waffe, C(0.015, 0.015, 0.6, 8), M(0x4a4a58), [0, -0.015, -0.38], [Math.PI / 2, 0, 0]);       // Röhrenmagazin
    teil(waffe, B(0.06, 0.06, 0.26), holz, [0, -0.005, -0.22]);                                       // Vorderschaft
    teil(waffe, TO(0.045, 0.012, 12), metall, [0, -0.1, 0.06], [0, Math.PI / 2, 0], [1.3, 1, 1], false);   // Unterhebel-Schlaufe
    teil(waffe, B(0.012, 0.04, 0.012), M(0xe0b040), [0, 0.055, -0.82], [0, 0, 0], [1, 1, 1], false); // Korn
    teil(waffe, B(0.065, 0.02, 0.06), team, [0, -0.005, -0.32], [0, 0, 0], [1, 1, 1], false);
    teil(waffe, TO(0.035, 0.01, 10), team, [0, -0.02, 0.32], [Math.PI / 2, 0, 0], [1, 1, 1], false);
  } else if (id === 'gepa') {
    // 🐆 Gepa Gepard: goldenes Fell mit Tupfen, Tränenstreifen, Sportjacke, Ringelschwanz, zwei Pistolen + E-Roller
    const fell = M(0xf0b830), hell = M(0xfff0c8), tupf = M(0x3a2a1a), jacke = M(0x2a2a38), metall = M(0x9aa5b4);
    t = mensch({ haut: fell, hose: M(0x3a3a4a), hose2: fell, schuh: weiss, schuhStreifen: team, oberteil: jacke, schulter: jacke, aermel: jacke, unterarm: fell, hand: fell, keinKopf: true, augen: 0xe0a020 });
    teil(koerper, B(0.03, 0.42, 0.02), metall, [0, 1.16, -0.163], [0, 0, 0], [1, 1, 1], false);       // Reißverschluss
    for (const s of [-1, 1]) teil(koerper, B(0.04, 0.42, 0.02), team, [s * 0.1, 1.16, -0.155], [0, 0, 0], [1, 1, 1], false);   // Sportstreifen
    teil(koerper, TO(0.13, 0.04, 14), team, [0, 1.42, 0], [Math.PI / 2, 0, 0]);                      // Kragen
    teil(koerper, K(0.1), hell, [0, 1.38, -0.1], [0, 0, 0], [1, 0.8, 0.5], false);
    teil(koerper, B(0.36, 0.08, 0.3), team, [0, 0.96, 0], [0, 0, 0], [1, 1, 1], false);
    for (const a of [t.armL, t.armR]) {
      teil(a, B(0.03, 0.3, 0.02), weiss, [0.0, -0.12, -0.065], [0, 0, 0], [1, 1, 1], false);       // weiße Ärmelstreifen
      teil(a, TO(0.064, 0.016, 12), weiss, [0, -0.26, 0], [Math.PI / 2, 0, 0], [1, 1, 1], false);
      for (const [y, w] of [[-0.36, 0.5], [-0.43, 2.4], [-0.39, 4.2]]) teil(a, K(0.02), tupf, [Math.sin(w) * 0.06, y, Math.cos(w) * 0.06], [0, 0, 0], [1, 1, 0.4], false);
    }
    for (const b of [t.beinL, t.beinR]) for (const [y, w] of [[-0.42, 0.3], [-0.5, 2.6], [-0.56, 4.5], [-0.45, 3.8]]) teil(b, K(0.022), tupf, [Math.sin(w) * 0.08, y, Math.cos(w) * 0.08], [0, 0, 0], [1, 1, 0.4], false);
    // Langer Schwanz mit schwarzen Ringen (gebogen)
    let glied = new THREE.Group(); glied.position.set(0, 0.86, 0.2); glied.rotation.x = 1.25; koerper.add(glied);
    for (let i = 0; i < 4; i++) {
      const r = 0.045 - i * 0.006;
      teil(glied, KA(r, 0.1), fell, [0, 0.08, 0]);
      teil(glied, TO(r + 0.002, 0.014, 12), tupf, [0, 0.13, 0], [Math.PI / 2, 0, 0], [1, 1, 1], false);
      const n = new THREE.Group(); n.position.y = 0.15; n.rotation.x = -0.28; glied.add(n); glied = n;
    }
    teil(glied, K(0.033), tupf, [0, 0.02, 0]);
    // Kopf
    teil(t.kopf, K(0.24, 22, 16), fell, [0, 0, 0], [0, 0, 0], [1.05, 0.97, 1]);
    teil(t.kopf, K(0.11), hell, [0, -0.08, -0.18], [0, 0, 0], [1.25, 0.8, 0.9]);                    // helle Schnauze
    teil(t.kopf, K(0.032), tupf, [0, -0.04, -0.27], [0, 0, 0], [1.3, 0.8, 0.8], false);
    teil(t.kopf, TO(0.035, 0.01, 10, Math.PI), M(0x7a2a2a), [0, -0.12, -0.255], [0.2, 0, Math.PI], [1, 1, 1], false);
    for (const [x, y, z] of [[-0.08, 0.17, -0.15], [0.06, 0.19, -0.14], [0, 0.22, -0.08], [-0.15, 0.12, -0.13], [0.16, 0.11, -0.13], [0.12, 0.2, -0.02], [-0.13, 0.19, 0.0], [0.2, 0.0, 0.08], [-0.2, 0.02, 0.08]]) teil(t.kopf, K(0.02), tupf, [x, y, z], [0, 0, 0], [1, 1, 0.5], false);   // Tupfen
    for (const x of [-0.09, 0.09]) {
      const sx = Math.sign(x);
      teil(t.kopf, K(0.055), weiss, [x, 0.03, -0.195], [0, 0, 0], [1, 1.2, 0.6], false);
      teil(t.kopf, K(0.036), M(0xe0a020), [x, 0.025, -0.222], [0, 0, 0], [1, 1.2, 0.5], false);
      teil(t.kopf, K(0.019), schwarz, [x, 0.025, -0.238], [0, 0, 0], [1, 1.2, 0.5], false);
      teil(t.kopf, K(0.009), weiss, [x + 0.011, 0.045, -0.246], [0, 0, 0], [1, 1, 1], false);
      teil(t.kopf, B(0.075, 0.018, 0.02), tupf, [x, 0.1, -0.21], [0, 0, sx * -0.22], [1, 1, 1], false);   // sportliche Brauen
      teil(t.kopf, KA(0.011, 0.1), tupf, [sx * 0.065, -0.075, -0.21], [0.25, 0, sx * 0.25], [1, 1, 1], false);   // Tränenstreifen
      teil(t.kopf, K(0.07), fell, [sx * 0.15, 0.2, 0.02], [0, 0, 0], [1, 1, 0.5]);                  // runde Ohren
      teil(t.kopf, K(0.042), tupf, [sx * 0.15, 0.2, 0.05], [0, 0, 0], [1, 1, 0.4], false);
      teil(t.kopf, K(0.035), hell, [sx * 0.15, 0.2, -0.01], [0, 0, 0], [1, 1, 0.4], false);
      for (const w of [-0.15, 0.15]) teil(t.kopf, C(0.003, 0.003, 0.1, 4), weiss, [sx * 0.13, -0.08 + w * 0.06, -0.22], [0, 0, Math.PI / 2 + w * sx], [1, 1, 1], false);   // Schnurrhaare
    }
    // Zwei kleine Pistolen (rechts in der Hand, links versetzt)
    waffe.position.set(0.22, 1.15, -0.42);
    for (const x of [0, -0.44]) {
      teil(waffe, B(0.06, 0.075, 0.24), jacke, [x, 0, -0.03]);
      teil(waffe, B(0.065, 0.03, 0.2), metall, [x, 0.05, -0.04]);
      teil(waffe, B(0.05, 0.13, 0.07), jacke, [x, -0.09, 0.05], [0.35, 0, 0]);
      teil(waffe, C(0.018, 0.018, 0.05, 8), metall, [x, 0.02, -0.17], [Math.PI / 2, 0, 0]);
      teil(waffe, B(0.066, 0.02, 0.1), teamL, [x, -0.02, -0.06], [0, 0, 0], [1, 1, 1], false);
    }
    // E-Roller (versteckt, steht in der Gruppe – nicht im Körper)
    const roller = new THREE.Group(); roller.visible = false; gruppe.add(roller);
    teil(roller, B(0.18, 0.04, 0.66), jacke, [0, 0.1, 0]);
    for (const s of [-1, 1]) teil(roller, B(0.012, 0.025, 0.56), teamL, [s * 0.095, 0.1, 0], [0, 0, 0], [1, 1, 1], false);   // Leuchtstreifen
    teil(roller, B(0.14, 0.006, 0.5), M(0x44444e), [0, 0.123, 0], [0, 0, 0], [1, 1, 1], false);
    for (const z of [-0.34, 0.34]) {
      teil(roller, C(0.075, 0.075, 0.05, 14), schwarz, [0, 0.075, z], [0, 0, Math.PI / 2]);
      teil(roller, C(0.035, 0.035, 0.055, 10), metall, [0, 0.075, z], [0, 0, Math.PI / 2], [1, 1, 1], false);
    }
    teil(roller, B(0.04, 0.03, 0.1), metall, [0, 0.12, 0.38]);
    teil(roller, C(0.025, 0.025, 0.95, 10), metall, [0, 0.58, -0.4], [-0.12, 0, 0]);                // Lenkstange
    teil(roller, C(0.02, 0.02, 0.44, 10), metall, [0, 1.05, -0.455], [0, 0, Math.PI / 2]);
    for (const s of [-1, 1]) teil(roller, C(0.028, 0.028, 0.1, 10), schwarz, [s * 0.2, 1.05, -0.455], [0, 0, Math.PI / 2]);
    teil(roller, K(0.035), L(0xfff4b0, 1.2), [0, 0.95, -0.46], [0, 0, 0], [1, 1, 0.6], false);       // Licht
    teil(roller, B(0.06, 0.04, 0.03), team, [0, 1.0, -0.455], [0, 0, 0], [1, 1, 1], false);
    extra.roller = roller;
  } else if (id === 'eiko') {
    // 🐿️ Eiko Eichhorn: riesiger Ringel-Puschelschwanz, Pinselohren, Blätterschal, Eicheltasche, leuchtender Blätterfächer
    const fell = M(0xd8642a), fellD = M(0xa84a1e), hell = M(0xffe8c8), pfote = M(0x5a3420), tunika = M(0x2f5a5a), gruen = M(0x4a9a4a), gruenH = M(0x8ad070), braun = M(0x8a5a32), eichel = M(0xb07a3a);
    t = mensch({ haut: fell, hose: M(0x2a3a3a), hose2: M(0x2a3a3a), schuh: pfote, oberteil: tunika, schulter: tunika, aermel: tunika, unterarm: fell, hand: pfote, keinKopf: true, augen: 0x3a2a1a });
    teil(koerper, B(0.36, 0.07, 0.3), team, [0, 0.98, 0], [0, 0, 0], [1, 1, 1], false);             // Gürtel (Obi)
    teil(koerper, B(0.08, 0.14, 0.03), team, [0.1, 0.9, -0.15], [0, 0, 0.2], [1, 1, 1], false);
    teil(koerper, K(0.13), hell, [0, 1.2, -0.1], [0, 0, 0], [1, 1.2, 0.5], false);                  // heller Bauch
    for (const s of [-1, 1]) teil(koerper, B(0.05, 0.36, 0.02), M(0x234848), [s * 0.08, 1.18, -0.15], [0, 0, s * 0.35], [1, 1, 1], false);   // Tunika-Kreuzung
    // Blätterschal
    teil(koerper, TO(0.14, 0.055, 14), gruen, [0, 1.42, 0], [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 6; i++) { const w = i / 6 * Math.PI * 2; teil(koerper, K(0.035), gruenH, [Math.sin(w) * 0.17, 1.43, Math.cos(w) * 0.17], [0, w, 0.5], [0.5, 1, 0.25], false); }
    teil(koerper, KA(0.05, 0.2), gruen, [0.1, 1.28, -0.17], [0.2, 0, 0.3]);                        // Schalzipfel
    teil(koerper, K(0.035), gruenH, [0.13, 1.25, -0.22], [0, 0, 0.3], [0.5, 1, 0.25], false);
    // Kleine Tasche mit Eicheln
    teil(koerper, B(0.07, 0.8, 0.03), braun, [0, 1.15, -0.03], [0, 0, -0.7], [1, 1, 1], false);
    teil(koerper, B(0.18, 0.16, 0.1), braun, [-0.25, 0.88, 0.05], [0, 0, 0]);
    teil(koerper, B(0.19, 0.07, 0.11), M(0x6b4226), [-0.25, 0.94, 0.05], [0, 0, 0], [1, 1, 1], false);
    for (const x of [-0.28, -0.21]) {
      teil(koerper, K(0.035), eichel, [x, 1.0, 0.05], [0, 0, 0], [1, 1.2, 1]);
      teil(koerper, HALB(0.038), pfote, [x, 1.02, 0.05]);
    }
    // Riesiger Puschelschwanz (geringelt, hinten hoch)
    const schwanz = new THREE.Group(); schwanz.position.set(0, 0.9, 0.22); koerper.add(schwanz);
    for (const [y, z, r] of [[0.03, 0.06, 0.12], [0.2, 0.2, 0.15], [0.4, 0.28, 0.17], [0.6, 0.3, 0.18], [0.8, 0.26, 0.17], [0.95, 0.15, 0.15], [0.98, 0.02, 0.12], [0.88, -0.04, 0.09]])
      teil(schwanz, K(r, 16, 12), fell, [0, y, z]);
    for (const [y, z, r] of [[0.62, 0.42, 0.09], [0.9, 0.34, 0.08], [1.06, 0.12, 0.07]]) teil(schwanz, K(r, 12, 10), fellD, [0, y, z]);   // dunkle Ringel
    teil(schwanz, K(0.07, 12, 10), hell, [0, 0.82, -0.06]);
    // Kopf
    teil(t.kopf, K(0.24, 22, 16), fell, [0, 0, 0], [0, 0, 0], [1.05, 1, 1]);
    teil(t.kopf, K(0.11), hell, [0, -0.08, -0.17], [0, 0, 0], [1.25, 0.8, 0.9]);                    // helle Schnauze
    for (const x of [-0.06, 0.06]) teil(t.kopf, K(0.06), hell, [x, -0.09, -0.19], [0, 0, 0], [1, 0.8, 0.8], false);   // Hamsterbäckchen
    teil(t.kopf, K(0.025), pfote, [0, -0.04, -0.27], [0, 0, 0], [1.3, 0.9, 0.8], false);
    teil(t.kopf, B(0.04, 0.035, 0.01), weiss, [0, -0.15, -0.235], [0, 0, 0], [1, 1, 1], false);     // Nagezähnchen
    teil(t.kopf, TO(0.03, 0.009, 10, Math.PI), M(0x7a2a2a), [0, -0.12, -0.25], [0.2, 0, Math.PI], [1, 1, 1], false);
    for (const x of [-0.09, 0.09]) {
      const sx = Math.sign(x);
      teil(t.kopf, K(0.06), weiss, [x, 0.03, -0.195], [0, 0, 0], [1, 1.25, 0.6], false);
      teil(t.kopf, K(0.042), M(0x3a2a1a), [x, 0.022, -0.222], [0, 0, 0], [1, 1.2, 0.5], false);
      teil(t.kopf, K(0.014), weiss, [x + 0.013, 0.048, -0.24], [0, 0, 0], [1, 1, 1], false);
      teil(t.kopf, K(0.007), weiss, [x - 0.012, 0.0, -0.242], [0, 0, 0], [1, 1, 1], false);
      teil(t.kopf, K(0.035), M(0xff8a9a, { opacity: 0.5 }), [x * 1.65, -0.06, -0.18], [0, 0, 0], [1, 0.6, 0.3], false);
      teil(t.kopf, KE(0.07, 0.2, 8), fell, [sx * 0.14, 0.26, 0.02], [0, 0, -sx * 0.25]);           // Ohren
      teil(t.kopf, KE(0.04, 0.13, 8), hell, [sx * 0.14, 0.24, -0.02], [0, 0, -sx * 0.25], [1, 1, 0.4], false);
      for (let k = 0; k < 3; k++) teil(t.kopf, KE(0.015, 0.09, 5), fellD, [sx * (0.17 + k * 0.012), 0.38, 0.02 + (k - 1) * 0.015], [0, 0, -sx * (0.2 + k * 0.25)], [1, 1, 1], false);   // Ohrpinsel
    }
    teil(t.kopf, TO(0.245, 0.02, 24), team, [0, 0.1, 0.02], [Math.PI / 2 + 0.25, 0, 0], [1, 1, 1], false);   // Stirnband
    teil(t.kopf, KA(0.025, 0.12), team, [0.06, 0.02, 0.26], [0.6, 0, -0.4], [1, 1, 1], false);
    teil(t.kopf, KA(0.025, 0.12), team, [-0.04, 0.0, 0.27], [0.6, 0, 0.3], [1, 1, 1], false);
    // Leuchtender Blätterfächer
    teil(waffe, C(0.02, 0.025, 0.2, 8), braun, [0, 0, 0.04], [Math.PI / 2, 0, 0]);
    teil(waffe, TO(0.026, 0.01, 10), team, [0, 0, 0.08], [0, 0, 0], [1, 1, 1], false);
    teil(waffe, TO(0.026, 0.01, 10), team, [0, 0, -0.0], [0, 0, 0], [1, 1, 1], false);
    teil(waffe, K(0.025), eichel, [0, 0, 0.15], [0, 0, 0], [1, 1, 1], false);
    const spitze = new THREE.Group(); spitze.position.set(0, 0, -0.07); waffe.add(spitze);
    for (let i = 0; i < 5; i++) {
      const b = new THREE.Group(); b.rotation.set(0, (i - 2) * 0.32, 0); spitze.add(b);
      teil(b, K(0.07, 12, 8), L(i % 2 ? 0xb8e060 : 0xffd84a, 0.8), [0, 0, -0.14], [0, 0, 0], [0.5, 0.12, 1.5], false);
      teil(b, B(0.005, 0.02, 0.18), L(0xfff8c0, 1), [0, 0.008, -0.14], [0, 0, 0], [1, 1, 1], false);   // Blattader
    }
    teil(spitze, K(0.05), L(0xfff8a0, 1), [0, 0, -0.03], [0, 0, 0], [1, 1, 1], false);
    extra.spitze = spitze;
  } else if (id === 'odo') {
    // 🦦 Odo Otter: brauner Otter, Schnurrhaare, Wellen-Weste, schwebender Wasserring, Bumerang-Muschel
    const fell = M(0x8a5a3a), fellD = M(0x6a4228), hell = M(0xe8d0b0), nase = M(0x2a1e1a), weste = M(0x3a7ad0), westeD = M(0x2a5aa8), welle = M(0xcfefff), muschelM = M(0xf8e0c8), muschelR = M(0xffa8b8);
    t = mensch({ haut: fell, hose: fellD, hose2: fell, schuh: fellD, schuhForm: [0.95, 0.5, 1.5], oberteil: weste, schulter: fell, aermel: fell, unterarm: fell, hand: fellD, keinKopf: true, augen: 0x2a1e1a });
    teil(koerper, K(0.31, 22, 16), fell, [0, 1.06, 0], [0, 0, 0], [1.0, 1.2, 0.9]);                  // runder Otterkörper
    teil(koerper, K(0.24, 20, 14), hell, [0, 1.06, -0.12], [0, 0, 0], [1, 1.2, 0.6], false);       // heller Bauch
    // Wellen-Weste (offen vorne)
    for (const s of [-1, 1]) {
      teil(koerper, B(0.17, 0.46, 0.07), weste, [s * 0.19, 1.12, -0.17], [0, s * 0.35, 0]);
      for (const y of [0.98, 1.12, 1.26]) teil(koerper, TO(0.03, 0.008, 10, Math.PI), welle, [s * 0.2, y, -0.215], [0, s * 0.35, 0], [1, 1, 1], false);   // Wellenmuster
    }
    teil(koerper, B(0.62, 0.48, 0.06), weste, [0, 1.12, 0.24]);
    for (let i = 0; i < 4; i++) teil(koerper, TO(0.04, 0.01, 10, Math.PI), welle, [-0.16 + i * 0.105, 1.12, 0.275], [0, Math.PI, 0], [1, 1, 1], false);
    teil(koerper, B(0.62, 0.05, 0.07), team, [0, 1.3, 0.24], [0, 0, 0], [1, 1, 1], false);
    teil(koerper, TO(0.14, 0.045, 14), team, [0, 1.42, 0], [Math.PI / 2, 0, 0]);                     // Teamtuch
    teil(koerper, K(0.045), teamL, [0, 1.36, -0.16], [0, 0, 0], [0.8, 1.2, 0.5], false);             // Tropfen-Abzeichen
    teil(koerper, KE(0.035, 0.06, 10), teamL, [0, 1.405, -0.16], [0, 0, 0], [1, 1, 0.5], false);
    // Schwebender Wasserring um die Hüfte (durchsichtig, ohne Umriss)
    const wasser = M(0x6ac8ff, { opacity: 0.45, emissive: 0x3a9adf, emissiveIntensity: 0.4, depthWrite: false });
    teil(koerper, TO(0.42, 0.05, 28), wasser, [0, 0.95, 0], [Math.PI / 2, 0, 0], [1, 1, 1], false);
    for (let i = 0; i < 5; i++) { const w = i / 5 * Math.PI * 2 + 0.3; teil(koerper, K(0.035, 10, 8), wasser, [Math.cos(w) * 0.42, 1.0 + (i % 2) * 0.04, Math.sin(w) * 0.42], [0, 0, 0], [1, 1.3, 1], false); }
    // Dicker Otterschwanz
    teil(koerper, KA(0.08, 0.36), fell, [0, 0.72, 0.32], [0.9, 0, 0], [1.25, 1, 0.7]);
    teil(koerper, K(0.07), fellD, [0, 0.55, 0.5], [0.9, 0, 0], [1.2, 1, 0.6]);
    // Kopf
    teil(t.kopf, K(0.24, 22, 16), fell, [0, 0, 0], [0, 0, 0], [1.08, 0.95, 1]);
    teil(t.kopf, K(0.15), hell, [0, -0.06, -0.13], [0, 0, 0], [1.3, 0.85, 0.9]);                    // helles Gesicht
    teil(t.kopf, K(0.1), hell, [0, -0.08, -0.2], [0, 0, 0], [1.3, 0.75, 0.8]);                      // Schnauze
    teil(t.kopf, K(0.035), nase, [0, -0.04, -0.28], [0, 0, 0], [1.4, 0.9, 0.8], false);
    teil(t.kopf, K(0.01), weiss, [0.015, -0.028, -0.31], [0, 0, 0], [1, 1, 1], false);
    teil(t.kopf, TO(0.035, 0.009, 10, Math.PI), M(0x5a2a1a), [0, -0.12, -0.27], [0.2, 0, Math.PI], [1, 1, 1], false);
    for (const x of [-0.1, 0.1]) {
      const sx = Math.sign(x);
      teil(t.kopf, K(0.05), weiss, [x, 0.04, -0.19], [0, 0, 0], [1, 1.15, 0.6], false);
      teil(t.kopf, K(0.036), M(0x2a1e1a), [x, 0.035, -0.213], [0, 0, 0], [1, 1.15, 0.5], false);
      teil(t.kopf, K(0.012), weiss, [x + 0.012, 0.055, -0.235], [0, 0, 0], [1, 1, 1], false);
      teil(t.kopf, K(0.006), weiss, [x - 0.01, 0.02, -0.237], [0, 0, 0], [1, 1, 1], false);
      teil(t.kopf, B(0.07, 0.018, 0.02), fellD, [x, 0.115, -0.2], [0, 0, sx * 0.15], [1, 1, 1], false);
      teil(t.kopf, K(0.035), M(0xff9fb0, { opacity: 0.55 }), [x * 1.55, -0.07, -0.17], [0, 0, 0], [1, 0.6, 0.3], false);
      teil(t.kopf, K(0.055), fell, [sx * 0.2, 0.14, 0.02], [0, 0, 0], [1, 1, 0.6]);                // kleine runde Ohren
      teil(t.kopf, K(0.032), fellD, [sx * 0.2, 0.14, -0.01], [0, 0, 0], [1, 1, 0.4], false);
      for (const w of [-0.18, 0, 0.18]) teil(t.kopf, C(0.003, 0.003, 0.14, 4), weiss, [sx * 0.15, -0.07 + w * 0.06, -0.22], [0, 0, Math.PI / 2 + w * sx], [1, 1, 1], false);   // Schnurrhaare
    }
    // Große Spiral-Muschel (wird geworfen: extra.muschel)
    waffe.position.set(0.2, 1.15, -0.4);
    const muschel = new THREE.Group(); waffe.add(muschel);
    teil(muschel, KE(0.12, 0.34, 14), muschelM, [0, 0, -0.08], [Math.PI / 2, 0, 0]);                // Spitze nach hinten
    for (let i = 0; i < 4; i++) teil(muschel, TO(0.11 - i * 0.025, 0.018, 14), i % 2 ? muschelR : muschelM, [0, 0, -0.18 + i * 0.07], [0, 0, 0], [1, 1, 1], false);   // Spiralrillen
    teil(muschel, K(0.13, 16, 12), muschelM, [0, 0, -0.24], [0, 0, 0], [1, 1, 0.55]);              // Öffnung
    teil(muschel, K(0.1, 14, 10), muschelR, [0, 0, -0.295], [0, 0, 0], [1, 1, 0.3], false);
    teil(muschel, K(0.06), L(0x8fe3ff, 0.9), [0, 0, -0.31], [0, 0, 0], [1, 1, 0.4], false);        // Wasserleuchten
    for (let i = 0; i < 4; i++) { const w = i / 4 * Math.PI * 2; teil(muschel, KE(0.025, 0.07, 6), muschelM, [Math.cos(w) * 0.13, Math.sin(w) * 0.13, -0.2], [0, 0, w - Math.PI / 2]); }   // Zacken
    teil(muschel, TO(0.125, 0.014, 16), team, [0, 0, -0.12], [0, 0, 0], [1, 1, 1], false);
    extra.muschel = muschel;
  } else if (id === 'wanda') {
    // 🐺 Wanda Wölfin: silbergraues Fell, Spitzohren, Puschelschwanz, Bernsteinaugen, kurzer Teamumhang, leichte Rüstung, großes Zweihandschwert
    const fell = M(0xa8b0bc), fellD = M(0x7a828e), hell = M(0xeef0f4), nase = M(0x2a2630), tunika = M(0x3f4a62), hose = M(0x343a4a), leder = M(0x8a5a32), lederD = M(0x6b4226), metall = M(0xc8d0dc), metallD = M(0x8a94a4), gold = M(0xe0b040);
    t = mensch({ haut: fell, hose, hose2: hose, schuh: lederD, schuhForm: [0.9, 0.6, 1.4], oberteil: tunika, schulter: tunika, aermel: tunika, unterarm: fell, hand: fellD, keinKopf: true, augen: 0xe8a020 });
    teil(koerper, K(0.13), hell, [0, 1.24, -0.11], [0, 0, 0], [1, 1.1, 0.5], false);                // helle Brust
    for (let i = 0; i < 5; i++) teil(koerper, KE(0.045, 0.1, 6), hell, [(i - 2) * 0.06, 1.37 - Math.abs(i - 2) * 0.02, -0.15], [Math.PI, 0, (i - 2) * 0.2], [1, 1, 0.5], false);   // Brustfell-Zotteln
    teil(koerper, TO(0.15, 0.05, 14), fell, [0, 1.42, 0], [Math.PI / 2, 0, 0]);                       // Fellkragen
    // Gürtel mit Schnalle
    teil(koerper, B(0.4, 0.07, 0.32), leder, [0, 0.98, 0], [0, 0, 0], [1, 1, 1], false);
    teil(koerper, B(0.09, 0.08, 0.03), gold, [0, 0.98, -0.17]);
    teil(koerper, B(0.05, 0.04, 0.035), lederD, [0, 0.98, -0.175], [0, 0, 0], [1, 1, 1], false);
    teil(koerper, B(0.1, 0.12, 0.06), lederD, [0.18, 0.9, -0.1], [0, 0.4, 0]);                        // Gürteltasche
    // Schulterschutz (links) und Armschienen
    teil(t.armL, KAPPE(0.12, 0.5), metall, [-0.01, 0.02, 0], [0, 0, 0.35], [1.1, 1, 1.1]);
    teil(t.armL, TO(0.115, 0.016, 16), team, [-0.01, 0.02, 0], [Math.PI / 2, 0.35, 0], [1.1, 1.1, 1], false);
    teil(t.armL, K(0.025), teamL, [-0.06, 0.1, -0.06], [0, 0, 0], [1, 1, 1], false);
    for (const arm of [t.armL, t.armR]) {
      teil(arm, C(0.07, 0.066, 0.16, 12), leder, [0, -0.41, 0]);
      teil(arm, TO(0.069, 0.01, 12), metallD, [0, -0.35, 0], [Math.PI / 2, 0, 0], [1, 1, 1], false);
      teil(arm, TO(0.067, 0.01, 12), metallD, [0, -0.47, 0], [Math.PI / 2, 0, 0], [1, 1, 1], false);
    }
    // Kurzer Umhang in Teamfarbe
    teil(koerper, B(0.5, 0.56, 0.03), team, [0, 1.12, 0.2], [-0.12, 0, 0]);
    for (let i = 0; i < 4; i++) teil(koerper, KE(0.065, 0.12, 4), team, [-0.19 + i * 0.125, 0.81, 0.235], [Math.PI, Math.PI / 4, 0], [1, 1, 0.3], false);   // Zackensaum
    for (const s of [-1, 1]) teil(koerper, K(0.035), gold, [s * 0.2, 1.38, -0.05]);                  // Umhangspangen
    // Puschelschwanz
    const schwanz = new THREE.Group(); schwanz.position.set(0, 0.88, 0.2); koerper.add(schwanz);
    for (const [y, z, r] of [[0, 0.04, 0.08], [0.02, 0.15, 0.11], [0.06, 0.28, 0.13], [0.12, 0.4, 0.12]]) teil(schwanz, K(r, 16, 12), fell, [0, y, z]);
    teil(schwanz, K(0.09, 14, 10), hell, [0, 0.17, 0.5]);                                              // helle Schwanzspitze
    // Kopf
    teil(t.kopf, K(0.24, 22, 16), fell, [0, 0, 0], [0, 0, 0], [1.05, 1, 1]);
    teil(t.kopf, K(0.11), hell, [0, -0.07, -0.18], [0, 0, 0], [1, 0.75, 1.15]);                       // Schnauze
    teil(t.kopf, K(0.035), nase, [0, -0.035, -0.3], [0, 0, 0], [1.3, 0.9, 0.9], false);
    teil(t.kopf, K(0.01), weiss, [0.015, -0.022, -0.33], [0, 0, 0], [1, 1, 1], false);
    teil(t.kopf, TO(0.035, 0.009, 10, Math.PI), M(0x5a2a2a), [0, -0.12, -0.26], [0.2, 0, Math.PI], [1, 1, 1], false);
    teil(t.kopf, KE(0.01, 0.025, 5), weiss, [0.025, -0.135, -0.262], [Math.PI, 0, 0], [1, 1, 1], false);   // kleiner Fangzahn
    for (const x of [-0.09, 0.09]) {
      const sx = Math.sign(x);
      teil(t.kopf, K(0.06), weiss, [x, 0.035, -0.19], [0, 0, 0], [1, 1.2, 0.6], false);
      teil(t.kopf, K(0.042), M(0xe8a020), [x, 0.03, -0.218], [0, 0, 0], [1, 1.15, 0.5], false);     // Bernsteinaugen
      teil(t.kopf, K(0.02), schwarz, [x, 0.03, -0.237], [0, 0, 0], [1, 1.2, 0.5], false);
      teil(t.kopf, K(0.012), weiss, [x + 0.013, 0.055, -0.245], [0, 0, 0], [1, 1, 1], false);
      teil(t.kopf, K(0.006), weiss, [x - 0.012, 0.015, -0.247], [0, 0, 0], [1, 1, 1], false);
      teil(t.kopf, B(0.075, 0.018, 0.02), fellD, [x, 0.12, -0.2], [0, 0, sx * -0.2], [1, 1, 1], false);   // Brauen
      teil(t.kopf, K(0.035), M(0xff9fb0, { opacity: 0.5 }), [x * 1.6, -0.07, -0.17], [0, 0, 0], [1, 0.6, 0.3], false);
      teil(t.kopf, KE(0.085, 0.24, 8), fell, [sx * 0.14, 0.25, 0.02], [0, 0, -sx * 0.3]);              // Spitzohren
      teil(t.kopf, KE(0.05, 0.15, 8), hell, [sx * 0.14, 0.23, -0.02], [0, 0, -sx * 0.3], [1, 1, 0.4], false);
      teil(t.kopf, KE(0.06, 0.14, 6), fell, [sx * 0.23, -0.06, -0.03], [0, 0, sx * 1.9], [1, 1, 0.5], false);   // Wangenfell
    }
    for (let i = 0; i < 3; i++) teil(t.kopf, KE(0.05, 0.13, 6), fellD, [(i - 1) * 0.06, 0.2, -0.15], [-0.9, 0, (i - 1) * 0.3], [1, 1, 0.6], false);   // Stirnfransen
    teil(t.kopf, K(0.03), teamL, [0.13, 0.17, -0.12], [0, 0, 0], [1, 1, 0.6], false);              // Haarspange
    // Großes Zweihandschwert (Klinge leuchtet: extra.klinge / extra.glanz)
    waffe.position.set(0.14, 1.15, -0.4);
    const sw = new THREE.Group(); sw.rotation.x = 0.55; waffe.add(sw);
    teil(sw, C(0.026, 0.026, 0.3, 10), lederD, [0, 0, 0.08], [Math.PI / 2, 0, 0]);                   // Griff
    for (const z of [0.0, 0.08, 0.16]) teil(sw, TO(0.028, 0.007, 10), leder, [0, 0, z], [0, 0, 0], [1, 1, 1], false);
    teil(sw, K(0.045), gold, [0, 0, 0.25]);                                                            // Knauf
    teil(sw, B(0.34, 0.05, 0.06), metallD, [0, 0, -0.08]);                                             // Parierstange
    for (const s of [-1, 1]) teil(sw, K(0.035), gold, [s * 0.17, 0, -0.08]);
    teil(sw, K(0.03), teamL, [0, 0, -0.11], [0, 0, 0], [1, 1, 0.6], false);
    const klinge = new THREE.Group(); klinge.position.z = -0.11; sw.add(klinge);
    teil(klinge, B(0.11, 0.025, 0.9), metall, [0, 0, -0.45]);
    teil(klinge, B(0.03, 0.03, 0.75), M(0x9fb0c8), [0, 0, -0.4], [0, 0, 0], [1, 1, 1], false);     // Hohlkehle
    teil(klinge, KE(0.078, 0.18, 4), metall, [0, 0, -0.99], [-Math.PI / 2, 0, Math.PI / 4], [1, 1, 0.23]);   // Spitze
    const glanz = new THREE.Group(); klinge.add(glanz);
    const glanzM = M(0xcfefff, { opacity: 0.45, emissive: 0xbfe8ff, emissiveIntensity: 1, depthWrite: false });
    teil(glanz, B(0.15, 0.05, 0.94), glanzM, [0, 0, -0.46], [0, 0, 0], [1, 1, 1], false);
    teil(glanz, KE(0.1, 0.22, 4), glanzM, [0, 0, -1.03], [-Math.PI / 2, 0, Math.PI / 4], [1, 1, 0.3], false);
    glanz.visible = false;
    extra.klinge = klinge; extra.glanz = glanz;
  } else if (id === 'wasso') {
    // 🐉 Wasso Wasserdrache: türkise Schuppen, heller Bauch, runde Hörnchen, Flossenkamm, kleine Flügel, Flossenschwanz, Wasserkugel-Stab
    const schuppe = M(0x5ac8e0), schuppeD = M(0x3a9ab8), bauch = M(0xe8f8f0), bauchD = M(0xc8e8e0), horn = M(0xf0e6c8), weste = M(0x2a5a9a), welle = M(0xcfefff), holz = M(0x5a8a9a);
    const flosse = M(0x7ae8e0, { opacity: 0.55, emissive: 0x3ac8c8, emissiveIntensity: 0.35, side: THREE.DoubleSide, depthWrite: false });
    t = mensch({ haut: schuppe, hose: schuppe, hose2: schuppe, schuh: schuppeD, schuhForm: [0.95, 0.55, 1.4], oberteil: schuppe, schulter: weste, aermel: schuppe, unterarm: schuppe, hand: schuppeD, keinKopf: true, augen: 0x2a7ad0 });
    teil(koerper, K(0.28, 22, 16), schuppe, [0, 1.08, 0], [0, 0, 0], [1.05, 1.2, 0.95]);             // runder Drachenbauch
    teil(koerper, K(0.21, 20, 14), bauch, [0, 1.06, -0.12], [0, 0, 0], [1, 1.25, 0.6], false);     // heller Bauch
    for (const y of [0.9, 1.0, 1.1, 1.2]) teil(koerper, B(0.2 - Math.abs(y - 1.05) * 0.3, 0.012, 0.02), bauchD, [0, y, -0.245], [0, 0, 0], [1, 1, 1], false);   // Bauchplatten
    // Krallen an den Füßen
    for (const bein of [t.beinL, t.beinR]) for (const dx of [-0.05, 0, 0.05]) teil(bein, KE(0.018, 0.05, 6), horn, [dx, -0.76, -0.2], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
    // Weste mit Wellenmuster (offen vorne)
    for (const s of [-1, 1]) {
      teil(koerper, B(0.15, 0.44, 0.07), weste, [s * 0.2, 1.12, -0.16], [0, s * 0.35, 0]);
      for (const y of [0.98, 1.12, 1.26]) teil(koerper, TO(0.03, 0.008, 10, Math.PI), welle, [s * 0.21, y, -0.205], [0, s * 0.35, 0], [1, 1, 1], false);
    }
    teil(koerper, B(0.56, 0.46, 0.06), weste, [0, 1.12, 0.24]);
    teil(koerper, B(0.07, 0.62, 0.03), team, [0, 1.1, -0.2], [0, 0, -0.6], [1, 1, 1], false);       // Schärpe
    teil(koerper, B(0.07, 0.62, 0.03), team, [0, 1.1, 0.28], [0, 0, 0.6], [1, 1, 1], false);
    teil(koerper, K(0.045), teamL, [0.12, 1.28, -0.22], [0, 0, 0], [0.8, 1.2, 0.5], false);          // Tropfen-Brosche
    teil(koerper, KE(0.035, 0.06, 10), teamL, [0.12, 1.325, -0.22], [0, 0, 0], [1, 1, 0.5], false);
    // Rückenflossen-Kamm
    for (let i = 0; i < 4; i++) teil(koerper, K(0.08 - i * 0.008, 12, 8), flosse, [0, 1.36 - i * 0.14, 0.3 + Math.sin(i) * 0.02], [0.3, 0, 0], [0.12, 1, 0.7], false);
    // Kleine Flügel (Drehpunkt am Rücken)
    const fluegelM = M(0x8fe8ff, { opacity: 0.6, emissive: 0x5ac8e0, emissiveIntensity: 0.3, side: THREE.DoubleSide, depthWrite: false });
    const fluegel = [];
    for (const s of [-1, 1]) {
      const p = new THREE.Group(); p.position.set(s * 0.1, 1.3, 0.28); koerper.add(p);
      teil(p, KA(0.022, 0.24), schuppeD, [s * 0.13, 0.1, 0.02], [0, 0, -s * 1.0]);                 // Flügelknochen
      teil(p, K(0.03), horn, [s * 0.25, 0.18, 0.02]);
      teil(p, K(0.2, 16, 8), fluegelM, [s * 0.17, 0.02, 0.03], [0, 0, s * 0.5], [1, 0.5, 0.05], false);
      for (const w of [0.2, 0.7]) teil(p, KA(0.01, 0.14), schuppeD, [s * (0.17 + w * 0.05), -0.02, 0.03], [0, 0, s * (w + 0.4)], [1, 1, 1], false);
      fluegel.push(p);
    }
    extra.fluegel = fluegel;
    // Schwanz mit Flossenspitze
    const schwanz = new THREE.Group(); schwanz.position.set(0, 0.85, 0.22); koerper.add(schwanz);
    for (const [y, z, r] of [[0, 0.02, 0.11], [-0.06, 0.15, 0.09], [-0.08, 0.28, 0.075], [-0.04, 0.4, 0.06], [0.04, 0.5, 0.048]]) teil(schwanz, K(r, 14, 10), schuppe, [0, y, z]);
    teil(schwanz, K(0.13, 14, 8), flosse, [0, 0.12, 0.6], [0.6, 0, 0], [0.1, 1, 0.7], false);     // Schwanzflosse
    for (const [y, z] of [[0.05, 0.12], [-0.01, 0.26], [0.02, 0.39]]) teil(schwanz, K(0.05, 10, 8), flosse, [0, y + 0.07, z], [0.3, 0, 0], [0.1, 1, 0.8], false);
    // Kopf
    teil(t.kopf, K(0.25, 22, 16), schuppe, [0, 0, 0], [0, 0, 0], [1.05, 1, 1]);
    teil(t.kopf, K(0.12), bauch, [0, -0.09, -0.16], [0, 0, 0], [1.2, 0.75, 1]);                    // Schnauze
    for (const x of [-0.04, 0.04]) teil(t.kopf, K(0.012), schuppeD, [x, -0.06, -0.275], [0, 0, 0], [1, 1, 1], false);   // Nasenlöcher
    teil(t.kopf, TO(0.04, 0.01, 10, Math.PI), M(0x5a2a3a), [0, -0.13, -0.25], [0.2, 0, Math.PI], [1, 1, 1], false);
    for (const x of [-0.1, 0.1]) {
      const sx = Math.sign(x);
      teil(t.kopf, K(0.07), weiss, [x, 0.035, -0.185], [0, 0, 0], [1, 1.25, 0.6], false);          // große freundliche Augen
      teil(t.kopf, K(0.05), M(0x2a7ad0), [x, 0.028, -0.215], [0, 0, 0], [1, 1.2, 0.5], false);
      teil(t.kopf, K(0.025), schwarz, [x, 0.028, -0.235], [0, 0, 0], [1, 1.2, 0.5], false);
      teil(t.kopf, K(0.016), weiss, [x + 0.016, 0.06, -0.245], [0, 0, 0], [1, 1, 1], false);
      teil(t.kopf, K(0.008), weiss, [x - 0.015, 0.005, -0.247], [0, 0, 0], [1, 1, 1], false);
      teil(t.kopf, K(0.035), M(0xff9fc8, { opacity: 0.55 }), [x * 1.6, -0.08, -0.17], [0, 0, 0], [1, 0.6, 0.3], false);
      teil(t.kopf, KA(0.035, 0.07), horn, [sx * 0.11, 0.23, 0.05], [-0.5, 0, -sx * 0.35]);         // runde Hörnchen
      teil(t.kopf, K(0.1, 14, 8), flosse, [sx * 0.24, 0.02, 0.05], [0, 0, sx * 0.4], [0.12, 1, 0.8], false);   // Ohrflossen
    }
    for (let i = 0; i < 4; i++) teil(t.kopf, K(0.07 - i * 0.008, 12, 8), flosse, [0, 0.24 - i * 0.03, -0.06 + i * 0.1], [0.4, 0, 0], [0.12, 1, 0.8], false);   // Kopfkamm
    // Stab mit schwebender Wasserkugel (extra.spitze pulsiert)
    waffe.position.set(0.18, 1.15, -0.4);
    teil(waffe, C(0.022, 0.028, 0.9, 10), holz, [0, 0, 0.0], [Math.PI / 2, 0, 0]);
    for (const z of [0.2, -0.3]) teil(waffe, TO(0.03, 0.01, 10), team, [0, 0, z], [0, 0, 0], [1, 1, 1], false);
    teil(waffe, K(0.035), welle, [0, 0, 0.46]);
    for (let i = 0; i < 3; i++) { const w = i / 3 * Math.PI * 2; teil(waffe, KE(0.018, 0.12, 6), holz, [Math.cos(w) * 0.04, Math.sin(w) * 0.04, -0.5], [-Math.PI / 2 - Math.sin(w) * 0.4, 0, -Math.cos(w) * 0.4]); }   // Halteklauen
    const spitze = new THREE.Group(); spitze.position.set(0, 0, -0.64); waffe.add(spitze);
    teil(spitze, K(0.11, 20, 14), M(0x6ad8ff, { opacity: 0.45, emissive: 0x3ab8e8, emissiveIntensity: 0.6, depthWrite: false }), [0, 0, 0], [0, 0, 0], [1, 1, 1], false);
    teil(spitze, K(0.05), L(0xe8ffff, 1), [0, 0, 0], [0, 0, 0], [1, 1, 1], false);                // heller Kern
    teil(spitze, TO(0.14, 0.008, 20), teamL, [0, 0, 0], [Math.PI / 2, 0, 0], [1, 1, 1], false);
    for (let i = 0; i < 3; i++) { const w = i / 3 * Math.PI * 2; teil(spitze, K(0.022, 10, 8), L(0x9fefff, 0.8), [Math.cos(w) * 0.15, 0.03, Math.sin(w) * 0.15], [0, 0, 0], [1, 1.3, 1], false); }   // Tröpfchen
    extra.spitze = spitze;
  } else if (id === 'ringo') {
    // 🤠 Ringo Rabe: schwarzer Rabe als Revolverheld – Hut, rotes Halstuch, Poncho, Federschwanz
    const feder = M(0x2c2c3e), federD = M(0x1e1e2c), federH = M(0x4a4a66), schnabel = M(0xf0b030), schnabelD = M(0xc88a20);
    const poncho = M(0x9a4a2a), ponchoD = M(0x6a2e1a), tuch = M(0xd8343a), hut = M(0x6b4226), hutD = M(0x4a2c18), leder = M(0x7a4a28);
    t = mensch({ haut: feder, hose: M(0x5a4a3a), hose2: M(0x5a4a3a), schuh: M(0x5a3420), schuhForm: [0.85, 0.65, 1.55], oberteil: M(0x3a3a50), schulter: feder, aermel: feder, unterarm: federD, hand: federD, keinKopf: true });
    // Poncho mit Teamstreifen und Fransen
    teil(koerper, KE(0.45, 0.46, 18), poncho, [0, 1.22, 0], [0, 0, 0], [1, 1, 0.82]);
    teil(koerper, TO(0.34, 0.03, 22), team, [0, 1.1, 0], [Math.PI / 2, 0, 0], [1, 0.82, 1], false);
    for (let i = 0; i < 6; i++) { const w = i / 6 * Math.PI * 2 + 0.3; teil(koerper, B(0.06, 0.02, 0.06), ponchoD, [Math.sin(w) * 0.3, 1.18, Math.cos(w) * 0.25], [0, w, 0], [1, 1, 1], false); }   // Muster
    for (let i = 0; i < 14; i++) { const w = i / 14 * Math.PI * 2; teil(koerper, KE(0.022, 0.08, 5), ponchoD, [Math.sin(w) * 0.43, 0.95, Math.cos(w) * 0.35], [Math.PI, 0, 0], [1, 1, 1], false); }
    // Gürtel mit Holster und Patronen
    teil(koerper, C(0.235, 0.235, 0.06), leder, [0, 0.9, 0]);
    teil(koerper, B(0.12, 0.08, 0.04), M(0xe0b040), [0, 0.9, -0.235], [0, 0, 0], [1, 1, 1], false);
    for (let i = 0; i < 6; i++) teil(koerper, C(0.012, 0.012, 0.05, 6), M(0xe0b040), [-0.22 + i * 0.03, 0.9, -0.2 + i * 0.01], [0, 0, 0], [1, 1, 1], false);
    teil(koerper, B(0.08, 0.2, 0.1), leder, [-0.27, 0.82, 0]);                                   // Holster
    // Rotes Halstuch (Dreieck vorne)
    teil(koerper, TO(0.13, 0.04, 16), tuch, [0, 1.47, 0], [Math.PI / 2, 0, 0]);
    teil(koerper, KE(0.12, 0.16, 3), tuch, [0, 1.38, -0.12], [Math.PI, 0, 0], [1, 1, 0.4]);
    // Federschwanz hinten
    for (let i = 0; i < 5; i++) teil(koerper, KA(0.04, 0.28), i % 2 ? federD : feder, [(i - 2) * 0.06, 0.8, 0.26], [0.7, 0, (i - 2) * 0.18], [1, 1, 0.5]);
    // Federn an den Armen
    for (const a of [t.armL, t.armR]) for (let i = 0; i < 3; i++) teil(a, KE(0.05, 0.16, 5), federD, [Math.sign(a.position.x) * 0.06, -0.12 - i * 0.08, 0.04], [0.3, 0, Math.sign(a.position.x) * 2.6], [1, 1, 0.5], false);
    // Kopf: runder Rabenkopf mit großem Schnabel
    teil(t.kopf, K(0.24, 22, 16), feder, [0, 0, 0], [0, 0, 0], [1, 1.02, 1.05]);
    teil(t.kopf, KE(0.085, 0.34, 12), schnabel, [0, -0.03, -0.36], [-Math.PI / 2 + 0.22, 0, 0], [1.1, 1, 0.75]);
    teil(t.kopf, KE(0.065, 0.18, 12), schnabelD, [0, -0.085, -0.29], [-Math.PI / 2 + 0.3, 0, 0], [1, 1, 0.6]);
    for (const x of [-0.03, 0.03]) teil(t.kopf, K(0.01), federD, [x, 0.0, -0.33], [0, 0, 0], [1, 1, 1], false);   // Nasenlöcher
    for (let i = 0; i < 4; i++) teil(t.kopf, KE(0.04, 0.12, 5), federH, [(i - 1.5) * 0.04, 0.2, 0.08 + i * 0.02], [-0.6, 0, (i - 1.5) * 0.3], [1, 1, 0.6]);   // Federschopf
    for (const x of [-0.1, 0.1]) {
      const sx = Math.sign(x);
      teil(t.kopf, K(0.065), weiss, [x, 0.04, -0.18], [0, 0, 0], [1, 1.15, 0.6], false);
      teil(t.kopf, K(0.042), M(0x3a2a1a), [x, 0.035, -0.208], [0, 0, 0], [1, 1.15, 0.5], false);
      teil(t.kopf, K(0.022), schwarz, [x, 0.035, -0.226], [0, 0, 0], [1, 1.15, 0.5], false);
      teil(t.kopf, K(0.011), weiss, [x + 0.012, 0.055, -0.232], [0, 0, 0], [1, 1, 1], false);
      teil(t.kopf, B(0.09, 0.025, 0.02), federD, [x, 0.095, -0.2], [0, 0, sx * -0.3], [1, 1, 1], false);   // schlaue Augenbrauen
    }
    // Cowboyhut mit Teamband
    teil(t.kopf, C(0.32, 0.32, 0.02, 24), hut, [0, 0.22, 0.02], [-0.15, 0, 0.05]);
    teil(t.kopf, TO(0.32, 0.02, 24), hutD, [0, 0.23, 0.02], [Math.PI / 2 - 0.15, 0.05, 0], [1, 1, 1], false);
    teil(t.kopf, C(0.14, 0.17, 0.2, 16), hut, [0, 0.33, 0.035], [-0.15, 0, 0.05]);
    teil(t.kopf, C(0.172, 0.172, 0.04, 16), team, [0, 0.26, 0.03], [-0.15, 0, 0.05], [1, 1, 1], false);
    teil(t.kopf, B(0.22, 0.02, 0.18), hutD, [0, 0.43, 0.05], [-0.15, 0, 0.05], [1, 1, 1], false);
    // Großer Revolver
    waffe.position.set(0.2, 1.12, -0.38);
    const metall = M(0x7a7f8c), metallD = M(0x4a4e5a), holz = M(0x8a5230);
    teil(waffe, C(0.03, 0.03, 0.34, 10), metall, [0, 0.03, -0.2], [Math.PI / 2, 0, 0]);
    teil(waffe, C(0.065, 0.065, 0.1, 6), metallD, [0, 0.01, -0.02], [Math.PI / 2, 0, 0]);   // Trommel
    teil(waffe, B(0.05, 0.08, 0.16), metall, [0, 0.0, 0.05]);
    teil(waffe, B(0.05, 0.16, 0.07), holz, [0, -0.1, 0.12], [0.35, 0, 0]);                   // Griff
    teil(waffe, TO(0.04, 0.008, 10, Math.PI), metallD, [0, -0.06, 0.02], [0, Math.PI / 2, 0], [1, 1, 1], false);   // Abzugbügel
    teil(waffe, B(0.012, 0.03, 0.02), M(0xe0b040), [0, 0.06, -0.35], [0, 0, 0], [1, 1, 1], false);   // Korn
  } else if (id === 'sira') {
    // 🦅 Sira Seeadler: Späherin mit weißem Kopf, Hakenschnabel, Fliegerweste, Drohne auf dem Rücken
    const federB = M(0x7a4a2a), federD = M(0x5a3420), kopfW = M(0xf6f2ea), schnabel = M(0xf2c030), weste = M(0x5a7a3a), westeD = M(0x3e5a28), metall = M(0x8a909c), metallD = M(0x4a4e5a);
    t = mensch({ haut: kopfW, hose: M(0x6a5a44), hose2: M(0x6a5a44), schuh: M(0xd8a020), schuhForm: [0.9, 0.55, 1.4], oberteil: weste, schulter: federB, aermel: federB, unterarm: federD, hand: M(0xd8a020), keinKopf: true });
    teil(koerper, B(0.44, 0.34, 0.34), westeD, [0, 1.2, 0], [0, 0, 0], [1, 1, 1]);                   // Westen-Taschen
    for (const x of [-0.1, 0.1]) teil(koerper, B(0.12, 0.12, 0.04), weste, [x, 1.17, -0.18], [0, 0, 0], [1, 1, 1], false);
    teil(koerper, B(0.46, 0.05, 0.36), team, [0, 1.32, 0], [0, 0, 0], [1, 1, 1], false);              // Teamstreifen
    teil(koerper, C(0.235, 0.235, 0.06), M(0x4a3420), [0, 0.93, 0]);
    // Federn an Armen und Schwanz
    for (const a of [t.armL, t.armR]) for (let i = 0; i < 4; i++) teil(a, KE(0.05, 0.2, 5), i % 2 ? federD : federB, [Math.sign(a.position.x) * 0.07, -0.1 - i * 0.08, 0.05], [0.4, 0, Math.sign(a.position.x) * 2.6], [1, 1, 0.45], false);
    for (let i = 0; i < 5; i++) teil(koerper, KA(0.04, 0.26), i % 2 ? federD : M(0xf6f2ea), [(i - 2) * 0.055, 0.82, 0.25], [0.75, 0, (i - 2) * 0.15], [1, 1, 0.45]);
    // Drohne auf dem Rücken
    const dr = new THREE.Group(); dr.position.set(0, 1.32, 0.28); koerper.add(dr);
    teil(dr, B(0.2, 0.07, 0.14), metallD, [0, 0, 0]);
    for (const [x, z] of [[-0.14, -0.08], [0.14, -0.08], [-0.14, 0.08], [0.14, 0.08]]) { teil(dr, C(0.012, 0.012, 0.06, 6), metall, [x, 0.03, z], [0, 0, 0], [1, 1, 1], false); teil(dr, C(0.07, 0.07, 0.008, 12), M(0x2a2a34, { opacity: 0.7 }), [x, 0.065, z], [0, 0, 0], [1, 1, 1], false); }
    teil(dr, K(0.025), L(0x46e6ff, 1), [0, 0, -0.075], [0, 0, 0], [1, 1, 1], false);
    extra.drohne = dr;
    // Kopf: weißer Adlerkopf mit gelbem Hakenschnabel
    teil(t.kopf, K(0.24, 22, 16), kopfW, [0, 0, 0], [0, 0, 0], [1, 1.02, 1.06]);
    teil(t.kopf, KE(0.085, 0.24, 12), schnabel, [0, -0.03, -0.31], [-Math.PI / 2 + 0.5, 0, 0], [1, 1, 0.8]);
    teil(t.kopf, K(0.06), schnabel, [0, -0.06, -0.38], [0, 0, 0], [0.8, 1, 0.8]);                     // Haken
    teil(t.kopf, K(0.07), schnabel, [0, 0.0, -0.21], [0, 0, 0], [1.2, 0.6, 0.6], false);
    for (let i = 0; i < 4; i++) teil(t.kopf, KE(0.045, 0.14, 5), kopfW, [(i - 1.5) * 0.06, 0.08 - i * 0.02, 0.2], [1.2, 0, (i - 1.5) * 0.25], [1, 1, 0.5]);   // Nackenfedern
    for (const x of [-0.105, 0.105]) {
      const sx = Math.sign(x);
      teil(t.kopf, K(0.068), M(0xffd23f), [x, 0.04, -0.18], [0, 0, 0], [1, 1.1, 0.6], false);
      teil(t.kopf, K(0.03), schwarz, [x, 0.035, -0.215], [0, 0, 0], [1, 1.1, 0.5], false);
      teil(t.kopf, K(0.012), weiss, [x + 0.012, 0.055, -0.225], [0, 0, 0], [1, 1, 1], false);
      teil(t.kopf, B(0.1, 0.03, 0.03), M(0xd8d2c4), [x, 0.1, -0.19], [0, 0, sx * -0.35], [1, 1, 1], false);   // strenge Brauen
    }
    // Späher-Brille auf der Stirn
    teil(t.kopf, TO(0.245, 0.02, 24), metallD, [0, 0.12, 0.02], [Math.PI / 2 + 0.4, 0, 0], [1, 1, 1], false);
    teil(t.kopf, C(0.06, 0.06, 0.05, 14), metallD, [0.1, 0.19, -0.16], [Math.PI / 2 - 0.8, 0, 0]);
    teil(t.kopf, C(0.048, 0.048, 0.055, 14), L(0x46e6ff, 0.6), [0.1, 0.192, -0.163], [Math.PI / 2 - 0.8, 0, 0], [1, 1, 1], false);
    // Spiralgewehr
    waffe.position.set(0.18, 1.15, -0.42);
    teil(waffe, B(0.08, 0.11, 0.5), metallD, [0, 0, -0.05]);
    teil(waffe, C(0.025, 0.025, 0.4, 10), metall, [0, 0.02, -0.45], [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 6; i++) teil(waffe, TO(0.04, 0.008, 8), L(0x46e6ff, 0.7), [0, 0.02, -0.3 - i * 0.05], [0, 0, 0], [1, 1, 1], false);   // Spirale
    teil(waffe, B(0.05, 0.06, 0.16), team, [0, 0.09, -0.05]);
    teil(waffe, B(0.05, 0.14, 0.07), M(0x4a3420), [0, -0.11, 0.08], [0.3, 0, 0]);
  } else if (id === 'dorian') {
    // 🦡 Doktor Dorian Dachs: Dachs mit Vampir-Umhang, Stehkragen, Monokel und Zepter mit rotem Kristall
    const fellS = M(0x2a2a34), fellW = M(0xf2f0ea), fellG = M(0x8a8a96), anzug = M(0x2a1e30), weste = M(0x7a1a2a), umhang = M(0x1a1420), futter = M(0xb01a30), gold = M(0xe0b040);
    t = mensch({ haut: fellG, hose: anzug, hose2: anzug, schuh: M(0x1a1418), schuhForm: [0.85, 0.5, 1.5], oberteil: weste, schulter: anzug, aermel: anzug, unterarm: anzug, hand: M(0xf2f0ea), keinKopf: true });
    for (let i = 0; i < 3; i++) teil(koerper, K(0.018), gold, [0, 1.06 + i * 0.1, -0.2], [0, 0, 0], [1, 1, 1], false);   // Westenknöpfe
    teil(koerper, KE(0.05, 0.12, 4), fellW, [0, 1.42, -0.15], [Math.PI, 0, 0], [1, 1, 0.5], false);  // Hemdkragen
    teil(koerper, B(0.06, 0.04, 0.03), futter, [0, 1.42, -0.18], [0, 0, 0], [1, 1, 1], false);       // Fliege
    // Umhang mit rotem Futter und hohem Stehkragen
    const um = new THREE.Group(); um.position.set(0, 1.45, 0.08); koerper.add(um);
    teil(um, C(0.24, 0.42, 1.1, 18, ), umhang, [0, -0.55, 0.06], [0.08, 0, 0], [1, 1, 0.55]);
    teil(um, C(0.23, 0.41, 1.08, 18), futter, [0, -0.55, 0.04], [0.08, 0, 0], [0.98, 1, 0.5], false);
    for (const sx of [-1, 1]) teil(um, B(0.2, 0.3, 0.02), futter, [sx * 0.16, 0.12, -0.02], [0.2, sx * 0.5, sx * 0.25]);   // Stehkragen
    teil(um, C(0.27, 0.27, 0.04, 18), team, [0, -0.02, 0.0], [0, 0, 0], [1, 1, 0.6], false);
    // kleine rote Drohnen kreisen um ihn
    const drohnen = new THREE.Group(); drohnen.position.set(0, 1.5, 0); koerper.add(drohnen);
    for (let i = 0; i < 3; i++) { const w = i / 3 * Math.PI * 2; teil(drohnen, K(0.045), L(0xff3a5a, 1), [Math.cos(w) * 0.45, Math.sin(i * 2) * 0.1, Math.sin(w) * 0.45]); }
    extra.drohnen = drohnen;
    // Kopf: Dachs – schwarz mit weißem Streifen und weißen Wangen
    teil(t.kopf, K(0.24, 22, 16), fellS, [0, 0, 0], [0, 0, 0], [1, 0.98, 1.08]);
    teil(t.kopf, K(0.13), fellS, [0, -0.06, -0.2], [0, 0, 0], [0.9, 0.75, 1.1]);                       // Schnauze
    teil(t.kopf, B(0.08, 0.04, 0.44), fellW, [0, 0.21, -0.02], [-0.2, 0, 0], [1, 1, 1]);              // weißer Streifen
    teil(t.kopf, B(0.07, 0.04, 0.18), fellW, [0, 0.06, -0.27], [-0.75, 0, 0], [1, 1, 1], false);
    for (const x of [-0.1, 0.1]) teil(t.kopf, K(0.09), fellW, [x * 1.35, -0.06, -0.12], [0, 0, 0], [0.8, 1, 1.2]);   // weiße Wangen
    teil(t.kopf, K(0.03), schwarz, [0, -0.04, -0.33], [0, 0, 0], [1.3, 0.9, 1], false);               // Nase
    for (const x of [-0.02, 0.02]) teil(t.kopf, KE(0.012, 0.04, 5), weiss, [x, -0.13, -0.27], [Math.PI, 0, 0], [1, 1, 1], false);   // kleine Vampirzähne
    teil(t.kopf, TO(0.035, 0.008, 10, Math.PI), M(0x7a2a2a), [0, -0.11, -0.28], [0.3, 0, Math.PI], [1, 1, 1], false);
    for (const x of [-0.095, 0.095]) {
      teil(t.kopf, K(0.058), weiss, [x, 0.05, -0.19], [0, 0, 0], [1, 1.15, 0.6], false);
      teil(t.kopf, K(0.038), M(0xb01a30), [x, 0.045, -0.215], [0, 0, 0], [1, 1.15, 0.5], false);
      teil(t.kopf, K(0.018), schwarz, [x, 0.045, -0.232], [0, 0, 0], [1, 1.15, 0.5], false);
      teil(t.kopf, K(0.01), weiss, [x + 0.012, 0.064, -0.238], [0, 0, 0], [1, 1, 1], false);
      teil(t.kopf, K(0.07), fellS, [Math.sign(x) * 0.2, 0.15, 0.02], [0, 0, 0], [1, 1, 0.5]);         // runde Ohren
    }
    teil(t.kopf, TO(0.062, 0.01, 14), gold, [0.095, 0.045, -0.235], [0, 0, 0], [1, 1, 1], false);    // Monokel
    teil(t.kopf, C(0.004, 0.004, 0.2, 4), gold, [0.15, -0.05, -0.22], [0, 0, 0.3], [1, 1, 1], false);
    // Zepter mit rotem Kristall
    waffe.position.set(0.2, 1.15, -0.4);
    teil(waffe, C(0.022, 0.026, 0.85, 10), M(0x2a1e30), [0, 0, 0.0], [Math.PI / 2, 0, 0]);
    for (const z of [0.25, -0.2]) teil(waffe, TO(0.03, 0.01, 10), gold, [0, 0, z], [0, 0, 0], [1, 1, 1], false);
    for (let i = 0; i < 4; i++) { const w = i / 4 * Math.PI * 2; teil(waffe, KE(0.015, 0.12, 5), gold, [Math.cos(w) * 0.045, Math.sin(w) * 0.045, -0.47], [-Math.PI / 2 - Math.sin(w) * 0.5, 0, -Math.cos(w) * 0.5]); }
    const kr = new THREE.Group(); kr.position.set(0, 0, -0.56); waffe.add(kr);
    teil(kr, new THREE.OctahedronGeometry(0.08), L(0xff2a4a, 0.9), [0, 0, 0], [0, 0, 0], [0.8, 1.3, 0.8]);
    teil(kr, K(0.13), M(0xff3a5a, { opacity: 0.2, depthWrite: false }), [0, 0, 0], [0, 0, 0], [1, 1, 1], false);
    extra.spitze = kr;
  } else if (id === 'zora') {
    // 🦓 Zora Zebra: gepanzertes Robo-Zebra mit Mähne, Fusionskanone am Arm und Energiespeer
    const weissZ = M(0xf4f4f0), schwarzZ = M(0x1e1e26), panzer = M(0x5a6a7a), panzerD = M(0x3a4654), gold = M(0xe0b040), huf = M(0x2a2a30);
    t = mensch({ haut: weissZ, hose: weissZ, hose2: panzer, schuh: huf, schuhForm: [1.1, 0.75, 1.3], oberteil: panzer, schulter: panzer, aermel: weissZ, unterarm: panzer, hand: panzerD, keinKopf: true });
    // Zebrastreifen an Beinen und Armen
    for (const b of [t.beinL, t.beinR]) for (let i = 0; i < 3; i++) teil(b, TO(0.098, 0.02, 14), schwarzZ, [0, -0.08 - i * 0.07, 0], [Math.PI / 2, 0, 0.2], [1, 1, 1], false);
    for (const a of [t.armL, t.armR]) for (let i = 0; i < 2; i++) teil(a, TO(0.07, 0.016, 12), schwarzZ, [0, -0.1 - i * 0.07, 0], [Math.PI / 2, 0, 0.25], [1, 1, 1], false);
    // breite Brustpanzerung
    teil(koerper, K(0.3), panzer, [0, 1.22, -0.02], [0, 0, 0], [1.25, 1, 0.9]);
    teil(koerper, B(0.36, 0.24, 0.08), team, [0, 1.25, -0.26], [0.1, 0, 0]);
    teil(koerper, C(0.06, 0.06, 0.1, 6), L(0x9ff4ff, 0.8), [0, 1.25, -0.31], [Math.PI / 2, 0, 0], [1, 1, 1], false);   // Energiekern
    teil(koerper, C(0.29, 0.29, 0.1), panzerD, [0, 0.95, 0]);
    for (const a of [t.armL, t.armR]) { teil(a, HALB(0.17), panzer, [0, 0.03, 0], [0, 0, 0], [1, 0.9, 1]); teil(a, TO(0.15, 0.025, 16), team, [0, 0.03, 0], [Math.PI / 2, 0, 0], [1, 1, 1], false); }
    // Energiespeer auf dem Rücken
    const speer = new THREE.Group(); speer.position.set(0, 1.25, 0.3); speer.rotation.z = 0.5; koerper.add(speer);
    teil(speer, C(0.022, 0.022, 1.4, 8), gold, [0, 0, 0]);
    teil(speer, KE(0.06, 0.2, 6), L(0x9ff4ff, 0.8), [0, 0.78, 0]);
    teil(speer, KE(0.05, 0.14, 6), L(0x9ff4ff, 0.8), [0, -0.75, 0], [Math.PI, 0, 0]);
    extra.speer = speer;
    // Hals + Pferdekopf mit Streifen und Mähne
    t.kopf.position.y = 1.78;
    teil(koerper, C(0.11, 0.14, 0.3), weissZ, [0, 1.58, -0.02], [-0.2, 0, 0]);
    for (let i = 0; i < 2; i++) teil(koerper, TO(0.12, 0.02, 12), schwarzZ, [0, 1.53 + i * 0.09, -0.01], [Math.PI / 2 - 0.2, 0, 0], [1, 1, 1], false);
    teil(t.kopf, K(0.22, 22, 16), weissZ, [0, 0, 0], [0, 0, 0], [0.95, 1, 1.05]);
    teil(t.kopf, KA(0.12, 0.14), weissZ, [0, -0.07, -0.2], [Math.PI / 2 + 0.35, 0, 0], [1, 1, 0.9]);   // lange Pferdeschnauze
    teil(t.kopf, K(0.115), schwarzZ, [0, -0.13, -0.33], [0, 0, 0], [1, 0.8, 0.7]);                  // dunkle Nase
    for (const x of [-0.04, 0.04]) teil(t.kopf, K(0.016), M(0x3a3a44), [x, -0.12, -0.42], [0, 0, 0], [1, 1, 1], false);
    for (let i = 0; i < 3; i++) teil(t.kopf, B(0.3, 0.03, 0.04), schwarzZ, [0, 0.13 - i * 0.07, -0.1 + i * 0.03], [0.3, 0, 0], [1, 1, 1], false);   // Kopfstreifen
    for (let i = 0; i < 7; i++) teil(t.kopf, B(0.05, 0.12, 0.07), i % 2 ? schwarzZ : weissZ, [0, 0.2 - i * 0.05, 0.08 + i * 0.05], [0.3 + i * 0.12, 0, 0]);   // Bürstenmähne
    for (const x of [-0.09, 0.09]) {
      const sx = Math.sign(x);
      teil(t.kopf, K(0.058), weiss, [x, 0.04, -0.16], [0, 0, 0], [1, 1.15, 0.6], false);
      teil(t.kopf, K(0.04), M(0x46b4ff), [x, 0.036, -0.185], [0, 0, 0], [1, 1.15, 0.5], false);
      teil(t.kopf, K(0.019), schwarz, [x, 0.036, -0.2], [0, 0, 0], [1, 1.15, 0.5], false);
      teil(t.kopf, K(0.01), weiss, [x + 0.012, 0.055, -0.206], [0, 0, 0], [1, 1, 1], false);
      teil(t.kopf, KE(0.05, 0.16, 8), weissZ, [sx * 0.13, 0.22, 0.02], [0, 0, -sx * 0.3]);           // Ohren
      teil(t.kopf, KE(0.025, 0.06, 6), schwarzZ, [sx * 0.155, 0.3, 0.02], [0, 0, -sx * 0.3], [1, 1, 1], false);
      teil(t.kopf, B(0.04, 0.06, 0.08), panzerD, [sx * 0.2, 0.0, 0.0], [0, 0, 0], [1, 1, 1], false);  // Robo-Ohrteile
    }
    // Fusionskanone am rechten Arm
    waffe.position.set(0.3, 1.12, -0.38);
    teil(waffe, C(0.1, 0.12, 0.5, 12), panzerD, [0, 0, -0.05], [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 3; i++) teil(waffe, TO(0.11, 0.02, 14), team, [0, 0, -0.18 + i * 0.12], [0, 0, 0], [1, 1, 1], false);
    teil(waffe, C(0.07, 0.07, 0.04, 12), L(0x9ff4ff, 0.8), [0, 0, -0.31], [Math.PI / 2, 0, 0], [1, 1, 1], false);
    teil(waffe, B(0.08, 0.1, 0.2), panzer, [0, 0.12, 0.05]);
  } else if (id === 'mimi') {
    // 🐱 Mimi Miez: rot getigerte Katze mit Fliegerbrille, Halstuch, Fliegeranzug und Düsen-Rucksack
    const fell = M(0xf29a3a), fellD = M(0xc8641e), weissF = M(0xfff4e6), rosa = M(0xff9fb0), anzug = M(0x3ab0a0), anzugD = M(0x24786e), metall = M(0xc8ccd6), metallD = M(0x7a808e);
    t = mensch({ haut: fell, hose: anzug, hose2: anzug, schuh: M(0x6a4a3a), schuhForm: [0.8, 0.55, 1.3], oberteil: anzug, schulter: anzugD, aermel: anzug, unterarm: fell, hand: weissF, keinKopf: true });
    teil(koerper, B(0.36, 0.06, 0.3), M(0x6a4a3a), [0, 0.95, 0], [0, 0, 0], [1, 1, 1], false);     // Gürtel
    teil(koerper, K(0.12), weissF, [0, 1.2, -0.12], [0, 0, 0], [1, 1.2, 0.5], false);              // weißer Bauchfleck
    teil(koerper, TO(0.13, 0.045, 16), team, [0, 1.46, 0], [Math.PI / 2, 0, 0]);                   // Halstuch
    teil(koerper, KE(0.08, 0.22, 4), team, [0.06, 1.38, 0.2], [0.6, 0, -0.3], [1, 1, 0.4]);        // flatterndes Tuchende
    // Düsen-Rucksack
    const rucksack = new THREE.Group(); rucksack.position.set(0, 1.2, 0.26); koerper.add(rucksack);
    teil(rucksack, B(0.3, 0.32, 0.12), metallD, [0, 0, 0]);
    for (const x of [-0.1, 0.1]) {
      teil(rucksack, C(0.075, 0.075, 0.42, 14), metall, [x, -0.02, 0.07]);
      teil(rucksack, K(0.075, 14, 8), metall, [x, 0.19, 0.07], [0, 0, 0], [1, 0.6, 1]);
      teil(rucksack, C(0.078, 0.078, 0.04, 14), team, [x, 0.06, 0.07], [0, 0, 0], [1, 1, 1], false);
      teil(rucksack, C(0.05, 0.07, 0.08, 12), metallD, [x, -0.27, 0.07]);
    }
    const flamme = new THREE.Group(); flamme.position.set(0, -0.32, 0.07); rucksack.add(flamme);
    for (const x of [-0.1, 0.1]) {
      teil(flamme, KE(0.05, 0.28, 10), L(0xffb13b, 1.2), [x, -0.12, 0], [Math.PI, 0, 0], [1, 1, 1], false);
      teil(flamme, KE(0.028, 0.18, 8), L(0xfff2a0, 1.5), [x, -0.08, 0], [Math.PI, 0, 0], [1, 1, 1], false);
    }
    extra.flamme = flamme;
    // Schwanz mit weißer Spitze
    const schwanz = new THREE.Group(); schwanz.position.set(0, 0.92, 0.2); koerper.add(schwanz);
    for (let i = 0; i < 6; i++) teil(schwanz, K(0.055 - i * 0.003, 12, 8), i === 5 ? weissF : i % 2 ? fellD : fell, [0, -0.02 + i * 0.07 + i * i * 0.006, 0.06 + i * 0.07]);
    extra.schwanz = schwanz;
    // Kopf
    teil(t.kopf, K(0.25, 22, 16), fell, [0, 0, 0], [0, 0, 0], [1.08, 0.98, 1]);
    teil(t.kopf, K(0.12), weissF, [0, -0.08, -0.18], [0, 0, 0], [1.3, 0.85, 0.8]);                 // Schnäuzchen
    teil(t.kopf, K(0.028), rosa, [0, -0.03, -0.27], [0, 0, 0], [1.2, 0.8, 1], false);              // Näschen
    teil(t.kopf, TO(0.03, 0.008, 10, Math.PI), M(0x7a2a2a), [-0.028, -0.1, -0.255], [0.2, 0, Math.PI], [1, 1, 1], false);
    teil(t.kopf, TO(0.03, 0.008, 10, Math.PI), M(0x7a2a2a), [0.028, -0.1, -0.255], [0.2, 0, Math.PI], [1, 1, 1], false);
    for (let i = 0; i < 3; i++) teil(t.kopf, B(0.04, 0.12, 0.02), fellD, [(i - 1) * 0.07, 0.17, -0.13], [-0.6, 0, (i - 1) * 0.3], [1, 1, 1], false);   // Tigerstreifen
    for (const x of [-0.1, 0.1]) {
      const sx = Math.sign(x);
      teil(t.kopf, K(0.07), weiss, [x, 0.03, -0.19], [0, 0, 0], [1, 1.2, 0.6], false);
      teil(t.kopf, K(0.048), M(0x3ac87a), [x, 0.026, -0.218], [0, 0, 0], [1, 1.2, 0.5], false);
      teil(t.kopf, K(0.02), schwarz, [x, 0.026, -0.238], [0, 0, 0], [0.6, 1.5, 0.5], false);
      teil(t.kopf, K(0.013), weiss, [x + 0.016, 0.05, -0.244], [0, 0, 0], [1, 1, 1], false);
      teil(t.kopf, K(0.035), M(0xff8a9a, { opacity: 0.55 }), [x * 1.6, -0.07, -0.17], [0, 0, 0], [1, 0.6, 0.3], false);
      teil(t.kopf, KE(0.09, 0.16, 4), fell, [sx * 0.15, 0.22, 0.02], [0, Math.PI / 4, sx * -0.35]);   // Ohren
      teil(t.kopf, KE(0.05, 0.1, 4), rosa, [sx * 0.148, 0.21, -0.005], [0, Math.PI / 4, sx * -0.35], [1, 1, 0.6], false);
      for (const w of [-0.12, 0.05]) teil(t.kopf, B(0.16, 0.006, 0.006), weiss, [sx * 0.2, -0.06 + w * 0.2, -0.2], [0, 0, sx * w * 2], [1, 1, 1], false);   // Schnurrhaare
    }
    // Fliegerbrille oben auf dem Kopf
    teil(t.kopf, TO(0.24, 0.022, 24), M(0x6a4a3a), [0, 0.12, 0.02], [Math.PI / 2 + 0.45, 0, 0], [1, 1, 1], false);
    for (const x of [-0.085, 0.085]) {
      teil(t.kopf, C(0.065, 0.065, 0.04, 14), metallD, [x, 0.2, -0.15], [Math.PI / 2 - 0.9, 0, 0]);
      teil(t.kopf, C(0.052, 0.052, 0.045, 14), L(0x8fe3ff, 0.5), [x, 0.202, -0.152], [Math.PI / 2 - 0.9, 0, 0], [1, 1, 1], false);
    }
    // Pfoten-Kanone
    waffe.position.set(0.2, 1.15, -0.38);
    teil(waffe, C(0.06, 0.07, 0.34, 12), M(0xff8ac0), [0, 0, -0.12], [Math.PI / 2, 0, 0]);
    teil(waffe, K(0.09), M(0xfff4e6), [0, 0, -0.32], [0, 0, 0], [1, 1, 0.6]);
    for (let i = 0; i < 4; i++) teil(waffe, K(0.026), rosa, [(i - 1.5) * 0.045, 0.06 - Math.abs(i - 1.5) * 0.02, -0.37], [0, 0, 0], [1, 1, 0.6], false);   // Pfotenballen
    teil(waffe, K(0.04), rosa, [0, -0.02, -0.375], [0, 0, 0], [1.2, 1, 0.6], false);
    teil(waffe, B(0.05, 0.12, 0.07), M(0x6a4a3a), [0, -0.1, 0.0], [0.3, 0, 0]);
    teil(waffe, TO(0.075, 0.015, 12), team, [0, 0, -0.05], [0, 0, 0], [1, 1, 1], false);
  }
  // 🦵 Knie und Ellbogen: alles unterhalb des Gelenks kommt in eine eigene Gruppe, die sich beugen kann
  const gelenk = (glied, y) => {
    const g = new THREE.Group(); g.position.set(0, y, 0);
    for (const c of [...glied.children]) if (c.position.y < y + 0.02) { glied.remove(c); c.position.y -= y; g.add(c); }
    glied.add(g); return g;
  };
  t.kopf.scale.multiplyScalar(1.12);
  const knieL = gelenk(t.beinL, -0.34), knieR = gelenk(t.beinR, -0.34);
  const ellL = gelenk(t.armL, -0.27), ellR = gelenk(t.armR, -0.27);
  // 👀 Augen zum Blinzeln finden (kleine Teile vorne am Kopf auf Augenhöhe)
  const augen = [];
  t.kopf.traverse(c => {
    if (!c.isMesh || c.parent !== t.kopf || c.material === UMRISS) return;
    c.geometry.computeBoundingSphere();
    const r = c.geometry.boundingSphere.radius * Math.max(c.scale.x, c.scale.y);
    if (c.geometry.type !== 'BoxGeometry' && c.position.z < -0.16 && c.position.y > -0.035 && c.position.y < 0.1 && r < 0.09 && Math.abs(c.position.x) > 0.03) { c.userData.sy = c.scale.y; augen.push(c); }
  });
  return { gruppe, koerper, beinL: t.beinL, beinR: t.beinR, armL: t.armL, armR: t.armR, kopf: t.kopf, rumpf: t.rumpf, knieL, knieR, ellL, ellR, augen, waffe, mats, umrisse, extra };
}
function rnd(a, b) { return a + Math.random() * (b - a); }

// =====================================================================
//  WAFFE IN DER HAND (Ich-Perspektive)
// =====================================================================
export function baueWaffeVM(id, farbeHex, teamFarbe) {
  const g = new THREE.Group();
  const M = c => new THREE.MeshToonMaterial({ color: c });
  const L = c => new THREE.MeshBasicMaterial({ color: c });
  const f = new THREE.Color(farbeHex);
  const add = (geo, mat, p, r = [0, 0, 0]) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.rotation.set(...r); g.add(m); return m; };
  const hautFarbe = { bea: 0x2b2b38, bruno: 0x8fa3b8, kiki: 0xffd9b8, nox: 0x2b2b38, rolli: 0xdfe6ee, fritzi: 0x6cc24a, rocky: 0xc98a5f, kai: 0x2b2b3a, greta: 0x5f5a52, zara: 0x3f4ab0, pia: 0x22243a, toni: 0xffffff, walter: 0x8a6a55, lumi: 0xffe6f0, bodo: 0x8a5a36, nora: 0x8e8e96, bella: 0x2a2630, willi: 0x3a3a44, graf: 0xe8dcf0, fina: 0xff8a2a, okti: 0x9a5ad8, fee: 0xffe2cc, koko: 0x9a9aa6, spinella: 0x8a5ac0, schildi: 0x6aa84a, hasi: 0x9aa5b4, lola: 0xf2e6c8, gepa: 0xf0b830, eiko: 0xd8642a, odo: 0x8a5a3a, wanda: 0x7a828e, wasso: 0x3a9ab8, ringo: 0x1e1e2c, mimi: 0xfff4e6, sira: 0xd8a020, dorian: 0xf2f0ea, zora: 0x3a4654 }[id];
  add(K(0.075), M(hautFarbe), [0.02, -0.09, 0.07]);
  add(C(0.05, 0.06, 0.3), M(hautFarbe), [0.04, -0.12, 0.25], [Math.PI / 2 - 0.2, 0, 0]);
  const extra = {};
  if (id === 'bea') {
    add(B(0.09, 0.11, 0.46), M(0x2b2b38), [0, 0, -0.1]);
    add(C(0.03, 0.03, 0.24), M(0x888899), [0, 0.02, -0.42], [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 3; i++) add(TO(0.05, 0.014, 12), L(0xffe066), [0, 0.02, -0.24 - i * 0.07]);
    add(B(0.06, 0.07, 0.12), M(teamFarbe), [0, 0.08, 0.02]);
    add(B(0.02, 0.04, 0.02), L(0xffe066), [0, 0.085, -0.25]);
  } else if (id === 'bruno') {
    add(C(0.1, 0.12, 0.55), M(0x3a3f50), [0, 0, -0.25], [Math.PI / 2, 0, 0]);
    add(C(0.17, 0.17, 0.2, 10), M(0x5f6f82), [0, 0, 0.05], [Math.PI / 2, 0, 0]);
    add(TO(0.11, 0.03, 16), M(teamFarbe), [0, 0, -0.52]);
    add(B(0.26, 0.06, 0.06), M(teamFarbe), [0, 0.14, 0]);
  } else if (id === 'kiki') {
    add(C(0.022, 0.03, 0.55, 8), M(0x8a5a32), [0, 0, -0.15], [Math.PI / 2, 0, 0]);
    add(K(0.07), L(0x9cff70), [0, 0, -0.45]);
    for (let i = 0; i < 5; i++) { const b = add(K(0.05), M(0xff77b7), [Math.cos(i * 1.26) * 0.07, Math.sin(i * 1.26) * 0.07, -0.42]); b.scale.set(1, 0.4, 1); b.rotation.z = i * 1.26; }
    const blatt = add(K(0.06), M(0x7ed957), [0.05, 0.03, -0.25]); blatt.scale.set(1.6, 0.3, 0.8);
  } else if (id === 'nox') {
    add(B(0.06, 0.08, 0.85), M(0x2b2b38), [0, 0, -0.28]);
    add(B(0.07, 0.13, 0.18), M(0x5a3d22), [0, -0.03, 0.1]);
    add(C(0.035, 0.035, 0.3, 12), M(teamFarbe), [0, 0.085, -0.15], [Math.PI / 2, 0, 0]);
    add(C(0.03, 0.03, 0.01, 12), L(0x9fe8ff), [0, 0.085, -0.3], [Math.PI / 2, 0, 0]);
  } else if (id === 'rolli') {
    add(C(0.07, 0.09, 0.42), M(0x7a8594), [0, 0, -0.2], [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 3; i++) add(TO(0.075, 0.015, 14), L(0x46e6ff), [0, 0, -0.18 - i * 0.09]);
    extra.spitze = add(K(0.05), L(0x46e6ff), [0, 0, -0.42]);
    add(B(0.12, 0.04, 0.2), M(teamFarbe), [0, 0.08, -0.05]);
  } else if (id === 'fritzi') {
    add(C(0.045, 0.11, 0.38, 12), M(0x3fa0d0), [0, 0, -0.2], [Math.PI / 2, 0, 0]);
    add(K(0.075), new THREE.MeshToonMaterial({ color: 0xbfefff, transparent: true, opacity: 0.6 }), [0, 0.09, -0.02]);
    add(TO(0.1, 0.02, 14), M(teamFarbe), [0, 0, -0.39]);
  } else if (id === 'rocky') {
    const k = add(K(0.15), M(0xd8343a), [-0.1, -0.05, -0.12]); k.scale.set(1.2, 1, 0.3); k.rotation.y = 0.5;
    add(B(0.045, 0.025, 0.5), M(0x6b4a2b), [0.05, 0.03, -0.42], [0, 0.4, 0]);
    for (let i = 0; i < 4; i++) add(B(0.005, 0.005, 0.5), L(0xdddddd), [0.04 + i * 0.008, 0.045, -0.42], [0, 0.4, 0]);
  } else if (id === 'kai') {
    const stern = new THREE.Group(); stern.position.set(0, 0, -0.2); g.add(stern);
    for (const a of [0, Math.PI / 4]) { const m = new THREE.Mesh(B(0.16, 0.015, 0.045), M(0xd9e2ec)); m.rotation.y = a; stern.add(m); }
    extra.stern = stern;
    const schwert = new THREE.Group(); g.add(schwert);
    const kl = new THREE.Mesh(B(0.035, 0.012, 0.8), M(0xd9e2ec)); kl.position.z = -0.45; schwert.add(kl);
    const gl = new THREE.Mesh(B(0.02, 0.014, 0.8), L(teamFarbe)); gl.position.set(0, 0.008, -0.45); schwert.add(gl);
    const st = new THREE.Mesh(B(0.12, 0.025, 0.035), M(0xe0b040)); st.position.z = -0.04; schwert.add(st);
    schwert.visible = false; extra.schwert = schwert;
  } else if (id === 'greta') {
    add(new THREE.DodecahedronGeometry(0.16), M(0x8a8478), [0, 0, -0.18]);
    add(K(0.06), L(0xff7a1a), [0, 0.03, -0.32]);
    add(TO(0.08, 0.015, 10), L(0xff7a1a), [0, 0, 0.02]);
  } else if (id === 'zara') {
    add(C(0.02, 0.028, 0.6, 8), M(0x5a3d22), [0, 0, -0.18], [Math.PI / 2, 0, 0]);
    add(TO(0.06, 0.015, 12), M(0xe0b040), [0, 0, -0.48]);
    extra.spitze = add(new THREE.OctahedronGeometry(0.065), L(0xff6ad5), [0, 0, -0.52]);
  } else if (id === 'pia') {
    add(K(0.1), M(0xf8f8ff), [0, 0, -0.15]);
    add(K(0.035), M(0xddeeff), [0.05, 0.05, -0.22]);
  } else if (id === 'toni') {
    add(B(0.09, 0.13, 0.32), M(0xe08a1e), [0, 0, -0.08]);
    add(C(0.03, 0.03, 0.22), M(0x9aa5b4), [0, 0.03, -0.33], [Math.PI / 2, 0, 0]);
    add(C(0.055, 0.055, 0.08, 12), M(0x5a5a68), [0, 0.03, -0.22], [Math.PI / 2, 0, 0]);
    add(B(0.035, 0.035, 0.035), L(0x7aff7a), [0, 0.085, 0]);
  } else if (id === 'walter') {
    add(C(0.065, 0.075, 0.5, 12), M(0x4a4f5a), [0, 0, -0.22], [Math.PI / 2, 0, 0]);
    add(C(0.15, 0.065, 0.16, 14), M(0x6a707c), [0, 0, -0.53], [Math.PI / 2, 0, 0]);
    add(B(0.11, 0.14, 0.24), M(0x8a5a32), [0, -0.05, 0.1]);
    add(C(0.09, 0.09, 0.12, 10), M(teamFarbe), [0, 0.01, -0.05], [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 3; i++) { const m = add(K(0.035), M(0xf4c6d0), [0, 0.09, 0.04 - i * 0.08]); m.scale.set(1, 0.6, 1); }
  } else if (id === 'lumi') {
    extra.spitze = add(K(0.08), L(0xffe066), [0, 0.02, -0.3]);
    add(TO(0.11, 0.012, 16), L(0xff8de0), [0, 0.02, -0.3]);
    add(TO(0.11, 0.012, 16), M(teamFarbe), [0, 0.02, -0.3], [Math.PI / 2, 0, 0]);
    add(K(0.12), new THREE.MeshBasicMaterial({ color: 0xff8de0, transparent: true, opacity: 0.25 }), [0, 0.02, -0.3]);
  } else if (id === 'bodo') {
    add(C(0.09, 0.1, 0.3), M(0x9aa5b4), [0.03, -0.1, 0.12], [Math.PI / 2 - 0.2, 0, 0]);
    for (const z of [0.06, 0.18]) add(TO(0.1, 0.016, 14), L(0x46e6ff), [0.03, -0.11, z]);
    add(C(0.06, 0.08, 0.2), M(0x5a6270), [0.02, -0.06, -0.1], [Math.PI / 2, 0, 0]);
    for (const x of [-0.04, 0.08]) add(KE(0.018, 0.08, 6), M(0x5a6270), [x, -0.06, -0.24], [-Math.PI / 2, 0, 0]);
    extra.spitze = add(K(0.05), L(0x46e6ff), [0.02, -0.06, -0.23]);
    add(B(0.04, 0.04, 0.16), M(teamFarbe), [0.03, 0.0, 0.1]);
  } else if (id === 'nora') {
    add(C(0.09, 0.11, 0.55), M(0x2b2b38), [0, 0, -0.24], [Math.PI / 2, 0, 0]);
    add(B(0.2, 0.2, 0.22), M(0x6a6a72), [0, 0, 0.07]);
    for (let i = 0; i < 3; i++) add(TO(0.105, 0.02, 14), L(0xff5fc8), [0, 0, -0.22 - i * 0.1]);
    add(C(0.12, 0.09, 0.08, 14), M(0x9aa5b4), [0, 0, -0.53], [Math.PI / 2, 0, 0]);
    add(B(0.05, 0.05, 0.26), M(teamFarbe), [0, 0.13, 0.05]);
  } else if (id === 'bella') {
    add(C(0.065, 0.065, 0.5), M(0xe0a020), [0, 0, -0.2], [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 2; i++) add(TO(0.068, 0.015, 14), M(0xb87a10), [0, 0, -0.1 - i * 0.1]);
    add(TO(0.068, 0.02, 14), M(teamFarbe), [0, 0, -0.42]);
    add(KE(0.045, 0.14, 10), M(0x2a2630), [0, 0, -0.52], [-Math.PI / 2, 0, 0]);
    add(B(0.045, 0.12, 0.06), M(0x2b2b38), [0, -0.1, 0.0], [0.3, 0, 0]);
  } else if (id === 'willi') {
    add(C(0.1, 0.1, 0.12, 10), M(0x2b2b38), [0, 0, 0.0], [Math.PI / 2, 0, 0]);
    add(C(0.075, 0.075, 0.3, 14), M(0xb8c0c8), [0, 0, -0.22], [Math.PI / 2, 0, 0]);
    add(C(0.077, 0.077, 0.11, 14), M(0xd8343a), [0, 0, -0.22], [Math.PI / 2, 0, 0]);
    add(TO(0.075, 0.012, 14), M(0x7a8490), [0, 0, -0.37]);
    add(B(0.04, 0.04, 0.26), M(teamFarbe), [0, 0.1, -0.08]);
  } else if (id === 'graf') {
    add(B(0.07, 0.09, 0.2), M(0x6b3a2a), [0, 0, -0.02]);
    for (const dx of [-0.022, 0.022]) add(C(0.02, 0.02, 0.32, 8), M(0x5a5a68), [dx, 0.03, -0.25], [Math.PI / 2, 0, 0]);
    add(TO(0.05, 0.012, 12), M(0xe0b040), [0, 0.03, -0.14]);
    add(K(0.022), L(teamFarbe), [0, 0.055, 0.0]);
    add(B(0.05, 0.13, 0.07), M(0x6b3a2a), [0, -0.1, 0.07], [0.4, 0, 0]);
  } else if (id === 'fina') {
    add(TO(0.3, 0.022, 16, Math.PI * 0.7), M(0x8a5a32), [-0.12, 0, 0.15], [0, Math.PI / 2, -Math.PI * 0.35]);
    add(C(0.004, 0.004, 0.54, 4), L(0xffffff), [-0.12, 0, 0.014]);
    add(C(0.028, 0.028, 0.1, 10), M(teamFarbe), [-0.12, 0, -0.15]);
    add(C(0.007, 0.007, 0.56, 5), M(0x6b4226), [-0.11, 0, -0.26], [Math.PI / 2, 0, 0]);
    add(KE(0.02, 0.06, 6), M(0x9aa5b4), [-0.11, 0, -0.56], [-Math.PI / 2, 0, 0]);
    add(B(0.005, 0.045, 0.07), M(teamFarbe), [-0.11, 0, -0.02]);
  } else if (id === 'okti') {
    add(B(0.08, 0.11, 0.3), M(0x2b2b38), [0, 0, -0.12]);
    add(C(0.022, 0.022, 0.14), M(0x9aa5b4), [0, 0.02, -0.34], [Math.PI / 2, 0, 0]);
    add(K(0.055), L(0xb070ff), [0, 0.1, -0.06]);
    add(TO(0.055, 0.01, 12), M(teamFarbe), [0, 0.1, -0.06], [Math.PI / 2, 0, 0]);
    add(B(0.045, 0.14, 0.05), M(teamFarbe), [0, -0.11, -0.16]);
    for (let i = 0; i < 3; i++) add(K(0.018, 8, 6), M(0xffc8e8), [0.04, -0.17, 0.12 + i * 0.07]);
  } else if (id === 'fee') {
    add(C(0.016, 0.022, 0.5, 8), M(0xfff0f6), [0, 0, -0.18], [Math.PI / 2, 0, 0]);
    for (const z of [-0.08, -0.26]) add(TO(0.026, 0.008, 10), M(teamFarbe), [0, 0, z]);
    const sp = add(K(0.05), L(0xffe066), [0, 0, -0.46]);
    for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(K(0.035), L(0xff8ac0)); b.position.set(Math.cos(i * 1.257) * 0.06, Math.sin(i * 1.257) * 0.06, 0.005); b.rotation.z = i * 1.257; b.scale.set(1, 0.55, 0.5); sp.add(b); }
    sp.add(new THREE.Mesh(K(0.11), new THREE.MeshBasicMaterial({ color: 0xffb0e0, transparent: true, opacity: 0.25 })));
    extra.spitze = sp;
  } else if (id === 'koko') {
    add(B(0.075, 0.12, 0.24), M(0x8a5a32), [0, -0.03, 0.12]);
    add(B(0.075, 0.09, 0.3), M(0x8a5a32), [0, 0, -0.14]);
    add(C(0.022, 0.022, 0.55, 10), M(0x9aa5b4), [0, 0.02, -0.55], [Math.PI / 2, 0, 0]);
    add(C(0.04, 0.04, 0.1, 10), L(0x6aff8a), [0, 0.02, -0.34], [Math.PI / 2, 0, 0]);
    add(C(0.028, 0.028, 0.22, 10), M(0x2b2b38), [0, 0.1, -0.14], [Math.PI / 2, 0, 0]);
    add(B(0.08, 0.035, 0.1), M(teamFarbe), [0, 0.055, 0.02]);
  } else if (id === 'spinella') {
    add(B(0.07, 0.1, 0.4), M(0x1c1a22), [0, 0, -0.08]);
    add(B(0.07, 0.12, 0.2), M(0x4a3270), [0, -0.03, 0.18]);
    add(C(0.02, 0.02, 0.7, 10), M(0xc8c8d8), [0, 0.01, -0.62], [Math.PI / 2, 0, 0]);
    add(C(0.032, 0.028, 0.08, 10), M(0x1c1a22), [0, 0.01, -0.98], [Math.PI / 2, 0, 0]);
    add(C(0.05, 0.05, 0.3, 14), M(0x4a3270), [0, 0.12, -0.08], [Math.PI / 2, 0, 0]);
    add(C(0.062, 0.05, 0.05, 14), M(0x1c1a22), [0, 0.12, -0.25], [Math.PI / 2, 0, 0]);
    add(C(0.044, 0.044, 0.01, 14), L(0xd08aff), [0, 0.12, 0.075], [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 4; i++) add(B(0.085, 0.003, 0.003), L(0xffffff), [0, 0.12, 0.082], [0, 0, i * Math.PI / 4]);   // Netz im Okular
    add(TO(0.022, 0.003, 12), L(0xffffff), [0, 0.12, 0.082]);
    add(B(0.075, 0.025, 0.16), M(teamFarbe), [0, 0.05, 0.02]);
  } else if (id === 'schildi') {
    const gewehr = new THREE.Group(), minigun = new THREE.Group(), laeufe = new THREE.Group();
    g.add(gewehr); g.add(minigun); minigun.add(laeufe); laeufe.position.set(0, 0, -0.22); minigun.visible = false;
    const ins = (par, geo, mat, p, r) => { const m = add(geo, mat, p, r); par.add(m); return m; };
    ins(gewehr, B(0.11, 0.13, 0.42), M(0x5a6270), [0, 0, -0.1]);
    ins(gewehr, C(0.035, 0.035, 0.34, 12), M(0x9aa5b4), [0, 0.02, -0.45], [Math.PI / 2, 0, 0]);
    ins(gewehr, B(0.08, 0.07, 0.08), M(0x5a6270), [0, 0.02, -0.62]);
    ins(gewehr, B(0.07, 0.15, 0.08), M(0x5a6a2e), [0, -0.12, -0.16], [-0.15, 0, 0]);
    ins(gewehr, B(0.115, 0.04, 0.18), M(teamFarbe), [0, 0.065, -0.06]);
    ins(gewehr, C(0.025, 0.025, 0.12, 10), M(0x2b2b38), [0, 0.11, -0.1], [Math.PI / 2, 0, 0]);
    ins(minigun, C(0.13, 0.13, 0.3, 16), M(0x5a6270), [0, 0, -0.02], [Math.PI / 2, 0, 0]);
    ins(minigun, TO(0.13, 0.025, 16), M(teamFarbe), [0, 0, -0.17]);
    ins(minigun, C(0.08, 0.08, 0.18, 14), M(0x5a6a2e), [0.17, -0.04, 0.0], [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 6; i++) { const w = i / 6 * Math.PI * 2; ins(laeufe, C(0.022, 0.022, 0.5, 8), M(0x9aa5b4), [Math.cos(w) * 0.065, Math.sin(w) * 0.065, -0.25], [Math.PI / 2, 0, 0]); }
    for (const z of [-0.1, -0.45]) ins(laeufe, C(0.1, 0.1, 0.035, 14), M(0x5a6270), [0, 0, z], [Math.PI / 2, 0, 0]);
    extra.gewehr = gewehr; extra.minigun = minigun; extra.laeufe = laeufe;
  } else if (id === 'hasi') {
    for (const x of [-0.08, 0.08]) {
      add(C(0.07, 0.085, 0.28, 14), M(0xc8d0dc), [x, 0, -0.2], [Math.PI / 2, 0, 0]);
      add(TO(0.08, 0.016, 14), M(teamFarbe), [x, 0, -0.1]);
      add(C(0.055, 0.055, 0.02, 14), L(0x8fe3ff), [x, 0, -0.345], [Math.PI / 2, 0, 0]);
    }
    add(B(0.3, 0.15, 0.22), M(0x6a7484), [0, 0, 0.02]);
    add(B(0.1, 0.03, 0.12), M(teamFarbe), [0, 0.09, 0.0]);
  } else if (id === 'lola') {
    add(B(0.065, 0.1, 0.18), M(0x6a6a78), [0, 0, -0.04]);
    add(B(0.065, 0.12, 0.24), M(0x9a6236), [0, -0.03, 0.16], [0.15, 0, 0]);
    add(C(0.018, 0.018, 0.7, 10), M(0x6a6a78), [0, 0.025, -0.48], [Math.PI / 2, 0, 0]);
    add(C(0.013, 0.013, 0.55, 8), M(0x4a4a58), [0, -0.012, -0.4], [Math.PI / 2, 0, 0]);
    add(B(0.055, 0.055, 0.24), M(0x9a6236), [0, -0.005, -0.27]);
    add(TO(0.04, 0.011, 12), M(0x6a6a78), [0, -0.09, 0.0], [0, Math.PI / 2, 0]).scale.set(1.3, 1, 1);
    add(B(0.06, 0.02, 0.05), M(teamFarbe), [0, -0.005, -0.36]);
    add(B(0.01, 0.035, 0.01), M(0xe0b040), [0, 0.05, -0.82]);
  } else if (id === 'gepa') {
    for (const x of [0, -0.62]) {
      add(B(0.055, 0.07, 0.22), M(0x2a2a38), [x, 0, -0.08]);
      add(B(0.06, 0.028, 0.18), M(0x9aa5b4), [x, 0.045, -0.09]);
      add(C(0.016, 0.016, 0.05, 8), M(0x9aa5b4), [x, 0.02, -0.21], [Math.PI / 2, 0, 0]);
      add(B(0.061, 0.018, 0.09), L(teamFarbe), [x, -0.02, -0.1]);
    }
    add(K(0.075), M(0xf0b830), [-0.62, -0.09, 0.07]);                                                  // linke Pfote
    add(C(0.05, 0.06, 0.3), M(0xf0b830), [-0.64, -0.12, 0.25], [Math.PI / 2 - 0.2, 0, 0]);
  } else if (id === 'eiko') {
    add(C(0.02, 0.024, 0.16, 8), M(0x8a5a32), [0, 0, -0.04], [Math.PI / 2, 0, 0]);
    add(TO(0.024, 0.009, 10), M(teamFarbe), [0, 0, -0.02]);
    const sp = new THREE.Group(); sp.position.set(0, 0.02, -0.14); g.add(sp);
    for (let i = 0; i < 5; i++) {
      const b = new THREE.Group(); b.rotation.set(0, (i - 2) * 0.32, 0); sp.add(b);
      const blatt = new THREE.Mesh(K(0.06, 12, 8), L(i % 2 ? 0xb8e060 : 0xffd84a)); blatt.position.z = -0.12; blatt.scale.set(0.5, 0.12, 1.5); b.add(blatt);
      const ader = new THREE.Mesh(B(0.004, 0.018, 0.15), L(0xfff8c0)); ader.position.set(0, 0.007, -0.12); b.add(ader);
    }
    sp.add(new THREE.Mesh(K(0.04), L(0xfff8a0)));
    const schein = new THREE.Mesh(K(0.16), new THREE.MeshBasicMaterial({ color: 0xd8ff8a, transparent: true, opacity: 0.2 })); schein.position.z = -0.12; sp.add(schein);
    extra.spitze = sp;
  } else if (id === 'odo') {
    const mu = new THREE.Group(); mu.position.set(0, 0.02, -0.12); g.add(mu);
    const ins = (geo, mat, p, r = [0, 0, 0], s = [1, 1, 1]) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.rotation.set(...r); m.scale.set(...s); mu.add(m); return m; };
    ins(KE(0.1, 0.28, 14), M(0xf8e0c8), [0, 0, 0.0], [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 4; i++) ins(TO(0.09 - i * 0.02, 0.015, 14), M(i % 2 ? 0xffa8b8 : 0xf8e0c8), [0, 0, -0.08 + i * 0.055]);
    ins(K(0.11, 16, 12), M(0xf8e0c8), [0, 0, -0.14], [0, 0, 0], [1, 1, 0.55]);
    ins(K(0.085, 14, 10), M(0xffa8b8), [0, 0, -0.19], [0, 0, 0], [1, 1, 0.3]);
    ins(K(0.05), L(0x8fe3ff), [0, 0, -0.205], [0, 0, 0], [1, 1, 0.4]);
    for (let i = 0; i < 4; i++) { const w = i / 4 * Math.PI * 2; ins(KE(0.02, 0.06, 6), M(0xf8e0c8), [Math.cos(w) * 0.11, Math.sin(w) * 0.11, -0.1], [0, 0, w - Math.PI / 2]); }
    ins(TO(0.105, 0.012, 16), M(teamFarbe), [0, 0, -0.04]);
    extra.muschel = mu;
  } else if (id === 'wanda') {
    // Zweihandschwert schräg in der rechten Hand
    const sw = new THREE.Group(); sw.position.set(0.02, -0.07, 0.04); sw.rotation.set(0.45, 0.3, 0.25); g.add(sw);
    const ins = (par, geo, mat, p, r = [0, 0, 0], s = [1, 1, 1]) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.rotation.set(...r); m.scale.set(...s); par.add(m); return m; };
    ins(sw, C(0.024, 0.024, 0.24, 10), M(0x6b4226), [0, 0, 0.05], [Math.PI / 2, 0, 0]);
    ins(sw, K(0.04), M(0xe0b040), [0, 0, 0.19]);
    ins(sw, B(0.3, 0.045, 0.055), M(0x8a94a4), [0, 0, -0.09]);
    for (const s of [-1, 1]) ins(sw, K(0.032), M(0xe0b040), [s * 0.15, 0, -0.09]);
    ins(sw, K(0.026), L(teamFarbe), [0, 0, -0.12], [0, 0, 0], [1, 1, 0.6]);
    const klinge = new THREE.Group(); klinge.position.z = -0.12; sw.add(klinge);
    ins(klinge, B(0.1, 0.022, 0.8), M(0xc8d0dc), [0, 0, -0.4]);
    ins(klinge, B(0.028, 0.026, 0.66), M(0x9fb0c8), [0, 0, -0.36]);
    ins(klinge, KE(0.07, 0.16, 4), M(0xc8d0dc), [0, 0, -0.88], [-Math.PI / 2, 0, Math.PI / 4], [1, 1, 0.22]);
    const glanz = new THREE.Group(); klinge.add(glanz);
    const glanzM = new THREE.MeshBasicMaterial({ color: 0xcfefff, transparent: true, opacity: 0.4, depthWrite: false });
    ins(glanz, B(0.14, 0.045, 0.84), glanzM, [0, 0, -0.41]);
    ins(glanz, KE(0.09, 0.2, 4), glanzM, [0, 0, -0.92], [-Math.PI / 2, 0, Math.PI / 4], [1, 1, 0.3]);
    glanz.visible = false;
    extra.klinge = klinge; extra.glanz = glanz;
  } else if (id === 'wasso') {
    add(C(0.02, 0.026, 0.62, 10), M(0x5a8a9a), [0, 0, -0.18], [Math.PI / 2, 0, 0]);
    for (const z of [-0.05, -0.34]) add(TO(0.028, 0.009, 10), M(teamFarbe), [0, 0, z]);
    for (let i = 0; i < 3; i++) { const w = i / 3 * Math.PI * 2; add(KE(0.015, 0.1, 6), M(0x5a8a9a), [Math.cos(w) * 0.035, Math.sin(w) * 0.035, -0.5], [-Math.PI / 2 - Math.sin(w) * 0.4, 0, -Math.cos(w) * 0.4]); }
    const sp = new THREE.Group(); sp.position.set(0, 0, -0.6); g.add(sp);
    sp.add(new THREE.Mesh(K(0.085, 20, 14), new THREE.MeshBasicMaterial({ color: 0x6ad8ff, transparent: true, opacity: 0.45, depthWrite: false })));
    sp.add(new THREE.Mesh(K(0.04), L(0xe8ffff)));                                                      // heller Kern
    const ring = new THREE.Mesh(TO(0.11, 0.007, 20), L(teamFarbe)); ring.rotation.x = Math.PI / 2; sp.add(ring);
    for (let i = 0; i < 3; i++) { const w = i / 3 * Math.PI * 2; const d = new THREE.Mesh(K(0.018, 10, 8), L(0x9fefff)); d.position.set(Math.cos(w) * 0.12, 0.025, Math.sin(w) * 0.12); sp.add(d); }
    sp.add(new THREE.Mesh(K(0.14), new THREE.MeshBasicMaterial({ color: 0x8fe8ff, transparent: true, opacity: 0.2, depthWrite: false })));
    extra.spitze = sp;
  } else if (id === 'ringo') {
    add(C(0.026, 0.026, 0.36, 10), M(0x7a7f8c), [0, 0.02, -0.3], [Math.PI / 2, 0, 0]);
    add(C(0.058, 0.058, 0.1, 6), M(0x4a4e5a), [0, 0, -0.08], [Math.PI / 2, 0, 0]);
    add(B(0.05, 0.08, 0.14), M(0x7a7f8c), [0, -0.01, 0.0]);
    add(B(0.05, 0.15, 0.07), M(0x8a5230), [0, -0.1, 0.07], [0.35, 0, 0]);
    add(B(0.012, 0.03, 0.02), L(0xe0b040), [0, 0.05, -0.46]);
    add(TO(0.035, 0.01, 10), M(teamFarbe), [0, 0.02, -0.18]);
    const hahn = add(B(0.02, 0.05, 0.03), M(0x4a4e5a), [0, 0.06, 0.06], [0.4, 0, 0]); extra.hahn = hahn;
  } else if (id === 'sira') {
    add(B(0.08, 0.1, 0.42), M(0x4a4e5a), [0, 0, -0.12]);
    add(C(0.022, 0.022, 0.3, 10), M(0x8a909c), [0, 0.02, -0.45], [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 5; i++) add(TO(0.035, 0.007, 8), L(0x46e6ff), [0, 0.02, -0.34 - i * 0.045]);
    add(B(0.05, 0.05, 0.14), M(teamFarbe), [0, 0.075, -0.1]);
    add(B(0.045, 0.13, 0.06), M(0x4a3420), [0, -0.1, 0.06], [0.3, 0, 0]);
  } else if (id === 'dorian') {
    add(C(0.02, 0.024, 0.6, 10), M(0x2a1e30), [0, 0, -0.2], [Math.PI / 2, 0, 0]);
    add(TO(0.028, 0.009, 10), M(0xe0b040), [0, 0, -0.45]);
    const kr = new THREE.Group(); kr.position.set(0, 0, -0.56); g.add(kr);
    const o = new THREE.Mesh(new THREE.OctahedronGeometry(0.07), L(0xff2a4a)); o.scale.set(0.8, 1.3, 0.8); kr.add(o);
    kr.add(new THREE.Mesh(K(0.12), new THREE.MeshBasicMaterial({ color: 0xff3a5a, transparent: true, opacity: 0.2, depthWrite: false })));
    extra.spitze = kr;
  } else if (id === 'zora') {
    add(C(0.05, 0.062, 0.44, 12), M(0x3a4654), [0, 0, -0.2], [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 3; i++) add(TO(0.058, 0.01, 14), M(teamFarbe), [0, 0, -0.1 - i * 0.11]);
    add(C(0.038, 0.038, 0.02, 12), L(0x9ff4ff), [0, 0, -0.42], [Math.PI / 2, 0, 0]);
    add(B(0.05, 0.05, 0.16), M(0x5a6a7a), [0, 0.06, -0.12]);
  } else if (id === 'mimi') {
    add(C(0.05, 0.06, 0.32, 12), M(0xff8ac0), [0, 0, -0.18], [Math.PI / 2, 0, 0]);
    add(K(0.08), M(0xfff4e6), [0, 0, -0.36]).scale.set(1, 1, 0.6);
    for (let i = 0; i < 4; i++) add(K(0.022), M(0xff9fb0), [(i - 1.5) * 0.04, 0.05 - Math.abs(i - 1.5) * 0.018, -0.4]);
    add(K(0.034), M(0xff9fb0), [0, -0.02, -0.41]);
    add(TO(0.065, 0.013, 12), M(teamFarbe), [0, 0, -0.1]);
  }
  g.position.set(0.32, -0.3, -0.6);
  return { gruppe: g, extra };
}
