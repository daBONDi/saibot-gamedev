// 📺 Warteraum: Wer erwischt wurde, kommt hierher und schaut auf dem großen Bildschirm durch die Augen der Monster.
// Der Raum hängt weit über der Karte, damit die Runde darunter ganz normal weiterläuft.
export function warteraumBauen({ THREE, szene, renderer, affen, istMonster, grVon, auge }) {
  const HOCH = 200;
  let raum = null, ziel, kamera, schild, uhr = 0, bild = 0, nr = 0, wer = null;
  const flach = o => new THREE.MeshBasicMaterial({ fog: false, toneMapped: false, ...o });
  function malen(b, h, f) { const c = document.createElement('canvas'); c.width = b; c.height = h; f(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
  function schrift(text, farbe) { const g = schild.image.getContext('2d'); g.fillStyle = '#0c0a09'; g.fillRect(0, 0, 1024, 128); g.fillStyle = farbe; g.font = 'bold 72px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 512, 68, 990); schild.needsUpdate = true; }
  function bauen() {
    raum = new THREE.Group(); raum.position.y = HOCH; szene.add(raum);
    const kasten = (b, h, t, farbe, x, y, z, seite) => { const o = new THREE.Mesh(new THREE.BoxGeometry(b, h, t), flach({ color: farbe, side: seite ?? THREE.FrontSide })); o.position.set(x, y, z); raum.add(o); return o; };
    kasten(12, 5, 12, 0x2a231f, 0, 2.5, 0, THREE.BackSide);   // der Raum
    kasten(12, 0.02, 12, 0x3d322b, 0, 0.02, 0);
    for (const x of [-4, 0, 4]) kasten(2, 0.06, 0.5, 0xfff0d0, x, 4.95, -2);
    kasten(7.5, 4.25, 0.1, 0x0a0a0a, 0, 2.2, -5.85);   // Rahmen
    ziel = new THREE.WebGLRenderTarget(640, 360); ziel.texture.colorSpace = THREE.SRGBColorSpace;
    const tv = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 4.05), flach({ map: ziel.texture })); tv.position.set(0, 2.2, -5.78); raum.add(tv);
    schild = malen(1024, 128, () => {});
    const s = new THREE.Mesh(new THREE.PlaneGeometry(6, 0.75), flach({ map: schild })); s.position.set(0, 4.6, -5.75); raum.add(s);
    kamera = new THREE.PerspectiveCamera(85, 16 / 9, 0.1, 200); kamera.rotation.order = 'YXZ';
    schrift('📺 MONSTER-CAM', '#ff5a4a');
  }
  return {
    ort: new THREE.Vector3(0, HOCH + 0.5, -0.5),
    weg() { if (raum) raum.visible = false; wer = null; },
    // Jedes Bild, solange ich warte: alle paar Sekunden das nächste Monster, Bild auf den Fernseher malen
    update(dt, vr) {
      if (!raum) bauen();
      raum.visible = true;
      uhr -= dt;
      const monster = [...affen.values()].filter(e => istMonster(e) && !e.knast);
      if (!wer || uhr <= 0 || !monster.includes(wer)) {
        uhr = 7; const neu = monster.length ? monster[nr++ % monster.length] : null;
        if (neu !== wer) { wer = neu; schrift(wer ? `📺 MONSTER-CAM: ${wer.name}` : '📺 MONSTER-CAM', '#ff5a4a'); }
      }
      if (!wer || vr || bild++ % 2) return;
      kamera.position.copy(wer.pos); kamera.position.y += auge * grVon(wer);
      kamera.rotation.set(wer.nick || 0, wer.ry, 0);
      const koerper = wer.monster, sichtbar = koerper && koerper.visible;
      if (koerper) koerper.visible = false;   // sonst schaut man von innen in seinen Kopf
      raum.visible = false;
      const vorher = renderer.getRenderTarget();
      renderer.setRenderTarget(ziel); renderer.render(szene, kamera); renderer.setRenderTarget(vorher);
      raum.visible = true;
      if (koerper) koerper.visible = sichtbar;
    },
  };
}
