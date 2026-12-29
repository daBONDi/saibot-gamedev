// =====================================================================
//  🛒 WAREN für den Supermarkt (daecher.js): Schachteln, Dosen, Gläser,
//  Flaschen und Milchpackungen. Die Etiketten sind selbst gemalt.
// =====================================================================
export function warenRegale(w, streuen, regale) {   // regale: [{ x, z0, z1 }]
  const { THREE, deko } = w;
  const M = o => new THREE.MeshStandardMaterial(o);

  // ---------- 🎨 Etiketten ----------
  const bild = (breit, hoch, malen) => {
    const c = document.createElement('canvas'); c.width = breit; c.height = hoch; malen(c.getContext('2d'), breit, hoch);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  };
  const kreis = (g, x, y, r, farbe) => { g.fillStyle = farbe; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const BILDCHEN = {
    flocken(g, x, y) { kreis(g, x, y + 8, 30, '#ffffff'); for (let i = 0; i < 12; i++) kreis(g, x - 18 + (i % 4) * 12 + (i % 3) * 2, y - 2 + Math.floor(i / 4) * 9, 7, i % 2 ? '#f0a020' : '#ffc540'); },
    kringel(g, x, y) { g.strokeStyle = '#6a3418'; g.lineWidth = 7; for (const [a, b] of [[-18, -6], [14, -10], [-4, 14], [22, 16]]) { g.beginPath(); g.arc(x + a, y + b, 10, 0, 7); g.stroke(); } },
    nudeln(g, x, y) { g.strokeStyle = '#ffd860'; g.lineWidth = 4; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(x - 30, y - 18 + i * 6); g.bezierCurveTo(x - 8, y - 34 + i * 6, x + 8, y - 2 + i * 6, x + 30, y - 18 + i * 6); g.stroke(); } },
    blasen(g, x, y) { for (const [a, b, r] of [[-16, 6, 18], [14, -4, 14], [6, 22, 10], [-4, -20, 8], [26, 18, 6]]) { kreis(g, x + a, y + b, r, '#ffffffcc'); kreis(g, x + a - r / 3, y + b - r / 3, r / 4, '#7fd0ff'); } },
    tomate(g, x, y) { kreis(g, x, y + 3, 17, '#e0342a'); g.fillStyle = '#2f8a2a'; g.fillRect(x - 10, y - 17, 20, 6); g.fillRect(x - 2, y - 23, 4, 9); },
    bohne(g, x, y) { for (const [a, b] of [[-13, -4], [12, -6], [0, 11]]) { g.fillStyle = '#8a3a20'; g.beginPath(); g.ellipse(x + a, y + b, 13, 8, a / 20, 0, 7); g.fill(); } },
    erbse(g, x, y) { for (let i = -1; i <= 1; i++) kreis(g, x + i * 17, y + Math.abs(i) * 4, 10, '#8fd040'); },
    erdbeere(g, x, y) { g.fillStyle = '#e0243a'; g.beginPath(); g.moveTo(x - 18, y - 9); g.quadraticCurveTo(x, y - 20, x + 18, y - 9); g.quadraticCurveTo(x + 10, y + 20, x, y + 22); g.quadraticCurveTo(x - 10, y + 20, x - 18, y - 9); g.fill(); g.fillStyle = '#2f8a2a'; g.fillRect(x - 10, y - 19, 20, 6); for (let i = 0; i < 6; i++) kreis(g, x - 8 + (i % 3) * 8, y - 2 + Math.floor(i / 3) * 9, 1.5, '#ffe070'); },
    biene(g, x, y) { kreis(g, x - 7, y - 12, 8, '#ffffff'); kreis(g, x + 7, y - 12, 8, '#ffffff'); g.fillStyle = '#ffca20'; g.beginPath(); g.ellipse(x, y + 2, 18, 12, 0, 0, 7); g.fill(); g.fillStyle = '#222'; g.fillRect(x - 6, y - 9, 4, 22); g.fillRect(x + 4, y - 9, 4, 22); },
    orange(g, x, y) { kreis(g, x, y, 20, '#ff9a18'); kreis(g, x - 6, y - 6, 5, '#ffc870'); g.fillStyle = '#2f8a2a'; g.beginPath(); g.ellipse(x + 10, y - 20, 10, 5, -0.5, 0, 7); g.fill(); },
    zitrone(g, x, y) { g.fillStyle = '#ffe83a'; g.beginPath(); g.ellipse(x, y, 24, 15, -0.3, 0, 7); g.fill(); kreis(g, x + 22, y - 7, 4, '#ffe83a'); },
    tropfen(g, x, y) { g.fillStyle = '#2a8ae0'; g.beginPath(); g.moveTo(x, y - 24); g.quadraticCurveTo(x + 24, y + 8, x, y + 18); g.quadraticCurveTo(x - 24, y + 8, x, y - 24); g.fill(); },
    kuh(g, x, y) { kreis(g, x, y, 18, '#ffffff'); g.fillStyle = '#222'; g.beginPath(); g.ellipse(x - 9, y - 8, 8, 6, 0.5, 0, 7); g.fill(); g.fillStyle = '#ffb0b8'; g.beginPath(); g.ellipse(x, y + 10, 12, 8, 0, 0, 7); g.fill(); for (const s of [-1, 1]) { kreis(g, x + s * 6, y - 1, 3, '#222'); kreis(g, x + s * 4, y + 10, 2, '#8a4a50'); } },
  };
  const schrift = (g, text, x, y, breit, farbe, gr) => {
    do { g.font = `bold ${gr}px sans-serif`; gr--; } while (g.measureText(text).width > breit);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 4; g.strokeStyle = '#00000066'; g.strokeText(text, x, y); g.fillStyle = farbe; g.fillText(text, x, y);
  };
  // hoch = Schachtel (Bild unter der Schrift), sonst rundes Etikett
  const etikett = (grund, streifen, name, zeichen, b = 128, h = 128, platz = b - 14, gross = 1) => bild(b, h, g => {
    g.fillStyle = grund; g.fillRect(0, 0, b, h);
    g.fillStyle = streifen; g.fillRect(0, 0, b, h * 0.3); g.fillRect(0, h - 10, b, 10);
    schrift(g, name, b / 2, h * 0.16, platz, '#ffffff', 30);
    g.translate(b / 2, h * 0.63); g.scale(gross, gross); BILDCHEN[zeichen](g, 0, 0);
  });

  // ---------- 📦 Formen (Boden der Ware = 0) ----------
  const teile = [], blech = M({ color: 0xc8ccd2, metalness: 0.7, roughness: 0.3 });
  const hebe = (geo, y) => { geo.translate(0, y, 0); return geo; };
  const schachtel = (grund, streifen, name, zeichen, tief, hoch, breit) => {
    const vorne = M({ map: etikett(grund, streifen, name, zeichen, 128, Math.round(128 * hoch / breit), 114, zeichen === 'kuh' ? 2 : 1.3), roughness: 0.7 }), seite = M({ color: streifen, roughness: 0.7 });
    return { breit, stueck: [[hebe(new THREE.BoxGeometry(tief, hoch, breit), hoch / 2), [vorne, vorne, seite, seite, seite, seite]]] };
  };
  // rund: das Etikett läuft 2× herum, so sieht man es von beiden Seiten
  const rund = (grund, streifen, name, zeichen, r, hoch) => {
    const t = etikett(grund, streifen, name, zeichen, 128, 128, 74); t.wrapS = THREE.RepeatWrapping; t.repeat.x = 2;
    return M({ map: t, roughness: 0.45 });
  };
  const dose = (grund, streifen, name, zeichen, r = 0.085, hoch = 0.2) => ({ breit: r * 2, stueck: [[hebe(new THREE.CylinderGeometry(r, r, hoch, 14), hoch / 2), [rund(grund, streifen, name, zeichen), blech, blech]]] });
  const glas = (inhalt, streifen, name, zeichen, deckel) => {
    const r = 0.085, hoch = 0.2;
    return { breit: r * 2, stueck: [
      [hebe(new THREE.CylinderGeometry(r, r, hoch, 14), hoch / 2), [rund(inhalt, streifen, name, zeichen), M({ color: inhalt, roughness: 0.2 }), M({ color: inhalt, roughness: 0.2 })]],
      [hebe(new THREE.CylinderGeometry(r * 0.82, r * 0.82, 0.04, 14), hoch + 0.02), M({ color: deckel, metalness: 0.4, roughness: 0.4 })]] };
  };
  const flasche = (saft, streifen, name, zeichen, deckel) => {
    const r = 0.078, fl = M({ color: saft, roughness: 0.15, transparent: true, opacity: 0.85 });
    return { breit: r * 2, stueck: [
      [hebe(new THREE.CylinderGeometry(r, r, 0.07, 12), 0.035), fl],
      [hebe(new THREE.CylinderGeometry(r * 1.02, r * 1.02, 0.15, 12, 1, true), 0.145), rund(saft, streifen, name, zeichen)],
      [hebe(new THREE.CylinderGeometry(0.03, r, 0.11, 12), 0.275), fl],
      [hebe(new THREE.CylinderGeometry(0.032, 0.032, 0.05, 10), 0.355), M({ color: deckel, roughness: 0.4 })]] };
  };
  const milch = (grund, streifen, name) => {
    const b = 0.15, hoch = 0.27, p = schachtel(grund, streifen, name, 'kuh', b, hoch, b);
    const form = new THREE.Shape(); form.moveTo(-b / 2, 0); form.lineTo(b / 2, 0); form.lineTo(0, 0.08); form.closePath();
    const dach = new THREE.ExtrudeGeometry(form, { depth: b, bevelEnabled: false }); dach.translate(0, hoch, -b / 2);
    p.stueck.push([dach, M({ color: streifen, roughness: 0.6 })]); return p;
  };

  // ---------- 🏷️ Sortiment (ausgedachte Sachen) ----------
  const SORTEN = [
    schachtel('#f4c430', '#d8362a', 'KNUSPIS', 'flocken', 0.13, 0.4, 0.26),
    dose('#e8e0d0', '#c8281e', 'TOMATEN', 'tomate'),
    flasche('#ff9a20', '#2f7a2a', 'O-SAFT', 'orange', 0xffffff),
    glas('#c81830', '#7a1020', 'ERDBEERE', 'erdbeere', 0xf4f4f0),
    milch('#dff0ff', '#2a6ad0', 'MILCH'),
    schachtel('#2a58c8', '#1a3a8a', 'NUDELN', 'nudeln', 0.13, 0.34, 0.2),
    dose('#f0d8a0', '#6a3418', 'BOHNEN', 'bohne'),
    flasche('#bfe8ff', '#1a78d0', 'WASSER', 'tropfen', 0x1a58c0),
    schachtel('#ffb0c8', '#6a2a8a', 'KRINGEL', 'kringel', 0.13, 0.38, 0.26),
    glas('#e8a018', '#8a5a10', 'HONIG', 'biene', 0xc89a30),
    schachtel('#2ab0e0', '#e04898', 'BLUBBER', 'blasen', 0.15, 0.36, 0.3),   // Waschpulver
    flasche('#f4e040', '#3a9a3a', 'ZISCH', 'zitrone', 0x2f8a2a),
    dose('#d8f0c8', '#2f7a2a', 'ERBSEN', 'erbse', 0.075, 0.17),
    milch('#fff0d8', '#d87a20', 'KAKAO'),
  ];

  // ---------- 🗄️ Bretter und Einräumen ----------
  const BRETT = M({ color: 0xe8eaee, roughness: 0.5, metalness: 0.2 }), LEISTE = M({ color: 0xd83a3a, roughness: 0.5 });
  const plaetze = SORTEN.map(() => []);
  let fach = 0;
  for (const { x, z0, z1 } of regale) {
    const lang = z1 - z0 - 0.1, mitte = (z0 + z1) / 2;
    for (const y of [0.22, 0.84, 1.46]) for (const s of [-1, 1]) {
      deko(new THREE.BoxGeometry(0.22, 0.04, lang), BRETT, x + s * 0.55, y - 0.02, mitte);
      deko(new THREE.BoxGeometry(0.015, 0.05, lang), LEISTE, x + s * 0.665, y - 0.025, mitte, false);   // Preisleiste
      for (let halb = 0; halb < 2; halb++) {   // jedes Brett: links eine Sorte, rechts eine andere
        const i = (fach++ * 5) % SORTEN.length, abstand = SORTEN[i].breit + 0.025, n = Math.floor(lang / 2 / abstand);
        for (let k = 0; k < n; k++) plaetze[i].push([x + s * 0.555, y, z0 + 0.05 + halb * lang / 2 + (k + 0.5) * lang / 2 / n, 1, 0, 1]);
      }
    }
  }
  SORTEN.forEach((sorte, i) => {
    if (!plaetze[i].length) return;
    for (const [geo, mat] of sorte.stueck) { let k = 0; streuen(plaetze[i].length, geo, mat, () => plaetze[i][k++] || null); }
  });
}
