// 📺 Monster-Cam: ein Tablet an der Wand zeigt, was die Monster sehen. Es hängt in der Lobby und im Warteraum.
// Wer erwischt wurde, kommt in den Warteraum. Der hängt weit über der Karte, damit die Runde darunter ganz normal weiterläuft.
export function warteraumBauen({ THREE, szene, renderer, affen, grVon, auge, meineKamera }) {
  const HOCH = 200;
  const kameraWeit = w => meineKamera.position.z < -14 || Math.hypot(meineKamera.position.x - w[0], meineKamera.position.z - w[2]) > 24;   // in der Mine oder weit weg: Bild steht
  let raum = null, ziel, kamera, schild, uhr = 0, bild = 0, nr = 0, wer = null;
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
    // 🏢 Warteraum: sieht aus wie die Lobby (weiße Wände, blauer Streifen, Lampen)
    raum = new THREE.Group(); raum.position.y = HOCH; szene.add(raum);
    kasten(raum, 12, 5, 12, 0xb4b6b0, 0, 2.5, 0, THREE.BackSide);
    kasten(raum, 12, 0.02, 12, 0x66686a, 0, 0.02, 0);
    for (const [b, t, x, z] of [[12, 0.04, 0, -5.97], [0.04, 12, -5.97, 0], [0.04, 12, 5.97, 0], [12, 0.04, 0, 5.97]]) kasten(raum, b, 0.3, t, 0x0a6ea8, x, 0.9, z);
    for (const x of [-4, 0, 4]) for (const z of [-3, 2]) kasten(raum, 2, 0.06, 0.5, 0xffffff, x, 4.95, z);
    kamera = new THREE.PerspectiveCamera(85, 16 / 9, 0.1, 200); kamera.rotation.order = 'YXZ';
    schrift('📺 MONSTER-CAM', '#ff5a4a');
  }
  return {
    ort: new THREE.Vector3(0, HOCH + 0.5, -2.2),
    weg() { if (raum) raum.visible = tafel.visible = false; wer = null; },
    // Jedes Bild: alle paar Sekunden das nächste Monster, Bild aufs Tablet malen. wand = Platz in der Lobby, ohne wand = Warteraum
    update(dt, vr, wand) {
      if (!raum) bauen();
      raum.visible = !wand; tafel.visible = true;
      if (wand) { tafel.position.set(wand[0], wand[1], wand[2]); tafel.rotation.y = wand[3]; } else { tafel.position.set(0, HOCH + 2.1, -5.85); tafel.rotation.y = 0; }
      uhr -= dt;
      const monster = [...affen.values()].filter(e => e.lava && !e.knast);
      if (!wer || uhr <= 0 || !monster.includes(wer)) {
        uhr = 7; const neu = monster.length ? monster[nr++ % monster.length] : null;
        if (neu !== wer) { wer = neu; schrift(wer ? `📺 MONSTER-CAM: ${wer.name}` : '📺 MONSTER-CAM', '#ff5a4a'); }
      }
      if (!wer || vr || bild++ % (wand ? 4 : 2) || (wand && (kameraWeit(wand)))) return;
      kamera.position.copy(wer.pos); kamera.position.y += auge * grVon(wer);
      kamera.rotation.set(wer.nick || 0, wer.ry, 0);
      const koerper = wer.monster, sichtbar = koerper && koerper.visible;
      if (koerper) koerper.visible = false;   // sonst schaut man von innen in seinen Kopf
      const r = raum.visible; raum.visible = tafel.visible = false;   // (das Tablet darf sich nicht selbst filmen)
      const vorher = renderer.getRenderTarget();
      renderer.setRenderTarget(ziel); renderer.render(szene, kamera); renderer.setRenderTarget(vorher);
      raum.visible = r; tafel.visible = true;
      if (koerper) koerper.visible = sichtbar;
    },
  };
}
