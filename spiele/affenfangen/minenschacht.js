// =====================================================================
//  ⛏️ MINENSCHACHT – nach der Zeichnung vom Kind (2026-12-30)
//  Alle Zahlen sind Punkte auf dem vergrößerten Foto der Zeichnung (Q macht Meter daraus).
//  Oben auf dem Blatt = Norden = -z. Pinke Striche = Loch in der Wand. Schraffiert = massiver Fels.
//  ≡ = Stiege. Bleistift (außer Schienen) = Erhöhung, auf die man nicht hochklettern kann.
//  3 Höhen: Monster unten (0), alles andere in der Mitte (H), Erhöhungen oben (H + STUFE).
// =====================================================================
import { zeichenKasten } from './zeichnung.js?v=2';
import { fotoMerken } from './texturen.js?v=2';
import { schachTisch } from './schachtisch.js?v=2';

export function minenKarte(w, { MAT, M }) {
  const { THREE, kiste, saeule, deko, malTextur, flecken, zufall } = w;
  const { inPoly, kurve, weg, aufWeg, netz, raster, kasten, wand, block, flaeche, wegeNetz } = zeichenKasten(w, { MAT });
  const V = (x, y, z) => new THREE.Vector3(x, y, z);

  // ---------- 🗺️ Die Zeichnung ----------
  const MASS = 0.07, Q = ([u, v]) => [(u - 500) * MASS, (v - 720) * MASS], QL = l => l.map(Q);
  const HOCH = 8;   // bis zur Höhlendecke (ab der Mitte gemessen)
  const H = 1.6, STUFE = 1.6, DECK = H + 2.6;   // DECK = oben auf der Brücke
  // Alle dicken Striche
  const WAENDE = [
    { l: [[340, 262], [312, 205], [297, 165], [302, 125], [328, 93], [368, 63], [420, 45], [500, 40], [560, 48], [602, 76], [622, 122], [628, 175], [625, 222], [610, 228]] },   // oberer Raum
    { l: [[355, 274], [390, 285], [440, 280], [470, 278], [508, 305], [505, 325]] },
    { l: [[505, 325], [470, 340], [440, 372], [390, 385], [335, 395]] },
    { l: [[550, 245], [580, 300]], dick: 0.7 },
    { l: [[580, 300], [655, 300], [720, 285]] },
    { l: [[655, 300], [700, 320], [738, 358], [757, 415], [755, 468], [715, 500], [665, 505]] },   // Schach-Raum rechts
    { l: [[345, 470], [390, 455], [450, 450], [490, 485], [545, 515], [590, 525]] },
    { l: [[665, 505], [665, 525], [682, 560], [685, 605]] },
    { l: [[608, 224], [640, 232], [700, 210], [760, 210], [830, 228], [880, 262], [925, 320], [955, 385], [968, 450], [975, 520], [980, 585], [955, 615], [932, 628]] },   // Affen-Raum außen
    { l: [[712, 280], [722, 312], [742, 352], [765, 400], [776, 442], [790, 500], [815, 560], [845, 600], [890, 622], [940, 626]] },   // Affen-Raum innen
    { l: [[890, 624], [875, 662], [858, 695]] },   // kleine Kammer bei den Schienen
    { l: [[958, 625], [962, 665], [932, 715], [895, 748]] },
    { l: [[685, 605], [730, 612], [780, 636], [850, 682], [890, 728], [925, 792], [945, 862], [940, 900], [912, 932], [880, 978], [840, 1028], [825, 1038]] },   // großer Raum rechts
    { l: [[825, 1035], [815, 1090], [780, 1170], [730, 1250], [680, 1310], [640, 1330], [560, 1335], [500, 1322], [460, 1282]] },
    { l: [[460, 1282], [510, 1258], [550, 1210], [570, 1140], [576, 1045]] },
    { l: [[460, 1282], [420, 1308], [330, 1340], [250, 1350], [200, 1356], [170, 1385], [130, 1398], [70, 1390], [30, 1360], [15, 1320], [20, 1285], [45, 1250], [90, 1225], [130, 1170], [155, 1145]] },   // Monster-Raum
    { l: [[355, 1232], [410, 1205], [460, 1150], [495, 1080], [505, 1045]] },   // neben der Brücke (unten ist offen)
    { l: [[155, 1145], [150, 1128], [130, 1080], [110, 1000], [100, 890], [60, 870], [40, 800], [35, 730], [55, 690], [75, 660], [75, 590], [80, 520], [100, 480], [122, 480]] },   // linker Gang
    { l: [[122, 480], [80, 465], [60, 440], [70, 400], [110, 355], [180, 330], [240, 335], [300, 360], [340, 400], [345, 470], [330, 520], [290, 540], [230, 540], [195, 525]] },   // kleiner runder Raum
    { l: [[180, 330], [215, 290], [262, 250], [302, 232], [332, 236]] },
    { l: [[255, 338], [300, 310], [345, 292], [358, 274]] },
    { l: [[150, 705], [120, 718], [112, 750], [118, 775], [138, 786]], dick: 0.4 },   // runde Säule „( )“
    { l: [[185, 708], [208, 722], [215, 760], [205, 795], [182, 806]], dick: 0.4 },
  ];
  // Die zwei Durchgänge unter der Brücke [x, y, Radius, Höhe, Boden]
  const LOECHER = [[432, 1184, 36, 2.3, H], [511, 1256, 36, 2.3, H]];
  // Pinke Löcher als saubere Wand mit Loch: [von, bis, Boden] (die Wand reicht von Ecke zu Ecke)
  const PORTALE = [[[326, 232], [362, 280], H], [[338, 395], [345, 470], H], [[742, 350], [772, 445], H], [[178, 330], [257, 338], H], [[888, 624], [960, 625], H + STUFE], [[857, 694], [896, 750], H + STUFE]];
  // Schraffiert = massiver Fels
  const FELSEN = [
    [[195, 542], [232, 546], [290, 545], [330, 522], [346, 470], [390, 455], [450, 450], [490, 485], [545, 515], [590, 525], [604, 600], [540, 622], [500, 665], [488, 745], [430, 655], [380, 628], [320, 632], [248, 690], [230, 662], [195, 652], [188, 575]],
    [[215, 820], [235, 790], [300, 745], [370, 730], [415, 760], [445, 830], [450, 910], [465, 980], [500, 1045], [490, 1070], [450, 1140], [370, 1125], [260, 1085], [230, 1020], [218, 900]],
    [[575, 1035], [732, 1035], [702, 1110], [660, 1165], [580, 1165], [564, 1138]],
    [[212, 1168], [275, 1205], [320, 1222], [358, 1230], [394, 1224], [386, 1234], [350, 1249], [313, 1265], [240, 1283], [180, 1290], [168, 1255], [190, 1213]],   // reicht bis an die Stiege, ohne Spalt
  ];
  const SAEULEN = [[510, 375], [645, 362], [548, 467], [690, 460], [648, 590], [583, 730], [695, 965]];
  // ✏️ Erhöhungen (Bleistift): das Oval (neben den Schienen), der untere Teil vom Affen-Raum, der Halbmond oben
  const AFFEN_OBEN = [[778, 460], [978, 446], [980, 520], [983, 590], [958, 618], [935, 632], [890, 628], [843, 602], [812, 562], [788, 500]];
  // die große Erhöhung im großen Raum: Oval + Plattform, der Graben dazwischen ist aufgefüllt
  const GROSS = [[545, 868], [556, 828], [600, 800], [668, 775], [703, 770], [716, 748], [716, 710], [702, 660], [684, 612], [730, 612], [780, 636], [850, 682], [890, 728], [925, 792], [945, 862], [942, 900], [912, 944], [880, 936], [844, 916], [806, 886], [760, 884], [722, 886], [660, 902], [600, 914], [560, 900]];
  // noch eine Stufe höher: das Oval mit den Schienen
  const OBEN_DRAUF = [[545, 868], [556, 828], [600, 800], [668, 785], [705, 788], [736, 790], [752, 825], [768, 855], [790, 884], [722, 886], [660, 902], [600, 914], [560, 900]];
  const KAMMER = [[890, 620], [945, 624], [966, 660], [936, 718], [896, 754], [858, 724], [848, 692], [874, 660]];
  const MOND = [[398, 140], [432, 166], [466, 174], [500, 166], [534, 140], [532, 178], [504, 204], [466, 212], [428, 204], [400, 178]];
  // ≡ Stiegen: [Weg von unten nach oben, halbe Breite, Stufen, von Höhe, bis Höhe]
  const STIEGEN = [
    [[[148, 1222], [168, 1178], [192, 1134]], 2.6, 8, 0, H],                        // unten links → linker Gang
    [[[248, 1322], [325, 1304], [400, 1272]], 3, 21, 0, DECK],                      // Monster → hinauf auf die Brücke
    [[[678, 686], [696, 725], [714, 765]], 1.6, 8, H, H + STUFE],                    // großer Raum: hinauf, links (im Graben)
    [[[815, 970], [834, 941], [853, 912]], 1.6, 8, H, H + STUFE],                    // großer Raum: hinauf, rechts (Ende der Plattform)
    [[[818, 805], [786, 823], [754, 842]], 1.6, 8, H + STUFE, H + 2 * STUFE],   // von der großen Fläche ganz hinauf
  ];
  // 🌉 Die Brücke: darunter geht der andere Gang durch  [Weg, halbe Breite, Teile, Höhe, Höhe, Unterkante]
  const BRUECKE = [[[400, 1272], [448, 1240], [490, 1195], [518, 1140]], 3.8, 12, DECK, DECK, DECK - 0.3];
  // Alles unterhalb dieser Linie liegt unten (Monster-Raum und Anfang der Gänge)
  const UNTEN = [[-30, 1180], [40, 1150], [120, 1100], [192, 1134], [265, 1172], [320, 1222], [354, 1232], [374, 1286], [392, 1345], [440, 1450], [-30, 1450]];
  const PLATTE = [[-30, -30], [1030, -30], [1030, 1450], ...UNTEN.slice(0, -1).reverse()];
  const SCHIENEN = [
    [[855, 462], [872, 540], [895, 612]],
    [[675, 615], [695, 700], [718, 765], [745, 840], [770, 886]],
  ];
  const AFFEN = [[788, 292], [855, 292], [760, 326], [848, 322], [790, 346], [826, 352], [888, 345], [815, 372], [856, 366], [878, 392], [915, 376], [818, 402], [846, 396], [834, 416]];
  const MONSTER = [[88, 1250], [66, 1292], [120, 1322], [170, 1334], [86, 1356], [130, 1270]];
  const TISCH = Q([598, 418]);
  // Außenrand (für die Bots und den Boden)
  const UMRISS = [...[[460, 1282], [420, 1308], [330, 1340], [250, 1350], [200, 1356], [170, 1385], [130, 1398], [70, 1390], [30, 1360], [15, 1320], [20, 1285], [45, 1250], [90, 1225], [155, 1145], [110, 1000], [100, 890], [60, 870], [40, 800], [35, 730], [75, 660], [75, 590], [100, 480], [60, 440], [70, 400], [110, 355], [180, 330], [262, 250], [302, 232]], ...WAENDE[0].l, ...WAENDE[8].l, [962, 665], [932, 715], [895, 748], ...WAENDE[12].l.slice(5), ...WAENDE[13].l.slice(1)];

  const AUS = QL(UMRISS), UNTENm = QL(UNTEN), LOCHm = LOECHER.map(([u, v, r, hoch = 2.9, boden]) => [...Q([u, v]), r * MASS, hoch, boden]), PORTm = PORTALE.map(([a, b]) => [...Q(a), ...Q(b)]);
  const alsWeg = ([l, breit, n, y0, y1, unter]) => ({ g: weg(QL(l)), breit, n, y0, y1, unter });
  const WEGE = STIEGEN.map(alsWeg), DECKm = alsWeg(BRUECKE);
  const unten = (x, z) => inPoly(x, z, UNTENm);
  // Wie hoch ist der Boden hier?
  const bodenBei = (x, z) => {
    for (const s of WEGE) { const [t, d] = aufWeg(s.g, x, z); if (d < s.breit && !((t === 0 || t === 1) && d > 0.45)) return s.y0 + (s.y1 - s.y0) * Math.min(s.n, Math.floor(t * s.n) + 1) / s.n; }
    if (inPoly(x, z, QL(OBEN_DRAUF))) return H + 2 * STUFE;
    if ([AFFEN_OBEN, GROSS, KAMMER].some(f => inPoly(x, z, QL(f)))) return H + STUFE;
    return unten(x, z) ? 0 : H;
  };
  const NETZ = wegeNetz({ AUSK: AUS, start: Q(AFFEN[0]), hoehe: H + 0.4, box: [-37, -51, 74, 102] });
  const tisch = schachTisch(w, { x: TISCH[0], z: TISCH[1], grund: H });

  // ---------- 🎨 Materialien ----------
  let S = null;
  const stoffe = () => {
    if (S) return S;
    const korn = (grund, farben, anzahl, a, b, o = {}) => M({ map: malTextur(256, (g, n, z) => { g.fillStyle = grund; g.fillRect(0, 0, n, n); flecken(g, n, z, farben, anzahl, a, b); }), roughness: 0.95, ...o });
    const glut = c => M({ color: c, emissive: c, emissiveIntensity: 0.75, roughness: 0.2 });
    S = {
      fels: korn('#7a6656', ['#665446', '#8c7866', '#574a40', '#9a826a'], 500, 3, 16, { side: THREE.DoubleSide }),
      erh: korn('#9a7a5c', ['#8c6e52', '#a8886a', '#94765a'], 250, 6, 26),   // glatter Fels der Erhöhungen
      stufe: korn('#8a7460', ['#7a6552', '#9c856e', '#6c5a4a'], 500, 2, 8),
      boden: korn('#5c4a3a', ['#4a3b2e', '#6e5a46', '#3e3228', '#7a6650'], 600, 2, 9),
      decke: korn('#3a302a', ['#2c241f', '#473a31'], 400, 4, 18),
      holz: M({ color: 0x8a6038, roughness: 0.9 }), brett: M({ color: 0xa87c4a, roughness: 0.85 }),
      stahl: M({ color: 0x9aa2ac, metalness: 0.55, roughness: 0.35 }), dunkel: M({ color: 0x35363c, metalness: 0.45, roughness: 0.5 }),
      lampe: M({ color: 0xfff0c8, emissive: 0xffc860, emissiveIntensity: 1.6 }),
      gelb: M({ color: 0xffd23f, roughness: 0.4 }), rot: M({ color: 0xd8402c, roughness: 0.5 }), blau: M({ color: 0x3a78c8, roughness: 0.5 }),
      erz: [glut(0xffc933), glut(0x4ae0ff), glut(0xb56bff), glut(0x3aff8a), glut(0xff3a5a)],
    };
    fotoMerken({ fels: [S.fels, S.decke, S.stufe], erde: [S.boden], holz: [S.holz], bretter: [S.brett] });
    return S;
  };
  // Netz, das zur Karte gehört (greifbar, wenn art angegeben)
  const netzTeil = (geo, mat, x, y, z, art, ry = 0) => { const m = deko(geo, mat, x, y, z); m.rotation.y = ry; if (art) { m.userData.art = art; w.fassbar.push(m); } return m; };
  const schild = (text, x, y, z, ry, breit, farbe) => {
    const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d');
    g.fillStyle = '#2a1c10'; g.fillRect(0, 0, 512, 128); g.strokeStyle = farbe; g.lineWidth = 6; g.strokeRect(6, 6, 500, 116);
    let gr = 68; do { g.font = `bold ${gr}px sans-serif`; gr -= 4; } while (g.measureText(text).width > 460);
    g.fillStyle = farbe; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, 68);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const m = deko(new THREE.PlaneGeometry(breit, breit / 4), M({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.55 }), x, y, z, false); m.rotation.y = ry; return m;
  };
  const licht = (x, y, z, farbe = 0xffc478, staerke = 16, weit = 20) => { const l = new THREE.PointLight(farbe, staerke, weit, 1.3); l.position.set(x, y, z); w.gruppe.add(l); };
  const laterne = (x, y, z) => {
    deko(new THREE.CylinderGeometry(0.015, 0.015, 0.4, 5), S.dunkel, x, y + 0.34, z, false);
    deko(new THREE.ConeGeometry(0.2, 0.14, 8), S.dunkel, x, y + 0.17, z, false);
    deko(new THREE.CylinderGeometry(0.11, 0.11, 0.24, 8), S.lampe, x, y, z, false);
    deko(new THREE.CylinderGeometry(0.14, 0.14, 0.05, 8), S.dunkel, x, y - 0.14, z, false);
  };
  // 🪵 Stütz-Gestell quer über einen Gang: zwei Pfosten, ein Balken, eine Laterne (alles zum Klettern)
  const gestell = (a, b) => {
    const [x, z] = Q(a), [c, d] = Q(b), l = Math.hypot(c - x, d - z), ry = -Math.atan2(d - z, c - x);
    saeule(x, z, 0.2, 0, 4.2, S.holz); saeule(c, d, 0.2, 0, 4.2, S.holz);
    netzTeil(new THREE.BoxGeometry(l + 0.6, 0.35, 0.4), S.holz, (x + c) / 2, 4.35, (z + d) / 2, 'holz', ry);
    for (let i = 0; i <= l; i += 0.45) w.koll.push({ typ: 'zyl', x: x + (c - x) * i / l, z: z + (d - z) * i / l, r: 0.24, y0: 4.18, y1: 4.52 });
    laterne((x + c) / 2, 3.65, (z + d) / 2);
  };
  // 💎 Ein Häufchen Erz-Kristalle
  const kristalle = (x, y, z, farbe, n, gross, zz) => {
    for (let i = 0; i < n; i++) { const h = gross * (0.6 + zz() * 0.8), o = deko(new THREE.OctahedronGeometry(h * 0.45), S.erz[farbe], x + (zz() - 0.5) * gross * 1.6, y + h * 0.3, z + (zz() - 0.5) * gross * 1.6, false); o.scale.y = 1.8; o.rotation.set((zz() - 0.5) * 0.7, zz() * 6, (zz() - 0.5) * 0.7); }
  };
  const fass = (u, v) => { const [x, z] = Q([u, v]), y0 = bodenBei(x, z) - H; saeule(x, z, 0.5, y0, y0 + 1.2, S.brett); for (const y of [0.25, 0.95]) deko(new THREE.TorusGeometry(0.51, 0.04, 6, 20), S.dunkel, x, y0 + y, z, false).rotation.x = Math.PI / 2; };
  const holzkiste = (u, v, s, y = 0) => { const [x, z] = Q([u, v]); kiste(x - s / 2, y, z - s / 2, x + s / 2, y + s, z + s / 2, S.brett, 'holz'); };

  // ≡ Stiege entlang eines Wegs von der Höhe y0 hinauf bis y1
  const stiegeBauen = ({ g, breit, n, y0, y1, unter = y0 }, mat) => {
    const m = g.pk.length - 1, bei = t => { const f = t * m, i = Math.min(m - 1, Math.floor(f)), a = g.pk[i], b = g.pk[i + 1], k = f - i, dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); return [a[0] + dx * k, a[1] + dz * k, -dz / l * breit, dx / l * breit]; };
    const hoehe = s => y0 + (y1 - y0) * (s + 1) / n;
    for (let s = 0; s < n; s++) {
      const [ax, az, au, av] = bei(s / n), [bx, bz, bu, bv] = bei((s + 1) / n), h = hoehe(s);
      const e = [[ax - au, az - av], [bx - bu, bz - bv], [bx + bu, bz + bv], [ax + au, az + av]], v = [], uv = [];
      const vier = (a, b, c, d, oben) => { v.push(...a, ...b, ...c, ...a, ...c, ...d); for (const q of [a, b, c, a, c, d]) uv.push(...(oben ? [q[0] / 2, q[2] / 2] : [(q[0] + q[2]) / 2, q[1] / 2])); };
      const o = e.map(([x, z]) => [x, h, z]), u = e.map(([x, z]) => [x, unter, z]);
      vier(o[3], o[2], o[1], o[0], true); for (let k = 0; k < 4; k++) { const l = (k + 1) % 4; vier(u[l], u[k], o[k], o[l]); }
      if (unter > y0 || y0 === y1) vier(u[0], u[1], u[2], u[3], true);   // Unterseite der Brücke
      netz(v, uv, mat, 'stein');
      deko(new THREE.BoxGeometry(breit * 2, 0.07, 0.16), S.brett, ax, h - 0.02, az, false).rotation.y = -Math.atan2(av, au);   // ≡ Holzkante an jeder Stufe
    }
    const [a, b, c, d] = kasten(g.pk);
    raster(a - breit, b - breit, c + breit, d + breit, 0.5, (x, z) => { const [t, dd] = aufWeg(g, x, z); return dd < breit && !((t === 0 || t === 1) && dd > 0.45) ? [unter, Math.round(hoehe(Math.min(n - 1, Math.floor(t * n))) * 1000) / 1000] : null; });
  };

  // 🛒 Loren: die 3D-Datei aus dem Spiel
  let loreVorlage = null;
  const lore = (x, z, ry, y) => {
    const platz = new THREE.Group(); platz.position.set(x, y, z); platz.rotation.y = ry; platz.scale.setScalar(0.8); w.gruppe.add(platz);
    w.koll.push({ typ: 'zyl', x, z, r: 0.6, y0: y, y1: y + 0.95 });
    loreVorlage = loreVorlage || import('three/addons/loaders/GLTFLoader.js').then(m => new m.GLTFLoader().loadAsync('assets/models/lore_v8.glb')).then(g => {
      const weg = [];   // Sticker sollen nicht auf der Lore sein
      g.scene.traverse(o => { if (o.isMesh) { o.material.metalness = Math.min(o.material.metalness, 0.25); if (o.material.name.startsWith('sticker')) weg.push(o); } });
      for (const o of weg) o.removeFromParent();
      return g.scene;
    });
    loreVorlage.then(vorlage => {
      if (!platz.parent) return;   // Karte schon gewechselt
      const l = vorlage.clone();
      l.traverse(o => { if (o.isMesh) { o.geometry = o.geometry.clone(); o.castShadow = o.receiveShadow = true; o.userData.art = 'metall'; w.fassbar.push(o); } });
      platz.add(l);
    }).catch(e => { loreVorlage = null; console.warn('Lore lädt nicht', e); });
  };

  return {
    id: 'minenschacht', name: '⛏️ Minenschacht', rand: 52, schach: tisch,
    zimmer: true, hoehlenDecke: HOCH + H,   // Bots klettern nur, wenn das Ziel oben ist, und bleiben nicht an der Decke hängen
    stimmung: { himmel: 0x0c0806, nebel: 0x1c120c, near: 22, far: 75, hemi: 0xffe6c8, boden: 0x8a6a50, hemiI: 1.5, sonne: 0, sonneFarbe: 0xffffff },
    bauen() {
      const S = stoffe(), z = zufall(1230);
      NETZ.neu();

      // ===== 🟫 Boden: unten eine Ebene, darauf die Felsplatte für die Mitte, dazu die Stiegen =====
      {
        const g = netzTeil(new THREE.PlaneGeometry(74, 102), S.boden, 0, 0, 0, 'stein'); g.rotation.x = -Math.PI / 2; g.castShadow = false;
        const uv = g.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 37, uv.getY(i) * 51);
        block(QL(PLATTE), 0, H, S.boden, { schatten: false });
        for (const s of WEGE) stiegeBauen(s, S.stufe);
        stiegeBauen(DECKm, S.brett);   // 🌉
        for (const [u, v] of [[405, 1222], [507, 1215]]) { const [x, zz] = Q([u, v]); saeule(x, zz, 0.2, H, DECK - 0.3, S.holz); }   // Stützen
      }
      // Ab hier wird alles auf der mittleren Höhe gebaut und am Schluss um H angehoben
      const k0H = w.koll.length, c0H = w.gruppe.children.length;
      {
        const d = netzTeil(new THREE.PlaneGeometry(74, 102), S.decke, 0, HOCH, 0, 'stein'); d.rotation.x = Math.PI / 2; d.castShadow = false;   // sieht man nur von unten
        const du = d.geometry.attributes.uv; for (let i = 0; i < du.count; i++) du.setXY(i, du.getX(i) * 30, du.getY(i) * 42);
        w.koll.push({ typ: 'box', x0: -37, x1: 37, y0: HOCH, y1: HOCH + 1, z0: -51, z1: 51 });
      }

      // ===== ✏️ Erhöhungen: glatte Seiten, oben ein normaler Boden =====
      for (const [form, hoch] of [[GROSS, STUFE], [OBEN_DRAUF, 2 * STUFE], [AFFEN_OBEN, STUFE], [KAMMER, STUFE], [MOND, 1]]) {
        const p = QL(form), k0 = w.koll.length, m = block(p, 0, hoch, S.erh);
        m.userData.glatt = true;
        for (let i = k0; i < w.koll.length; i++) w.koll[i].glatt = true;   // nicht greifen, nicht hochklettern
        const o = flaeche(p, hoch + 0.006, S.erh); o.userData.art = 'stein'; w.fassbar.push(o);
        const ou = o.geometry.attributes.uv; for (let i = 0; i < ou.count; i++) ou.setXY(i, ou.getX(i) / 2, ou.getY(i) / 2);
        p.forEach(([a, b], i) => { const [c, d] = p[(i + 1) % p.length], mx = (a + c) / 2, mz = (b + d) / 2, l = Math.hypot(c - a, d - b) || 1, nx = -(d - b) / l * 0.35, nz = (c - a) / l * 0.35; if (bodenBei(mx + nx, mz + nz) > H + hoch - 0.1 && bodenBei(mx - nx, mz - nz) > H + hoch - 0.1) return; deko(new THREE.BoxGeometry(Math.hypot(c - a, d - b) + 0.12, 0.14, 0.16), S.holz, (a + c) / 2, hoch - 0.05, (b + d) / 2, false).rotation.y = -Math.atan2(d - b, c - a); });   // Kante, damit man die Stufe sieht
      }

      // ===== 🧱 Die Felswände =====
      for (const wd of WAENDE) {
        const r = wd.dick || 0.5, pk = kurve(QL(wd.l), 0.4);
        // unten geht die Wand bis ganz hinunter, über den Löchern bleibt ein Sturz
        wand(pk, r, (x, zz) => { if (PORTm.some(([a, b, c, d]) => { const dx = c - a, dz = d - b, t = ((x - a) * dx + (zz - b) * dz) / (dx * dx + dz * dz); return t > 0 && t < 1 && Math.hypot(x - a - dx * t, zz - b - dz * t) < 0.8; })) return null; const loch = LOCHm.find(([a, b, lr]) => Math.hypot(a - x, b - zz) < lr); return loch ? [(loch[4] ?? bodenBei(loch[0], loch[1])) - H + loch[3], HOCH] : [unten(x, zz) ? -H : 0, HOCH]; }, S.fels);   // Sturz überall gleich hoch
        for (let i = 3; i < pk.length - 3; i += 9) if (z() < 0.55) {   // Erz-Adern in der Wand
          const [x, zz] = pk[i], a = pk[i - 1], b = pk[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, s = z() < 0.5 ? 1 : -1, y = 1 + z() * 4;
          if (LOCHm.some(([c, d, lr]) => Math.hypot(c - x, d - zz) < lr + 0.5) || PORTm.some(([a, b, c, d]) => Math.hypot((a + c) / 2 - x, (b + d) / 2 - zz) < Math.hypot(c - a, d - b) / 2 + 0.3)) continue;
          kristalle(x - (b[1] - a[1]) / l * r * s, y, zz + (b[0] - a[0]) / l * r * s, Math.floor(z() * 5), 3, 0.28, z);
        }
      }
      // 🕳️ Wand von P bis Q mit einem Loch in der Mitte; boden = Unterkante vom Loch (unter dem Loch ist Fels, wenn unterZu)
      const portal = (P, Qu, boden, halb, hoch, unterZu) => {
        const [ax, az] = Q(P), [bx, bz] = Q(Qu), l = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / l, uz = (bz - az) / l, mx = (ax + bx) / 2, mz = (az + bz) / 2;
        const teil = (s0, s1, y0, y1) => wand(kurve([[mx + ux * s0, mz + uz * s0], [mx + ux * s1, mz + uz * s1]], 0.4), 0.5, () => [y0, y1], S.fels);
        const y = boden - H;
        teil(-l / 2, -halb, 0, HOCH); teil(halb, l / 2, 0, HOCH); teil(-halb, halb, y + hoch, HOCH);
        if (unterZu) teil(-halb, halb, 0, y);
        const brocken = (a, h) => { const o = deko(new THREE.DodecahedronGeometry(0.17 + z() * 0.1), S.fels, mx + ux * a, h, mz + uz * a, false); o.rotation.set(z() * 6, z() * 6, z() * 6); };
        for (const s of [-1, 1]) for (let h = 0.1; h < hoch; h += 0.27) brocken(s * (halb - 0.4), y + h);
        for (let a = -halb + 0.4; a <= halb - 0.4; a += 0.27) brocken(a, y + hoch + 0.07);
      };
      for (const [a, b, boden] of PORTALE) portal(a, b, boden, 1.7, 2.6, false);
      portal([466, 1114], [570, 1166], DECK, 1.8, 2.6, true);   // 🌉 Ende der Brücke: unten Fels, oben kommt man raus

      // 🪨 Raue Felsbrocken rund um die Löcher
      for (const [x, zz, r, hoch, grund] of LOCHm) {
        let beste = null, bd = 1e9;
        for (const wd of WAENDE) { const pk = kurve(QL(wd.l), 0.4); pk.forEach((p, i) => { const d = Math.hypot(p[0] - x, p[1] - zz); if (d < bd) { bd = d; const a = pk[Math.max(0, i - 1)], b = pk[Math.min(pk.length - 1, i + 1)]; beste = [p[0], p[1], Math.atan2(b[1] - a[1], b[0] - a[0])]; } }); }
        const [mx, mz, wi] = beste, ux = Math.cos(wi), uz = Math.sin(wi), y0 = (grund ?? bodenBei(mx, mz)) - H;
        // kleine Brocken, die halb in der Felskante stecken
        const brocken = (a, y) => { const o = deko(new THREE.DodecahedronGeometry(0.17 + z() * 0.1), S.fels, mx + ux * a, y, mz + uz * a, false); o.rotation.set(z() * 6, z() * 6, z() * 6); };
        for (const s of [-1, 1]) for (let y = 0.1; y < hoch; y += 0.27) brocken(s * (r + 0.12), y0 + y);
        for (let a = -r; a <= r; a += 0.27) brocken(a, y0 + hoch + 0.07);
      }
      // ===== ⬛ Massiver Fels (schraffiert) und die Säulen (schwarze Punkte) =====
      for (const f of FELSEN) block(QL(f), -H, HOCH, S.fels);
      for (const [u, v] of SAEULEN) {
        const [x, zz] = Q([u, v]);
        saeule(x, zz, 0.55, 0, HOCH, S.fels, 'stein');
        for (let i = 0; i < 4; i++) { const o = deko(new THREE.DodecahedronGeometry(0.4 + z() * 0.2), S.fels, x + (z() - 0.5) * 0.7, i < 2 ? 0.1 : HOCH - 0.2, zz + (z() - 0.5) * 0.7, false); o.rotation.set(z() * 6, z() * 6, 0); }
      }

      // ===== 🛤️ Schienen =====
      for (const l of SCHIENEN) {
        const pk = kurve(QL(l), 0.6);
        for (let i = 0; i < pk.length - 1; i++) {
          const [a, b] = pk[i], [c, d] = pk[i + 1], len = Math.hypot(c - a, d - b), ry = -Math.atan2(d - b, c - a), x = (a + c) / 2, zz = (b + d) / 2, y = bodenBei(x, zz) - H;
          deko(new THREE.BoxGeometry(0.22, 0.06, 1.1), S.holz, x, y + 0.03, zz, false).rotation.y = ry;
          for (const s of [-0.36, 0.36]) deko(new THREE.BoxGeometry(len + 0.04, 0.07, 0.08), S.stahl, x - (d - b) / len * s, y + 0.09, zz + (c - a) / len * s, false).rotation.y = ry;
        }
      }
      // 🛒 Loren stehen nur da [Schiene, wo auf der Strecke 0..1]
      for (const [n, t] of [[0, 0.3], [1, 0.02], [1, 0.93]]) {
        const pk = kurve(QL(SCHIENEN[n]), 0.4), i = Math.min(pk.length - 2, Math.floor(t * pk.length)), [a, b] = pk[i], [c, d] = pk[i + 1];
        lore(a, b, Math.atan2(c - a, d - b), bodenBei(a, b) - H);
      }

      // ===== 🪵 Stützgestelle und Laternen =====
      for (const [a, b] of [[[58, 990], [200, 990]], [[82, 590], [198, 590]], [[215, 710], [350, 690]], [[665, 565], [606, 565]], [[505, 700], [640, 640]]]) gestell(a, b);

      // ===== ⛏️ Oben: Ausrüstung und Erze =====
      {
        const [mx, mz] = Q([462, 165]);
        schild('⛏️ AUSRÜSTUNG UND ERZE', ...(([x, zz]) => [x, 4.6, zz])(Q([462, 58])), 0, 6, '#ffd23f');
        // Werkzeug und Erze auf dem Halbmond
        [[418, 168], [444, 190], [466, 194], [490, 188], [514, 168]].forEach(([u, v], i) => { const [x, zz] = Q([u, v]); if (i % 2) { deko(new THREE.BoxGeometry(0.5, 0.06, 0.07), S.holz, x, 1.04, zz).rotation.y = z() * 3; deko(new THREE.BoxGeometry(0.12, 0.1, 0.36), S.dunkel, x + 0.2, 1.05, zz); } else kristalle(x, 1, zz, i % 5, 4, 0.28, z); });
        // Erz-Kisten
        [[340, 115], [350, 160], [590, 110], [595, 165], [390, 70], [540, 70]].forEach(([u, v], i) => { const [x, zz] = Q([u, v]); kiste(x - 0.6, 0, zz - 0.45, x + 0.6, 0.7, zz + 0.45, S.brett, 'holz'); kristalle(x, 0.66, zz, i % 5, 7, 0.34, z); });
        // Spitzhacken-Ständer
        { const [x, zz] = Q([420, 72]); for (const s of [-1.6, 1.6]) saeule(x + s, zz, 0.1, 0, 2.2, S.holz); netzTeil(new THREE.BoxGeometry(3.4, 0.12, 0.14), S.holz, x, 1.9, zz, 'holz');
          for (let i = 0; i < 5; i++) { const a = x - 1.2 + i * 0.6; deko(new THREE.CylinderGeometry(0.04, 0.05, 1.5, 7), S.brett, a, 1.15, zz + 0.12); const k = deko(new THREE.TorusGeometry(0.36, 0.055, 6, 14, Math.PI * 0.7), S.dunkel, a, 1.55, zz + 0.12); k.rotation.z = Math.PI * 0.15; } }
        // Helm-Regal
        { const [x, zz] = Q([520, 68]); for (const y of [0.8, 1.7]) netzTeil(new THREE.BoxGeometry(2.8, 0.1, 0.6), S.brett, x, y, zz, 'holz');
          for (const s of [-1.3, 1.3]) saeule(x + s, zz, 0.08, 0, 1.75, S.holz);
          for (let i = 0; i < 6; i++) { const a = x - 0.85 + (i % 3) * 0.85, y = i < 3 ? 0.86 : 1.76; deko(new THREE.SphereGeometry(0.25, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), [S.gelb, S.rot, S.blau][i % 3], a, y, zz); deko(new THREE.CylinderGeometry(0.3, 0.3, 0.03, 14), [S.gelb, S.rot, S.blau][i % 3], a, y + 0.01, zz, false); deko(new THREE.SphereGeometry(0.07, 8, 6), S.lampe, a, y + 0.1, zz + 0.24, false); } }
        licht(mx, 4.5, mz);
      }

      // ===== ♟️ Schach-Raum =====
      tisch.bauen(S);
      { const [x, zz] = Q([668, 302]); schild('♟️ SCHACH', x, 3.6, zz + 0.7, 0, 3.2, '#fff0cc'); }
      licht(TISCH[0], 4, TISCH[1], 0xffe2b0, 14, 16);

      // ===== 🪣 Fässer und Kisten in den anderen Räumen =====
      for (const [u, v] of [[100, 390], [125, 370], [90, 420], [70, 760], [78, 830], [915, 850], [920, 885], [790, 1130], [520, 1300]]) fass(u, v);
      for (const [u, v, s, y] of [[300, 500, 1.2], [300, 500, 0.8, 1.2], [282, 512, 0.7], [778, 1000, 1.4], [760, 1022, 0.9], [875, 955, 1], [650, 1290, 1.3], [672, 1270, 0.8], [760, 232, 0.9]]) holzkiste(u, v, s, y || 0);
      for (const [u, v, f] of [[200, 500, 1], [905, 790, 0], [640, 1300, 2], [905, 925, 3], [52, 1305, 4], [70, 690, 0]]) { const [x, zz] = Q([u, v]); kristalle(x, bodenBei(x, zz) - H, zz, f, 6, 0.55, z); }
      { const [x, zz] = Q([95, 1240]); schild('💀', x, 1.4, zz, 2.3, 1.6, '#ff5a4a'); }

      // ===== 💡 Licht =====
      for (const [u, v, farbe] of [[200, 430], [850, 360, 0xdfeaff], [890, 650], [680, 690], [840, 920], [600, 1150], [330, 690], [120, 930], [100, 1300, 0xff8060], [360, 1260]]) { const [x, zz] = Q([u, v]); laterne(x, 4.6, zz); licht(x, 4.2, zz, farbe); }

      // ⬆️ Alles von der Mitte anheben
      for (let i = k0H; i < w.koll.length; i++) { w.koll[i].y0 += H; w.koll[i].y1 += H; }
      for (let i = c0H; i < w.gruppe.children.length; i++) w.gruppe.children[i].position.y += H;
    },
    dekoFrei: () => false,
    spawn(i) { const [x, z] = Q(AFFEN[i % AFFEN.length]), r = Math.floor(i / AFFEN.length); return [x + (r % 2) * 0.6, bodenBei(x, z) + 1, z + Math.floor(r / 2) * 0.6]; },
    monsterSpawn(i) { const [x, z] = Q(MONSTER[i % MONSTER.length]); return [x + Math.floor(i / MONSTER.length) * 0.8, 0.6, z]; },
    knastOrt() { const [x, z] = Q([760, 1000]); return [x, H + 1, z]; },
    innen: (x, z) => inPoly(x, z, AUS),
    wander: NETZ.wander, navi: NETZ.navi, fluchtZiel: NETZ.fluchtZiel,
    test: { Q, H, STUFE, wege: NETZ.wege, AFFEN, MONSTER, LOCHm, TISCH, SAEULEN, AUS, STIEGEN, bodenBei, DECK },
    menuKamera: (t, k) => { k.position.set(Math.cos(t) * 26, 78, 34 + Math.sin(t) * 12); k.lookAt(0, 0, 2); },
    update(dt) { tisch.bild(dt); },
  };
}
