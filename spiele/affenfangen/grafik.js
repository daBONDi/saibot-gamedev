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

export function kinoGrafik(renderer, szene, kamera) {
  const handy = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
  let wahl = 'auto'; try { wahl = localStorage.getItem('affenfangen-grafik') || 'auto'; } catch (e) { /* egal */ }
  if (!['auto', 'schoen', 'schnell'].includes(wahl)) wahl = 'auto';
  let stufe = 0, K = null, langsam = 0, mittel = 1 / 60, alt = 0, ruhe = 4;   // stufe: 0 = alles, 1 = weniger Pixel, 2 = ohne Kino-Effekte
  const vollePixel = Math.min(devicePixelRatio, 2);
  const groesse = new THREE.Vector2();
  const start = () => { stufe = wahl === 'schnell' || (wahl === 'auto' && handy) ? 2 : 0; ruhe = 4; langsam = 0; pixel(); };
  function pixel() { const p = stufe ? Math.min(1, vollePixel) : vollePixel; if (renderer.getPixelRatio() !== p && !renderer.xr.isPresenting) { renderer.setPixelRatio(p); if (K) K.composer.setPixelRatio(p); } }
  function bauen() {
    renderer.getDrawingBufferSize(groesse);
    const ziel = new THREE.WebGLRenderTarget(groesse.x, groesse.y, { type: THREE.HalfFloatType, samples: 4, stencilBuffer: true });   // stencil = für echte Bohrlöcher
    const composer = new EffectComposer(renderer, ziel);
    composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(innerWidth, innerHeight);
    const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth / 2, innerHeight / 2), 0.35, 0.5, 1), kino = new ShaderPass(KINO);
    composer.addPass(new RenderPass(szene, kamera)); composer.addPass(bloom); composer.addPass(kino); composer.addPass(new OutputPass());
    K = { composer, bloom, kino };
  }
  start();
  addEventListener('resize', () => { if (K) K.composer.setSize(innerWidth, innerHeight); });
  return {
    get wahl() { return wahl; }, get stufe() { return stufe; }, get an() { return stufe < 2; },
    setzen(w) { wahl = w; try { localStorage.setItem('affenfangen-grafik', w); } catch (e) { /* egal */ } start(); },
    zeichnen(o = {}) {
      const jetzt = performance.now() / 1000, d = Math.min(0.2, jetzt - alt); alt = jetzt;
      if (wahl === 'auto' && stufe < 2 && document.visibilityState === 'visible') {   // 🐢 länger unter 38 Bildern pro Sekunde → eine Stufe runter
        ruhe -= d; mittel += (d - mittel) * 0.05;
        if (ruhe < 0) { langsam = mittel > 1 / 38 ? langsam + d : 0; if (langsam > 3) { stufe++; langsam = 0; ruhe = 4; pixel(); } }
      }
      if (stufe >= 2) { renderer.render(szene, kamera); return; }
      if (!K) bauen();
      K.bloom.strength = o.leuchten ?? 0.22; K.bloom.threshold = o.schwelle ?? 1;
      K.kino.uniforms.tempo.value = o.tempo || 0; K.kino.uniforms.satt.value = o.satt ?? 1.08;
      K.composer.render();
    },
  };
}
