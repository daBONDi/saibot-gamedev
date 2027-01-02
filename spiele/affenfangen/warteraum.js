// 📺 Monster-Cam: ein Tablet an der Wand zeigt, was die Monster sehen. Es hängt in der Lobby
// (und in der Lobby-Kopie, in der man nach dem Erwischtwerden zuschaut).
export function warteraumBauen({ THREE, szene, renderer, affen, grVon, auge, meineKamera }) {
  const kameraWeit = w => (meineKamera.position.y < 100 && meineKamera.position.z < -14) || Math.hypot(meineKamera.position.x - w[0], meineKamera.position.z - w[2]) > 24 && meineKamera.position.y < 100;   // in der Mine oder weit weg: Bild steht
  let ziel, kamera, schild, uhr = 0, bild = 0, nr = 0, wer = null;
  const flach = o => new THREE.MeshBasicMaterial({ fog: false, toneMapped: false, ...o });
  function malen(b, h, f) { const c = document.createElement('canvas'); c.width = b; c.height = h; f(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
  function schrift(text, farbe) { const g = schild.image.getContext('2d'); g.fillStyle = '#0c0a09'; g.fillRect(0, 0, 1024, 128); g.fillStyle = farbe; g.font = 'bold 72px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 512, 68, 990); schild.needsUpdate = true; }
  let tafel = null;
  const kasten = (eltern, b, h, t, farbe, x, y, z, seite) => { const o = new THREE.Mesh(new THREE.BoxGeometry(b, h, t), flach({ color: farbe, side: seite ?? THREE.FrontSide })); o.position.set(x, y, z); eltern.add(o); return o; };
  function bauen() {
    // 📱 Das Tablet für die Wand (Bildschirm schaut nach +z)
    tafel = new THREE.Group(); szene.add(tafel);
    kasten(tafel, 3.56, 2.5, 0.08, 0x15171c, 0, 0.17, -0.05);
    kasten(tafel, 3.6, 0.07, 0.12, 0x6fd3ff, 0, -1.11, -0.03);
    ziel = new THREE.WebGLRenderTarget(640, 360); ziel.texture.colorSpace = THREE.SRGBColorSpace;
    const tv = new THREE.Mesh(new THREE.PlaneGeometry(3.36, 1.89), flach({ map: ziel.texture })); tafel.add(tv);
    schild = malen(1024, 128, () => {});
    const s = new THREE.Mesh(new THREE.PlaneGeometry(3.36, 0.42), flach({ map: schild })); s.position.y = 1.18; tafel.add(s);
    kamera = new THREE.PerspectiveCamera(85, 16 / 9, 0.1, 200); kamera.rotation.order = 'YXZ';
    schrift('📺 MONSTER-CAM', '#ff5a4a');
  }
  return {
    weg() { if (tafel) tafel.visible = false; wer = null; },
    // Jedes Bild: alle paar Sekunden das nächste Monster, Bild aufs Tablet malen. wand = [x, y, z, Drehung]
    update(dt, vr, wand) {
      if (!tafel) bauen();
      tafel.visible = true; tafel.position.set(wand[0], wand[1], wand[2]); tafel.rotation.y = wand[3];
      uhr -= dt;
      const monster = [...affen.values()].filter(e => e.lava && !e.knast);
      if (!wer || uhr <= 0 || !monster.includes(wer)) {
        uhr = 7; const neu = monster.length ? monster[nr++ % monster.length] : null;
        if (neu !== wer) { wer = neu; schrift(wer ? `📺 MONSTER-CAM: ${wer.name}` : '📺 MONSTER-CAM', '#ff5a4a'); }
      }
      if (!wer || vr || bild++ % 3 || kameraWeit(wand)) return;
      kamera.position.copy(wer.pos); kamera.position.y += auge * grVon(wer);
      kamera.rotation.set(wer.nick || 0, wer.ry, 0);
      const koerper = wer.monster, sichtbar = koerper && koerper.visible;
      if (koerper) koerper.visible = false;   // sonst schaut man von innen in seinen Kopf
      tafel.visible = false;   // (das Tablet darf sich nicht selbst filmen)
      const vorher = renderer.getRenderTarget();
      renderer.setRenderTarget(ziel); renderer.render(szene, kamera); renderer.setRenderTarget(vorher);
      tafel.visible = true;
      if (koerper) koerper.visible = sichtbar;
    },
  };
}
