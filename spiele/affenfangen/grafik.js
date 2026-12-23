// ✨ Kino-Grafik: Leuchten (Bloom), weiche Kanten, kräftige Farben, dunkler Bildrand, Tempo-Schlieren.
// Wird das Spiel zu langsam, schaltet es sich im Modus „auto“ von selbst runter.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const KINO = {
  uniforms: { tDiffuse: { value: null }, tempo: { value: 0 }, vignette: { value: 0.3 }, satt: { value: 1.08 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float tempo, vignette, satt; varying vec2 vUv;
    void main(){
      vec2 m = vUv - 0.5; float r = dot(m, m) * 2.0;
      vec3 c = texture2D(tDiffuse, vUv).rgb;
      if (tempo > 0.01) {   // 💨 Schlieren nur am Rand, in der Mitte bleibt alles scharf
        vec3 s = c; float a = tempo * smoothstep(0.12, 0.9, r) * 0.09;
        for (int i = 1; i < 7; i++) s += texture2D(tDiffuse, vUv - m * a * float(i) / 6.0).rgb;
        c = s / 7.0;
      }
      float h = dot(c, vec3(0.2126, 0.7152, 0.0722));
      c = max(vec3(0.0), mix(vec3(h), c, satt));
      c *= 1.0 - vignette * smoothstep(0.25, 1.1, r);
      gl_FragColor = vec4(c, 1.0);
    }`,
};

export function kinoGrafik(renderer, szene, kamera, sonne) {
  const handy = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
  let wahl = 'auto'; try { wahl = localStorage.getItem('affenfangen-grafik') || 'auto'; } catch (e) { /* egal */ }
  if (!['auto', 'schoen', 'schnell'].includes(wahl)) wahl = 'auto';
  let stufe = 0, K = null, langsam = 0, mittel = 1 / 60, alt = 0, ruhe = 2.5, bild = 0, gut = 0, zuViel = false;   // stufe: 0 = alles, 1 = ohne Leuchten, 2 = auch ohne Schatten und mit weniger Bildpunkten
  const vollePixel = Math.min(devicePixelRatio, 2);
  const groesse = new THREE.Vector2();
  const merken = () => { try { localStorage.setItem('affenfangen-grafikstufe2', stufe); } catch (e) { /* egal */ } };
  const start = (neu) => { let m = 1; if (!neu) try { m = +(localStorage.getItem('affenfangen-grafikstufe2') ?? 1); } catch (e) { /* egal */ } if (neu) zuViel = false; gut = 0; stufe = wahl === 'schnell' || (wahl === 'auto' && handy) ? 2 : wahl === 'auto' ? Math.min(2, m) : 0; ruhe = 2.5; langsam = 0; mittel = 1 / 60; };
  function pixelSetzen(p) { if (renderer.getPixelRatio() !== p && !renderer.xr.isPresenting) { renderer.setPixelRatio(p); if (K) K.composer.setPixelRatio(p); } }
  function bauen() {
    renderer.getDrawingBufferSize(groesse);
    const ziel = new THREE.WebGLRenderTarget(groesse.x, groesse.y, { type: THREE.HalfFloatType, samples: vollePixel > 1 ? 0 : 2 });
    const composer = new EffectComposer(renderer, ziel);
    composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(innerWidth, innerHeight);
    const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth / 2, innerHeight / 2), 0.35, 0.5, 1), gr = bloom.setSize.bind(bloom), kino = new ShaderPass(KINO);
    bloom.setSize = (b, h) => gr(b / 2, h / 2);   // Leuchten ist sowieso unscharf → halbe Auflösung reicht
    composer.addPass(new RenderPass(szene, kamera)); composer.addPass(bloom); composer.addPass(kino); composer.addPass(new OutputPass());
    K = { composer, bloom, kino };
  }
  start();
  addEventListener('resize', () => { if (K) K.composer.setSize(innerWidth, innerHeight); });
  return {
    get wahl() { return wahl; }, get stufe() { return stufe; }, get an() { return stufe < 1; },
    setzen(w) { wahl = w; try { localStorage.setItem('affenfangen-grafik', w); } catch (e) { /* egal */ } start(true); merken(); },
    aus() { pixelSetzen(vollePixel); renderer.shadowMap.autoUpdate = true; alt = 0; ruhe = 2.5; },   // andere Karten: alles wie immer
    zeichnen(o = {}) {
      const jetzt = performance.now() / 1000, d = alt ? Math.min(0.25, jetzt - alt) : 1 / 60; alt = jetzt; bild++;
      if (wahl === 'auto' && stufe < 2 && document.visibilityState === 'visible') {   // 🐢 gut eine Sekunde unter 48 Bildern → eine Stufe runter (und fürs nächste Mal merken)
        ruhe -= d; mittel += (d - mittel) * Math.min(1, d * 4);
        if (ruhe < 0) { langsam = mittel > 1 / 48 ? langsam + d : 0; if (langsam > 1.2) { if (stufe === 0) zuViel = true; stufe++; langsam = 0; ruhe = 2; mittel = 1 / 60; merken(); } }
      }
      if (wahl === 'auto' && stufe === 1 && !zuViel && !handy) { gut = ruhe < 0 && mittel < 1 / 55 ? gut + d : 0; if (gut > 4) { stufe = 0; gut = 0; ruhe = 1.5; merken(); } }   // 🚀 läuft locker → Leuchten dazu (nur ein Versuch)
      pixelSetzen(Math.min(vollePixel, stufe === 0 ? 1.1 : stufe === 1 ? 0.9 : 0.75));
      const schatten = stufe < 2; if (sonne.castShadow !== schatten) sonne.castShadow = schatten;
      renderer.shadowMap.autoUpdate = false; if (bild % (stufe ? 3 : 2) === 0) renderer.shadowMap.needsUpdate = true;   // Schatten nicht in jedem Bild neu
      if (stufe >= 1) { renderer.render(szene, kamera); return; }
      if (!K) bauen();
      K.bloom.strength = o.leuchten ?? 0.22; K.bloom.threshold = o.schwelle ?? 1;
      K.kino.uniforms.tempo.value = o.tempo || 0; K.kino.uniforms.satt.value = o.satt ?? 1.08;
      K.composer.render();
    },
  };
}
