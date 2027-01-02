// =====================================================================
//  🎡 FREIZEITPARK – nach der Zeichnung vom Kind (2026-12-29)
//  Alle Zahlen sind Punkte auf dem Foto der Zeichnung, X()/Z() machen Meter daraus.
//  Oben auf dem Blatt = Norden = -z.  Pinkes Loch = Notausstieg.
// =====================================================================
import { zeichenKasten } from './zeichnung.js?v=2';
import { fotoMerken } from './texturen.js?v=2';

export function parkKarte(w, { MAT, M, streuen }) {
  const { THREE, kiste, saeule, deko, boden, malTextur, flecken, zufall } = w;
  const { inPoly, linie, raster, flaeche, wand, holzTor, wegeNetz } = zeichenKasten(w, { MAT });
  const V = (x, y, z) => new THREE.Vector3(x, y, z);

  // ---------- 🗺️ Die Zeichnung ----------
  const X = x => (x - 446) * 0.135, Z = y => (y - 770) * 0.135, P = ([x, y]) => [X(x), Z(y)], PL = l => l.map(P);
  // Die dicke schwarze Linie außen herum
  const UMRISS = [[68, 732], [196, 725], [196, 662], [32, 668], [40, 418], [388, 396], [392, 645], [478, 638], [478, 384], [835, 348], [860, 968], [375, 1012], [402, 1165], [200, 1190], [188, 1040], [75, 1050]];
  const AFFEN = [[120, 835], [135, 832], [128, 855], [143, 858], [120, 880], [138, 885], [150, 878], [122, 900], [135, 905], [125, 925], [140, 920], [152, 905]];
  const MONSTER = [[712, 765], [722, 758], [733, 758], [712, 777], [728, 772], [742, 772]];
  const BAEUME = [[145, 782], [152, 998], [466, 718], [533, 545], [528, 588], [798, 376], [812, 408], [815, 432], [800, 462], [793, 488],
    [630, 865], [500, 895], [508, 928], [520, 940], [533, 962], [505, 980], [578, 968], [603, 990], [615, 960], [650, 955], [685, 960], [715, 940], [742, 955], [725, 880], [760, 875], [790, 848], [808, 862], [815, 888], [693, 882], [660, 892], [565, 895]];
  // 👻 Geisterbahn: das schraffierte Rechteck, der Rundweg darin, der Eingang und der Notausstieg
  const GEIST = [32, 396, 392, 665];
  const G = (u, v) => [20 + u / 2.45, 380 + v / 2.45];   // Punkte aus dem vergrößerten Ausschnitt
  const RUND = [[190, 340], [250, 430], [285, 540], [345, 610], [450, 630], [560, 610], [670, 590], [760, 550], [800, 470], [795, 340], [785, 230], [745, 190], [710, 240], [700, 380], [675, 480], [630, 495], [590, 465], [560, 405], [510, 380], [455, 365], [445, 320], [460, 285], [550, 255], [600, 200], [585, 145], [500, 130], [350, 140], [200, 165], [120, 205], [105, 270], [135, 325]].map(([u, v]) => G(u, v));
  const STIEL = [[540, 625], [540, 700]].map(([u, v]) => G(u, v));
  const NOTRAUM = [142, 519, 184.5, 563];
  // 🌿 Labyrinth (Punkte aus dem vergrößerten Ausschnitt)
  const L = l => l.map(([u, v]) => [170 + u / 3.546, 735 + v / 3.546]);
  const HECKEN = [[[70, 195], [60, 100], [355, 80], [640, 70], [725, 65], [745, 190], [755, 255], [795, 255]], [[355, 85], [357, 180]], [[640, 72], [645, 118]], [[650, 163], [725, 155]],
    [[160, 170], [170, 365], [250, 355], [235, 250], [220, 170]], [[240, 262], [350, 242]], [[438, 160], [450, 232], [540, 245], [590, 235], [590, 135]], [[545, 242], [560, 325], [670, 300]],
    [[560, 325], [565, 445], [495, 455], [480, 335], [400, 325], [335, 335], [345, 470], [370, 560]], [[340, 475], [435, 462]], [[75, 345], [85, 500], [100, 640], [112, 760], [95, 785]], [[95, 495], [245, 475]],
    [[370, 550], [230, 575], [232, 625]], [[340, 605], [400, 595], [560, 610]], [[340, 605], [350, 665], [370, 755]], [[238, 695], [350, 662]], [[95, 785], [250, 770], [480, 745]],
    [[660, 725], [800, 695], [790, 560], [780, 440], [772, 330]], [[665, 370], [672, 520], [668, 615]], [[672, 420], [778, 405]], [[555, 540], [680, 525]]].map(L);
  // 🚚 Foodtrucks: [x, y, Schild, Farbe, vorne (+1 = Süden, -1 = Norden)]
  const TRUCKS = [[575, 692, '🍟 POMMES', 0xe23b3b, 1], [660, 683, '🍦 EIS', 0x4ac8e8, 1], [750, 672, '🍕 PIZZA', 0x3fae5a, 1], [618, 830, '🍔 BURGER', 0xff8a2a, -1], [702, 810, '🥞 CRÊPES', 0xa85aff, -1], [785, 795, '🥤 LIMO', 0xff5ab4, -1]];

  const AUS = PL(UMRISS), RUNDm = PL(RUND), STIELm = PL(STIEL), GANG = 2.3;   // halbe Breite vom Geisterbahn-Gang
  const gangAbstand = (x, z) => Math.min(linie(x, z, RUNDm, true), linie(x, z, STIELm));
  const NR = { x0: X(NOTRAUM[0]), z0: Z(NOTRAUM[1]), x1: X(NOTRAUM[2]), z1: Z(NOTRAUM[3]) };
  const imNotraum = (x, z, r = 0) => x > NR.x0 - r && x < NR.x1 + r && z > NR.z0 - r && z < NR.z1 + r;
  const GR = { x0: X(GEIST[0]), z0: Z(GEIST[1]), x1: X(GEIST[2]), z1: Z(GEIST[3]) };
  const dicht = (l, schritt) => {   // Punkte gleichmäßig auf den geraden Strichen verteilen
    const aus = [];
    for (let i = 0; i < l.length - 1; i++) { const [a, b] = l[i], [c, d] = l[i + 1], n = Math.max(1, Math.round(Math.hypot(c - a, d - b) / schritt)); for (let k = 0; k < n; k++) aus.push([a + (c - a) * k / n, b + (d - b) * k / n]); }
    aus.push(l[l.length - 1]); return aus;
  };
  const MAUER = dicht([...AUS, AUS[0]], 0.9); MAUER.pop();
  const NETZ = wegeNetz({ AUSK: AUS, start: P(AFFEN[0]), box: [-57, -58, 114, 116] });
  const nahKoll = (x, z) => Math.min(9, ...w.koll.map(c => c.y0 > 1.5 || c.y1 < 0.2 ? 9 : c.typ === 'box' ? Math.hypot(Math.max(c.x0 - x, 0, x - c.x1), Math.max(c.z0 - z, 0, z - c.z1)) : Math.hypot(x - c.x, z - c.z) - c.r));

  // ---------- 🎨 Materialien ----------
  let S = null;
  const stoffe = () => {
    if (S) return S;
    const korn = (grund, farben, anzahl, a, b, o = {}) => M({ map: malTextur(256, (g, n, z) => { g.fillStyle = grund; g.fillRect(0, 0, n, n); flecken(g, n, z, farben, anzahl, a, b); }), roughness: 0.95, ...o });
    const streifen = (a, b, n) => M({ map: malTextur(128, (g, gr) => { for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect(i * gr / n, 0, gr / n, gr); } }), roughness: 0.7, side: THREE.DoubleSide });
    const farbe = (c, o = {}) => M({ color: c, roughness: 0.5, ...o });
    S = {
      gras: korn('#5fae45', ['#6cbf50', '#4f9a3a', '#78c85a', '#56a33f'], 500, 2, 9), hecke: korn('#3f8c36', ['#52a844', '#31702a', '#62b84e', '#468f3a'], 600, 2, 6, { emissive: 0x12300e }),
      pflaster: korn('#d8b89a', ['#cfa98a', '#e2c4a8', '#c89e80'], 400, 3, 9), mauer: korn('#c86a52', ['#b85c46', '#d67a60', '#a85240'], 400, 3, 12),
      geist: korn('#33244e', ['#261a3c', '#443066', '#1c1230', '#3a1a2c'], 600, 3, 14, { emissive: 0x0c0618 }), geistAussen: korn('#4a3a66', ['#3e3058', '#58467a'], 300, 3, 14), geistBoden: korn('#26222f', ['#302a3c', '#1a1722', '#2c1c24'], 300, 2, 8, { emissive: 0x06040a }),
      dunkelDach: korn('#2a2634', ['#322d3e', '#201d28'], 300, 2, 9),
      karuDach: streifen('#3a7bd5', '#ffe14a', 16), markise: streifen('#e23b3b', '#fff6e8', 8),
      weiss: farbe(0xf4f4f0), rot: farbe(0xe23b3b), blau: farbe(0x3a7bd5), gelb: farbe(0xffd23f), gruen: farbe(0x3fae5a), lila: farbe(0xa85aff), pink: farbe(0xff5ab4), orange: farbe(0xff8a2a),
      gold: M({ color: 0xffc83a, metalness: 0.8, roughness: 0.3 }), stahl: M({ color: 0xd8dde4, metalness: 0.5, roughness: 0.35 }), dunkel: M({ color: 0x2c2d33, metalness: 0.4, roughness: 0.5 }),
      holz: M({ color: 0x8a5c34, roughness: 0.9 }), knochen: M({ color: 0xe9dfc4, roughness: 0.8 }), schwarz: M({ color: 0x08080c, roughness: 1 }),
      bahn: M({ color: 0xe23b3b, metalness: 0.3, roughness: 0.45 }), rutsche: M({ color: 0xffd23f, metalness: 0.3, roughness: 0.2 }),
      pinkLicht: M({ color: 0xff4fb0, emissive: 0xc0207a, emissiveIntensity: 0.9 }), gruenLicht: M({ color: 0x6dff8a, emissive: 0x20c850, emissiveIntensity: 1 }),
      geistWeiss: M({ color: 0xffffff, emissive: 0xbfe8ff, emissiveIntensity: 0.7, transparent: true, opacity: 0.85 }),
      birne: [0xffe14a, 0xff5ab4, 0x6fd3ff, 0x9dff6a].map(c => M({ color: c, emissive: c, emissiveIntensity: 0.8 })),
    };
    S.bunt = [S.rot, S.blau, S.gelb, S.gruen, S.pink, S.lila, S.orange];
    fotoMerken({ wiese: [S.gras], pflaster: [S.pflaster], laub: [S.hecke] });
    return S;
  };
  const schild = (text, x, y, z, ry, breit, farbe, grund = '#1a1426') => {
    const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d');
    g.fillStyle = grund; g.fillRect(0, 0, 512, 128); g.strokeStyle = farbe; g.lineWidth = 6; g.strokeRect(6, 6, 500, 116);
    let gr = 72; do { g.font = `bold ${gr}px sans-serif`; gr -= 4; } while (g.measureText(text).width > 460);
    g.fillStyle = farbe; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, 68);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const m = deko(new THREE.PlaneGeometry(breit, breit / 4), M({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.6 }), x, y, z, false); m.rotation.y = ry; return m;
  };
  const licht = (x, y, z, farbe, staerke, weit) => { const l = new THREE.PointLight(farbe, staerke, weit, 1.4); l.position.set(x, y, z); w.gruppe.add(l); return l; };

  // ---------- 🎠 Bewegliches ----------
  const F = { schreck: [], augen: [], aktiv: null, pause: 0, knarz: 3, blitzLicht: null, platten: [], pferde: [], gondeln: [], geister: [], flacker: [], rad: null, karuDeko: null, karuDreh: { x: 0, z: 0, w: 0 }, karuAlt: null, bahn: null, geistWagen: null, rutsche: [] };
  const parkZeit = () => (Date.now() / 1000) % 100000;   // gleiche Zeit bei allen Spielern (online)
  // Bewegliche Plattform: Kollision + Mesh fahren zusammen, c.bew merkt sich, wie weit sie sich bewegt hat
  const plattform = (bx, by, bz, mat, art = 'holz') => {
    const m = deko(new THREE.BoxGeometry(bx * 2, by * 2, bz * 2), mat, 0, -50, 0); m.userData.art = art; m.userData.fahrt = true; w.fassbar.push(m);
    const c = { typ: 'box', x0: 0, y0: -60, z0: 0, x1: 0, y1: -59, z1: 0, bew: { x: 0, y: 0, z: 0 } };
    w.koll.push(c);
    let da = false;
    const p = { m, c,
      setzen(x, y, z) {
        const b = c.bew;
        if (da) { b.x = x - m.position.x; b.y = y - m.position.y; b.z = z - m.position.z; if (Math.abs(b.x) + Math.abs(b.y) + Math.abs(b.z) > 3) b.x = b.y = b.z = 0; }
        da = true; m.position.set(x, y, z);
        c.x0 = x - bx; c.x1 = x + bx; c.y0 = y - by; c.y1 = y + by; c.z0 = z - bz; c.z1 = z + bz;
      },
      weg() { da = false; c.x0 = c.x1 = 0; c.y0 = -60; c.y1 = -59; c.z0 = c.z1 = 0; b0(c.bew); } };
    F.platten.push(p);
    return p;
  };
  const b0 = b => { b.x = b.y = b.z = 0; };
  // Teil, an dem man sich festhalten kann und das einen mitnimmt
  const griff = (eltern, geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = true; m.userData.art = 'metall'; m.userData.fahrt = true; eltern.add(m); w.fassbar.push(m); return m; };
  const nurDa = (eltern, geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = true; eltern.add(m); return m; };

  // ---------- 🎢 Achterbahn: Strecke mit Looping ----------
  const STATION_Y = 1.6, LR = 5, LX = X(712), LZ = Z(385), LV = 1.8;
  const strecke = () => {
    const pk = (x, y, h) => V(X(x), h, Z(y));
    const vor = [pk(640, 529, STATION_Y), pk(700, 530, STATION_Y), pk(745, 522, 2.6), pk(768, 495, 6), pk(771, 455, 10), pk(767, 420, 6), pk(755, 396, 2.4), V(LX + 4, 1.8, LZ), V(LX, 1.8, LZ)];
    const nach = [V(LX, 1.8, LZ + LV), V(LX - 4, 2.2, LZ + LV), pk(650, 397, 4), pk(612, 395, 8), pk(575, 396, 5), pk(545, 402, 2.5), pk(525, 420, 4.5), pk(520, 455, 2), pk(527, 492, 3), pk(550, 520, 1.8), pk(590, 529, STATION_Y), pk(640, 529, STATION_Y)];
    const liste = [];
    const dazu = (punkte) => { const k = new THREE.CatmullRomCurve3(punkte, false, 'centripetal'); k.arcLengthDivisions = 800; for (const p of k.getSpacedPoints(Math.round(k.getLength() / 0.25))) liste.push({ p, loop: null }); };
    dazu(vor);
    for (let i = 1; i < 126; i++) { const a = i / 126 * Math.PI * 2; liste.push({ p: V(LX - LR * Math.sin(a), 1.8 + LR * (1 - Math.cos(a)), LZ + LV * a / (Math.PI * 2)), loop: V(LX, 1.8 + LR, LZ + LV * a / (Math.PI * 2)) }); }
    dazu(nach);
    // Länge, Richtung und „oben“ für jeden Punkt
    let s = 0;
    liste.forEach((q, i) => {
      if (i) s += q.p.distanceTo(liste[i - 1].p); q.s = s;
      q.t = liste[Math.min(liste.length - 1, i + 1)].p.clone().sub(liste[Math.max(0, i - 1)].p).normalize();
      const oben = q.loop ? q.loop.clone().sub(q.p).normalize() : V(0, 1, 0);
      q.o = oben.addScaledVector(q.t, -oben.dot(q.t)).normalize();
      q.r = q.t.clone().cross(q.o).normalize();
    });
    // Fahrplan: der Wagen fährt immer gleich (für alle Spieler gleich), 6 s Halt am Bahnhof
    const lang = s, punkt = d => { let a = 0, b = liste.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (liste[m].s <= d) a = m; else b = m; } return [liste[a], liste[b], (d - liste[a].s) / Math.max(1e-6, liste[b].s - liste[a].s)]; };
    const start = 0, plan = [];
    let d = start;
    while (d < lang) {
      const [a, b, k] = punkt(d), y = a.p.y + (b.p.y - a.p.y) * k;
      let v = Math.max(5, Math.min(12, Math.sqrt(Math.max(0, 2 * 9.8 * (13 - y))) * 0.7));
      if (y < 2.2 && (d > lang - 14 || d < 8)) v = Math.min(v, 3 + Math.min(d, lang - d) * 0.3);
      d += v * 0.05; plan.push(Math.min(d, lang));
    }
    return { liste, lang, punkt, plan, halt: 6, dauer: plan.length * 0.05 + 6 };
  };

  // ---------- 🚚 Foodtruck zum Reingehen ----------
  const truck = (px, py, text, farbe, vorne, k) => {
    const [x, z] = P([px, py]), B = 3.2, T = 2.1, H = 3, D = 0.2, lack = M({ color: farbe, roughness: 0.4 });
    const tuerZ = 0.9;   // halbe Breite der Tür (rechts)
    kiste(x - B, 0, z - T, x - B + D, H, z + T, lack, 'metall');                                             // links zu
    kiste(x + B - D, 0, z - T, x + B, H, z - tuerZ, lack, 'metall'); kiste(x + B - D, 0, z + tuerZ, x + B, H, z + T, lack, 'metall'); kiste(x + B - D, 2.5, z - tuerZ, x + B, H, z + tuerZ, lack, 'metall');   // Tür
    const hinten = z - vorne * T, vz = z + vorne * T, q = (a, b) => [Math.min(a, b), Math.max(a, b)];
    { const [a, b] = q(hinten, hinten + vorne * D); kiste(x - B + D, 0, a, x + B - D, H, b, lack, 'metall'); }
    { const [a, b] = q(vz, vz - vorne * D);                                                                  // vorne mit Verkaufsfenster
      kiste(x - B + D, 0, a, x + B - D, 1.15, b, lack, 'metall'); kiste(x - B + D, 2.35, a, x + B - D, H, b, lack, 'metall');
      kiste(x - B + D, 1.15, a, x - 1.9, 2.35, b, lack, 'metall'); kiste(x + 1.9, 1.15, a, x + B - D, 2.35, b, lack, 'metall'); }
    kiste(x - B, H, z - T, x + B, H + 0.25, z + T, S.weiss, 'metall');
    flaeche([[x - B, z - T], [x + B, z - T], [x + B, z + T], [x - B, z + T]], 0.03, S.dunkel);
    // Theke, Herd, Kühlschrank, Regal mit Sachen
    { const [a, b] = q(vz - vorne * 0.2, vz - vorne * 0.8); kiste(x - 1.9, 0, a, x + 1.2, 1.1, b, S.stahl, 'metall'); }
    { const [a, b] = q(hinten + vorne * D, hinten + vorne * 1); kiste(x - B + D, 0, a, x - 1.6, 1.0, b, S.dunkel, 'metall'); kiste(x - 1.4, 0, a, x - 0.3, 2.2, b, S.weiss, 'metall'); }
    for (const dx of [-2.6, -2.1]) deko(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 14), S.schwarz, x + dx, 1.03, hinten + vorne * 0.6, false);
    deko(new THREE.CylinderGeometry(0.22, 0.18, 0.3, 14), S.stahl, x - 2.6, 1.2, hinten + vorne * 0.6);
    deko(new THREE.BoxGeometry(2.6, 0.08, 0.4), S.holz, x + 1.4, 1.9, hinten + vorne * 0.4);
    for (let n = 0; n < 9; n++) deko(n % 2 ? new THREE.CylinderGeometry(0.1, 0.1, 0.32, 10) : new THREE.BoxGeometry(0.22, 0.26, 0.2), S.bunt[(n + k) % 7], x + 0.3 + n * 0.27, 2.08, hinten + vorne * 0.4, false);
    deko(new THREE.BoxGeometry(1.6, 0.06, 0.4), S.gelb, x, H - 0.04, z, false);   // Lampe innen
    // Vordach (hüpft!), Schild, Räder
    { const [a, b] = q(vz, vz + vorne * 1.3); kiste(x - 2.3, 2.6, a, x + 2.3, 2.75, b, S.markise, 'pilz', { huepf: true }); }
    deko(new THREE.BoxGeometry(4.2, 1.15, 0.14), lack, x, H + 0.85, vz - vorne * 0.2);
    schild(text, x, H + 0.85, vz - vorne * 0.2 + vorne * 0.09, vorne > 0 ? 0 : Math.PI, 4, '#fff6c8');
    for (const a of [-2.2, 2.2]) for (const b of [-T - 0.08, T + 0.08]) { const r = deko(new THREE.CylinderGeometry(0.55, 0.55, 0.25, 16), S.schwarz, x + a, 0.5, z + b); r.rotation.x = Math.PI / 2; const n = deko(new THREE.CylinderGeometry(0.22, 0.22, 0.28, 10), S.stahl, x + a, 0.5, z + b, false); n.rotation.x = Math.PI / 2; }
  };

  // ---------- 😱 Grusel-Deko und Schreckfiguren ----------
  let G1 = null;
  const schwade = () => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), v = g.createRadialGradient(64, 64, 0, 64, 64, 64); v.addColorStop(0, '#ffffffff'); v.addColorStop(1, '#ffffff00'); g.fillStyle = v; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const gruselStoffe = () => G1 || (G1 = {
    haut: M({ color: 0x4f7a3a, roughness: 0.8, emissive: 0x14240c }), lila: M({ color: 0x57206a, roughness: 0.7, emissive: 0x1c0626 }), fell: M({ color: 0x17121a, roughness: 1, emissive: 0x0a060c }),
    bein: M({ color: 0xe9dfc4, roughness: 0.8, emissive: 0x4a4434 }), weiss: M({ color: 0xffffff, emissive: 0xdfeeff, emissiveIntensity: 0.9 }), rot: M({ color: 0xff2020, emissive: 0xff1010, emissiveIntensity: 1.6 }),
    gelb: M({ color: 0xffe020, emissive: 0xffc000, emissiveIntensity: 1.4 }), schlund: M({ color: 0x3a0008, emissive: 0x2a0004, roughness: 1, side: THREE.DoubleSide }), nebel: new THREE.MeshBasicMaterial({ map: schwade(), color: 0x8aa0c0, transparent: true, opacity: 0.16, depthWrite: false }),
    netz: new THREE.LineBasicMaterial({ color: 0xbfc4d8, transparent: true, opacity: 0.45 }), kette: M({ color: 0x5a5e66, metalness: 0.7, roughness: 0.45 }),
  });
  const kugel = (g, m, x, y, z, a, b = a, c = a) => { const o = nurDa(g, new THREE.SphereGeometry(1, 16, 12), m, x, y, z); o.scale.set(a, b, c); return o; };
  const kegel = (g, m, x, y, z, r, h, rx = 0, rz = 0) => nurDa(g, new THREE.ConeGeometry(r, h, 8), m, x, y, z, rx, 0, rz);
  const stab = (g, m, a, b, r) => { const d = V(...b).sub(V(...a)), o = nurDa(g, new THREE.CylinderGeometry(r * 0.7, r, d.length(), 6), m, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return o; };
  // Alle Figuren schauen nach +z (dorthin springen sie)
  const FIGUREN = {
    monster(g, C) {
      kugel(g, C.lila, 0, 0, 0, 0.75, 0.8, 0.6);
      for (const s of [-1, 1]) { kugel(g, C.gelb, s * 0.3, 0.28, 0.48, 0.17); kugel(g, C.fell, s * 0.3, 0.28, 0.64, 0.035, 0.12, 0.03); stab(g, C.fell, [s * 0.1, 0.55, 0.5], [s * 0.55, 0.4, 0.45], 0.06); kegel(g, C.bein, s * 0.55, 0.78, 0, 0.14, 0.6, 0, -s * 0.6); }
      kugel(g, C.schlund, 0, -0.27, 0.45, 0.48, 0.3, 0.2);
      for (let k = -3; k <= 3; k++) { kegel(g, C.bein, k * 0.12, -0.08 - k * k * 0.008, 0.62, 0.05, 0.22, Math.PI); kegel(g, C.bein, k * 0.11, -0.48 + k * k * 0.01, 0.6, 0.045, 0.18); }
      for (const s of [-1, 1]) { stab(g, C.lila, [s * 0.6, -0.3, 0], [s * 1.05, -0.1, 0.55], 0.14); for (let k = -1; k <= 1; k++) kegel(g, C.bein, s * 1.05 + k * 0.09, 0, 0.75, 0.04, 0.3, Math.PI / 2); }
    },
    spinne(g, C) {
      kugel(g, C.fell, 0, 0, -0.35, 0.5, 0.45, 0.6); kugel(g, C.fell, 0, -0.05, 0.25, 0.3);
      for (const [x, y, gr] of [[-0.12, 0.04, 0.09], [0.12, 0.04, 0.09], [-0.22, 0.14, 0.05], [0.22, 0.14, 0.05], [-0.07, 0.18, 0.04], [0.07, 0.18, 0.04]]) kugel(g, C.rot, x, y, 0.5, gr);
      for (const s of [-1, 1]) { kegel(g, C.bein, s * 0.11, -0.3, 0.48, 0.05, 0.28, Math.PI); for (let k = 0; k < 4; k++) { const knie = [s * (0.75 + k * 0.06), 0.45, 0.45 - k * 0.3]; stab(g, C.fell, [s * 0.22, 0, 0.2 - k * 0.14], knie, 0.06); stab(g, C.fell, knie, [s * (1.15 + k * 0.05), -0.55, 0.65 - k * 0.45], 0.045); } }
      stab(g, C.weiss, [0, 0.3, -0.35], [0, 3, -0.35], 0.012);
    },
    skelett(g, C) {
      kugel(g, C.bein, 0, 0.45, 0, 0.36, 0.34, 0.34); nurDa(g, new THREE.BoxGeometry(0.34, 0.12, 0.28), C.bein, 0, 0.04, 0.08, 0.35);
      for (const s of [-1, 1]) { kugel(g, C.schlund, s * 0.13, 0.5, 0.29, 0.1); kugel(g, C.rot, s * 0.13, 0.5, 0.36, 0.035); }
      for (let k = -3; k <= 3; k++) { nurDa(g, new THREE.BoxGeometry(0.035, 0.09, 0.03), C.bein, k * 0.05, 0.17, 0.3); }
      stab(g, C.bein, [0, 0.1, -0.05], [0, -0.9, -0.05], 0.06); for (let k = 0; k < 5; k++) nurDa(g, new THREE.TorusGeometry(0.3 - k * 0.025, 0.035, 6, 14), C.bein, 0, -0.15 - k * 0.13, -0.02, Math.PI / 2);
      for (const s of [-1, 1]) { stab(g, C.bein, [s * 0.3, -0.1, 0], [s * 0.6, -0.35, 0.3], 0.05); stab(g, C.bein, [s * 0.6, -0.35, 0.3], [s * 0.4, 0.1, 0.85], 0.04); for (let k = -1; k <= 1; k++) stab(g, C.bein, [s * 0.4, 0.1, 0.85], [s * 0.4 + k * 0.12, 0.2, 1.08], 0.02); }
    },
    geist(g, C) {
      kugel(g, C.weiss, 0, 0.2, 0, 0.55, 0.65, 0.5); kegel(g, C.weiss, 0, -0.6, -0.1, 0.55, 1.2, Math.PI);
      for (const s of [-1, 1]) { kugel(g, C.fell, s * 0.2, 0.38, 0.45, 0.11, 0.17, 0.08); stab(g, C.weiss, [s * 0.4, -0.1, 0], [s * 0.75, 0.25, 0.7], 0.14); }
      kugel(g, C.fell, 0, -0.08, 0.46, 0.16, 0.32, 0.08);
    },
    hexe(g, C) {
      kugel(g, C.haut, 0, 0, 0, 0.42, 0.5, 0.4); kegel(g, C.haut, 0, -0.04, 0.55, 0.09, 0.45, Math.PI / 2);
      for (const s of [-1, 1]) { kugel(g, C.gelb, s * 0.16, 0.13, 0.35, 0.09); kugel(g, C.fell, s * 0.16, 0.13, 0.44, 0.03); for (let k = 0; k < 6; k++) stab(g, C.fell, [s * 0.3, 0.3 - k * 0.04, 0], [s * (0.55 + k * 0.05), -0.5 - (k % 3) * 0.15, -0.1 + (k % 2) * 0.25], 0.035); }
      nurDa(g, new THREE.TorusGeometry(0.2, 0.045, 6, 14, Math.PI), C.schlund, 0, -0.16, 0.34, 0, 0, Math.PI); for (const x of [-0.09, 0.06]) kegel(g, C.bein, x, -0.22, 0.39, 0.035, 0.1, Math.PI);
      nurDa(g, new THREE.CylinderGeometry(0.72, 0.72, 0.05, 18), C.fell, 0, 0.42, 0); kegel(g, C.fell, 0, 0.9, -0.06, 0.4, 1, -0.2); nurDa(g, new THREE.CylinderGeometry(0.33, 0.37, 0.12, 18), C.lila, 0, 0.52, -0.01);
    },
    auge(g, C) {
      kugel(g, C.weiss, 0, 0, 0, 0.6); kugel(g, C.rot, 0, 0, 0.48, 0.25, 0.25, 0.16); kugel(g, C.fell, 0, 0, 0.62, 0.09, 0.18, 0.04);
      for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; stab(g, C.rot, [Math.cos(a) * 0.25, Math.sin(a) * 0.25, 0.54], [Math.cos(a + 0.3) * 0.55, Math.sin(a + 0.3) * 0.55, 0.28], 0.012); stab(g, C.lila, [Math.cos(a) * 0.4, Math.sin(a) * 0.4, -0.4], [Math.cos(a) * 0.95, Math.sin(a) * 0.95, -0.2 + (k % 3) * 0.25], 0.07); }
    },
    haende(g, C) {   // vier Hände, die aus dem Boden schnellen
      for (const [x, z, h] of [[-0.8, 0, 0.1], [0.75, 0.2, -0.1], [-0.35, 0.55, -0.25], [0.3, -0.3, 0.3]]) {
        stab(g, C.haut, [x, -1.6, z], [x, -0.35 + h, z], 0.13); kugel(g, C.haut, x, -0.25 + h, z, 0.17, 0.2, 0.09);
        for (let k = -2; k <= 1; k++) { stab(g, C.haut, [x + k * 0.08 + 0.04, -0.15 + h, z], [x + k * 0.14 + 0.07, 0.2 + h, z + 0.1], 0.038); kegel(g, C.bein, x + k * 0.14 + 0.07, 0.27 + h, z + 0.12, 0.025, 0.14); }
      }
    },
  };
  // [wo im Rundweg (0–1), Figur, woher, Geräusch]
  const SCHRECKEN = [[0.04, 'monster', 'wand', 'knurren'], [0.16, 'spinne', 'oben', 'affenschrei'], [0.29, 'skelett', 'sarg', 'moebel_knarren'], [0.42, 'geist', 'vorne', 'geist_buh'],
    [0.54, 'haende', 'boden', 'verschollen_stoehnen'], [0.66, 'hexe', 'oben', 'hexe_lachen'], [0.79, 'auge', 'wand', 'geist_buh'], [0.91, 'monster', 'oben', 'knurren']];

  const grusel = z => {
    const C = gruselStoffe(), n = RUNDm.length;
    F.schreck.length = 0; F.augen.length = 0; F.aktiv = null; F.pause = 0;
    const amWeg = (anteil) => { const d = dicht([...RUNDm, RUNDm[0]], 0.25), i = Math.floor(anteil * (d.length - 1)), [x, zz] = d[i], [a, b] = d[(i + 6) % (d.length - 1)], l = Math.hypot(a - x, b - zz) || 1; return { x, z: zz, tx: (a - x) / l, tz: (b - zz) / l }; };
    for (const [anteil, art, von, ton] of SCHRECKEN) {
      const q = amWeg(anteil), g = new THREE.Group(); g.visible = false; w.gruppe.add(g);
      FIGUREN[art](g, C);
      // Versteck: in der Wand, an der Decke, im Boden oder weiter hinten im Gang
      let s = 1; if (gangAbstand(q.x - q.tz * GANG, q.z + q.tx * GANG) < GANG - 0.4) s = -1;
      const rand = V(q.x - q.tz * GANG * s, 1.4, q.z + q.tx * GANG * s);
      const versteck = von === 'oben' ? V(q.x, GH + 1.2, q.z) : von === 'boden' ? V(q.x, -2, q.z) : von === 'vorne' ? V(q.x + q.tx * 3, 1.6, q.z + q.tz * 3) : rand.clone();
      F.schreck.push({ g, art, von, ton, x: q.x, z: q.z, versteck, ziel: V(0, 0, 0), t: 0, frei: 0 });
      if (von === 'sarg') {   // ⚰️ der Sarg steht immer da – irgendwann springt was raus
        const sg = new THREE.Group(); sg.position.set(rand.x + (q.x - rand.x) * 0.12, 0, rand.z + (q.z - rand.z) * 0.12); sg.lookAt(q.x, 0, q.z); w.gruppe.add(sg);
        nurDa(sg, new THREE.BoxGeometry(1.1, 2.4, 0.3), S.holz, 0, 1.2, 0); nurDa(sg, new THREE.BoxGeometry(0.9, 2.2, 0.05), C.schlund, 0, 1.2, 0.17);
        const deckel = new THREE.Group(); deckel.position.set(-0.55, 0, 0.22); sg.add(deckel);
        nurDa(deckel, new THREE.BoxGeometry(1.1, 2.4, 0.08), S.holz, 0.55, 1.2, 0); for (const [a, b, c, d] of [[0.55, 1.7, 0.08, 0.6], [0.55, 1.82, 0.36, 0.08]]) nurDa(deckel, new THREE.BoxGeometry(c, d, 0.02), S.knochen, a, b, 0.06);
        F.schreck[F.schreck.length - 1].deckel = deckel;
      }
    }
    F.blitzLicht = licht(0, -20, 0, 0xff2030, 0, 9);
    for (let k = 0; k < 14; k++) {   // 👀 Augen, die aus dem Dunkeln schauen
      const q = amWeg((k + 0.3) / 14), s = k % 2 ? 1 : -1, x = q.x - q.tz * (GANG - 0.06) * s, zz = q.z + q.tx * (GANG - 0.06) * s;
      if (gangAbstand(x, zz) < GANG - 0.25 || imNotraum(x, zz, 2.5)) continue;
      const g = new THREE.Group(); g.position.set(x, 1.2 + z() * 2, zz); g.lookAt(q.x, g.position.y, q.z); w.gruppe.add(g);
      for (const a of [-0.14, 0.14]) kugel(g, k % 3 ? C.rot : C.gelb, a, 0, 0, 0.07, 0.04, 0.03);
      F.augen.push({ g, w: k * 2.3 });
    }
    for (let k = 0; k < 16; k++) {   // 🕸️ Spinnweben oben in den Ecken + ⛓️ Ketten
      const q = amWeg((k + 0.7) / 16), s = k % 2 ? 1 : -1, x = q.x - q.tz * (GANG - 0.05) * s, zz = q.z + q.tx * (GANG - 0.05) * s;
      if (gangAbstand(x, zz) < GANG - 0.25 || imNotraum(x, zz, 2.5)) continue;
      const ix = q.tz * s, iz = -q.tx * s, pts = [], ecke = V(x, GH - 0.02, zz), arme = [V(x + q.tx * 1.4, GH, zz + q.tz * 1.4), V(x + ix * 1.1, GH, zz + iz * 1.1), V(x + q.tx * 0.2, GH - 1.4, zz + q.tz * 0.2), V(x - q.tx * 1.2, GH - 0.1, zz - q.tz * 1.2)];
      arme.forEach((a, i) => { pts.push(ecke, a); const b = arme[(i + 1) % arme.length]; for (const f of [0.35, 0.65, 0.95]) pts.push(ecke.clone().lerp(a, f), ecke.clone().lerp(b, f)); });
      w.gruppe.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), C.netz));
      if (k % 3 === 0) for (let i = 0; i < 9; i++) { const o = deko(new THREE.TorusGeometry(0.09, 0.022, 5, 10), C.kette, x + ix * 0.5, GH - 0.1 - i * 0.14, zz + iz * 0.5, false); o.rotation.y = i % 2 * Math.PI / 2; }
    }
    for (let k = 0; k < 90; k++) {   // 🌫️ Bodennebel: weiche Schwaden mitten im Gang
      const q = amWeg(k / 90), x = q.x + (z() - 0.5) * 1.4, zz = q.z + (z() - 0.5) * 1.4, gr = 1.6 + z() * 0.8;
      if (gangAbstand(x, zz) > GANG - gr / 2 || imNotraum(x, zz, 2)) continue;
      const o = deko(new THREE.PlaneGeometry(gr, gr), C.nebel, x, 0.14 + z() * 0.25, zz, false); o.rotation.x = -Math.PI / 2; o.receiveShadow = false;
    }
  };

  // ---------- 👻 Geisterbahn ----------
  const GH = 4.4;
  const geisterbahn = z => {
    // Boden im Gang + Dach drüber (über dem Notausstieg bleibt es offen)
    flaeche([[GR.x0, GR.z0], [GR.x1, GR.z0], [GR.x1, GR.z1], [GR.x0, GR.z1]], 0.02, S.geistBoden);
    const dach = (x0, z0, x1, z1) => kiste(x0, GH, z0, x1, GH + 0.4, z1, S.dunkelDach, 'stein');
    dach(GR.x0, GR.z0, GR.x1, NR.z0); dach(GR.x0, NR.z1, GR.x1, GR.z1); dach(GR.x0, NR.z0, NR.x0, NR.z1); dach(NR.x1, NR.z0, GR.x1, NR.z1);
    // Gang-Wände: links und rechts vom Weg, offen wo ein anderes Stück vom Gang ist
    const seite = (l, zu, s) => {
      const d = zu ? dicht([...l, l[0]], 0.4) : dicht(l, 0.4); if (zu) d.pop();
      const n = d.length, im = i => zu ? (i + n) % n : Math.max(0, Math.min(n - 1, i));
      return d.map((p, i) => { const a = d[im(i - 2)], b = d[im(i + 2)], dx = b[0] - a[0], dz = b[1] - a[1], lg = Math.hypot(dx, dz) || 1; return [p[0] - dz / lg * (GANG + 0.3) * s, p[1] + dx / lg * (GANG + 0.3) * s]; });
    };
    const leucht = [0x9a4aff, 0x40ff90, 0xff4a8a, 0x4ab0ff].map(c => M({ color: c, emissive: c, emissiveIntensity: 0.55 }));
    for (const s of [-1, 1]) seite(RUNDm, true, s * 0.82).forEach(([x, zz], i, l) => {
      if (i % 4 || gangAbstand(x, zz) < GANG * 0.8 || imNotraum(x, zz, 1.3)) return;
      const [a, b] = l[(i + 1) % l.length], o = deko(new THREE.BoxGeometry(0.07, 0.07, 0.7), leucht[(i / 48 | 0) % 4], x, 0.12, zz, false); o.rotation.y = Math.atan2(a - x, b - zz);
    });
    const wo = (x, zz) => gangAbstand(x, zz) < GANG + 0.12 || (x > NR.x0 - 0.3 && x < NR.x1 + 1.3 && zz > NR.z0 && zz < NR.z1) || x < GR.x0 + 0.2 || x > GR.x1 - 0.2 || zz < GR.z0 + 0.2 || zz > GR.z1 ? null : [0, GH];
    for (const s of [-1, 1]) { wand(seite(RUNDm, true, s), 0.3, wo, S.geist, true); wand(seite(STIELm, false, s), 0.3, wo, S.geist); }
    // Außenwände (dort, wo die Parkmauer nicht reicht) – unten mit dem Eingang
    const rahmen = [[GR.x0, GR.z0], [GR.x1, GR.z0], [GR.x1, GR.z1], [GR.x0, GR.z1], [GR.x0, GR.z0]];
    wand(dicht(rahmen, 0.5), 0.4, (x, zz) => [zz > GR.z1 - 0.1 && linie(x, zz, STIELm) < GANG ? 3.4 : 0, GH + 0.4], S.geistAussen);
    const [ex] = STIELm[0];
    schild('👻 GEISTERBAHN 👻', ex, 3.95, GR.z1 + 0.45, 0, 4.4, '#c99aff', '#120a1e');
    for (const a of [-2.7, 2.7]) { saeule(ex + a, GR.z1 + 0.6, 0.35, 0, 4.8, S.geistAussen, 'stein'); deko(new THREE.SphereGeometry(0.45, 10, 8), S.knochen, ex + a, 5.2, GR.z1 + 0.6); for (const s of [-0.16, 0.16]) deko(new THREE.SphereGeometry(0.1, 8, 6), S.schwarz, ex + a + s, 5.27, GR.z1 + 0.98, false); }
    // Schienen, Geister, Skelette, Spinnweben, bunte Lichter
    const gleis = dicht([...RUNDm, RUNDm[0]], 0.8);
    for (let i = 1; i < gleis.length; i++) {
      const [a, b] = gleis[i - 1], [c, d] = gleis[i], l = Math.hypot(c - a, d - b), wi = Math.atan2(c - a, d - b);
      const teil = (m, sx, sz, dx, y) => { const o = deko(new THREE.BoxGeometry(sx, 0.05, sz), m, (a + c) / 2 + Math.cos(wi) * dx, y, (b + d) / 2 - Math.sin(wi) * dx, false); o.rotation.y = wi; };
      teil(S.stahl, 0.08, l + 0.1, -0.45, 0.07); teil(S.stahl, 0.08, l + 0.1, 0.45, 0.07); teil(S.holz, 1.3, 0.22, 0, 0.04);
    }
    F.geister.length = 0; F.flacker.length = 0;
    const farben = [0x9a4aff, 0x40ff90, 0xff4a8a, 0x4ab0ff];
    for (let k = 0; k < 8; k++) {
      const i = Math.floor((k + 0.5) / 8 * RUNDm.length), [x, zz] = RUNDm[i];
      const lm = M({ color: farben[k % 4], emissive: farben[k % 4], emissiveIntensity: 1.4 });
      deko(new THREE.SphereGeometry(0.16, 10, 8), lm, x, GH - 0.15, zz, false);
      F.flacker.push({ m: lm, l: licht(x, 3.4, zz, farben[k % 4], 9, 11), k });
      const g = new THREE.Group();
      nurDa(g, new THREE.SphereGeometry(0.34, 12, 10), S.geistWeiss, 0, 0.34, 0);
      nurDa(g, new THREE.ConeGeometry(0.36, 0.8, 12, 1, true), S.geistWeiss, 0, -0.1, 0, Math.PI);
      for (const s of [-1, 1]) nurDa(g, new THREE.SphereGeometry(0.06, 8, 6), S.schwarz, s * 0.12, 0.42, 0.3);
      g.position.set(x, 3, zz); w.gruppe.add(g); F.geister.push({ g, w: k * 1.7 });
    }
    for (let k = 0; k < 7; k++) {   // Skelette an der Wand
      const i = Math.floor(k / 7 * RUNDm.length + 2) % RUNDm.length, [x, zz] = RUNDm[i], [a, b] = RUNDm[(i + 1) % RUNDm.length], lg = Math.hypot(a - x, b - zz) || 1;
      for (const s of [1, -1]) {
        const px = x - (b - zz) / lg * GANG * s * 0.97, pz = zz + (a - x) / lg * GANG * s * 0.97; if (gangAbstand(px, pz) < GANG - 0.25 || imNotraum(px, pz, 3)) continue;
        const g = new THREE.Group(); g.position.set(px, 0, pz); g.lookAt(x, 0, zz); w.gruppe.add(g);
        nurDa(g, new THREE.SphereGeometry(0.22, 10, 8), S.knochen, 0, 2.05, 0);
        for (const q of [-0.09, 0.09]) nurDa(g, new THREE.SphereGeometry(0.05, 6, 5), S.schwarz, q, 2.08, 0.2);
        nurDa(g, new THREE.CylinderGeometry(0.04, 0.04, 0.9, 6), S.knochen, 0, 1.4, 0);
        for (let r = 0; r < 4; r++) nurDa(g, new THREE.BoxGeometry(0.5 - r * 0.06, 0.06, 0.08), S.knochen, 0, 1.7 - r * 0.15, 0.03);
        nurDa(g, new THREE.BoxGeometry(0.42, 0.16, 0.12), S.knochen, 0, 0.95, 0); nurDa(g, new THREE.BoxGeometry(0.56, 0.08, 0.09), S.knochen, 0, 1.82, 0);
        for (const q of [-1, 1]) { nurDa(g, new THREE.CylinderGeometry(0.035, 0.035, 0.7, 5), S.knochen, q * 0.36, 1.55, 0, 0, 0, q * 0.7); nurDa(g, new THREE.CylinderGeometry(0.045, 0.045, 0.9, 5), S.knochen, q * 0.15, 0.5, 0, 0, 0, q * 0.12); }
        break;
      }
    }
    grusel(z);
    // 🚃 Der Geisterwagen (aufspringen oder festhalten!)
    const p = plattform(0.65, 0.12, 0.65, S.lila, 'metall'), g = new THREE.Group(); w.gruppe.add(g);
    for (const q of [-0.62, 0.62]) { griff(g, new THREE.BoxGeometry(0.08, 0.5, 1.3), S.lila, q, 0.35, 0); griff(g, new THREE.CylinderGeometry(0.06, 0.06, 1.3, 8), S.gold, q, 0.65, 0, Math.PI / 2); }
    griff(g, new THREE.BoxGeometry(1.3, 0.75, 0.1), S.lila, 0, 0.45, -0.68);
    griff(g, new THREE.SphereGeometry(0.26, 10, 8), S.knochen, 0, 0.6, 0.75);
    const rundD = dicht([...RUNDm, RUNDm[0]], 0.25), wege = [0]; for (let i = 1; i < rundD.length; i++) wege.push(wege[i - 1] + Math.hypot(rundD[i][0] - rundD[i - 1][0], rundD[i][1] - rundD[i - 1][1]));
    F.geistWagen = { p, g, d: rundD, wege, lang: wege[wege.length - 1] };

    // ===== 🚨 Notausstieg: Loch in der Wand, Stufen rauf, oben raus =====
    const D = 0.3, mitte = (NR.z0 + NR.z1) / 2, wm = S.geistAussen;
    kiste(NR.x0 - D, 0, NR.z0 - D, NR.x0, GH, NR.z1 + D, wm, 'stein');
    kiste(NR.x0, 0, NR.z0 - D, NR.x1, GH, NR.z0, wm, 'stein'); kiste(NR.x0, 0, NR.z1, NR.x1, GH, NR.z1 + D, wm, 'stein');
    kiste(NR.x1, 0, NR.z0 - D, NR.x1 + D, GH, mitte - 0.9, wm, 'stein'); kiste(NR.x1, 0, mitte + 0.9, NR.x1 + D, GH, NR.z1 + D, wm, 'stein'); kiste(NR.x1, 2.3, mitte - 0.9, NR.x1 + D, GH, mitte + 0.9, wm, 'stein');
    for (const q of [mitte - 0.9, mitte + 0.9]) deko(new THREE.BoxGeometry(D + 0.14, 2.3, 0.14), S.pinkLicht, NR.x1 + D / 2, 1.15, q, false);
    deko(new THREE.BoxGeometry(D + 0.14, 0.14, 1.94), S.pinkLicht, NR.x1 + D / 2, 2.3, mitte, false);
    licht(NR.x1 + 1.6, 3.2, mitte, 0xff60c0, 14, 9);
    schild('🚨 NOTAUSSTIEG', NR.x1 + D + 0.03, 3, mitte, Math.PI / 2, 2.8, '#7dff9a', '#0c2a16');
    // Dahinter eine kleine Nische, damit der Gang auch wirklich bis ans Loch geht
    flaeche([[NR.x0, NR.z0], [NR.x1, NR.z0], [NR.x1, NR.z1], [NR.x0, NR.z1]], 0.03, S.pflaster);
    // 8 Stufen: 4 an der Südwand entlang, 4 an der Westwand nach Norden
    const bx = (NR.x1 - NR.x0 - 1.3) / 4, bz = (NR.z1 - NR.z0 - 1.3) / 4;
    for (let k = 0; k < 4; k++) kiste(NR.x1 - (k + 1) * bx, 0, NR.z1 - 1.3, NR.x1 - k * bx, 0.55 * (k + 1), NR.z1, S.holz, 'holz');
    for (let k = 0; k < 4; k++) kiste(NR.x0, 0, NR.z1 - 1.3 - (k + 1) * bz, NR.x0 + 1.3, 0.55 * (k + 5), NR.z1 - 1.3 - k * bz, S.holz, 'holz');
    licht((NR.x0 + NR.x1) / 2, 3.5, mitte, 0x60ff90, 12, 9);
    deko(new THREE.SphereGeometry(0.2, 10, 8), S.gruenLicht, NR.x0 + 0.2, GH - 0.4, NR.z0 + 0.2, false);
    // Oben: Geländer und ein Pfeil zur Rutsche
    const rx = STIELm[0][0] - 4;
    schild('🛝 RUTSCHE', rx, GH + 1.6, GR.z1 - 0.3, Math.PI, 3, '#ffe14a');
    // 🛝 Die Rutsche vom Dach in den Park
    F.rutsche.length = 0;
    const oben = GH + 0.4, lang = 7.5, n = 22;
    for (let k = 0; k < n; k++) {
      const c = { typ: 'box', x0: rx - 1.1, x1: rx + 1.1, z0: GR.z1 + k * lang / n, z1: GR.z1 + (k + 1) * lang / n, y0: oben - k * oben / n - 0.25, y1: oben - k * oben / n + 0.01, bew: { x: 0, y: 0, z: 0 } };
      w.koll.push(c); F.rutsche.push(c);
    }
    { const c = { typ: 'box', x0: rx - 1.1, x1: rx + 1.1, z0: GR.z1 - 0.7, z1: GR.z1, y0: oben - 0.25, y1: oben + 0.05, bew: { x: 0, y: 0, z: 0 } }; w.koll.push(c); F.rutsche.push(c); }   // Einstieg oben
    const schraeg = Math.atan2(oben, lang), l = Math.hypot(oben, lang);
    for (const [dx, b, h, dy, m] of [[0, 2.2, 0.1, -0.05, S.rutsche], [-1.15, 0.14, 0.6, 0.2, S.rot], [1.15, 0.14, 0.6, 0.2, S.rot]]) {
      const o = deko(new THREE.BoxGeometry(b, h, l), m, rx + dx, oben / 2 + dy, GR.z1 + lang / 2); o.rotation.x = schraeg; o.userData.art = 'metall'; w.fassbar.push(o);
    }
    for (const a of [-1, 1]) saeule(rx + a, GR.z1 + 2.4, 0.1, 0, oben * (1 - 2.4 / lang) - 0.3, S.stahl, 'metall');
  };

  return {
    id: 'freizeitpark', name: '🎡 Freizeitpark', rand: 58,
    stimmung: { himmel: 0x8fd4ff, nebel: 0xcfeaff, near: 45, far: 150, hemi: 0xf4fbff, boden: 0x4a7a30, hemiI: 1.1, sonne: 2.1, sonneFarbe: 0xfff4dc },
    bauen() {
      const S = stoffe(), z = zufall(808), weit = !!this.weit;
      NETZ.neu(); F.platten.length = 0; F.pferde.length = 0; F.gondeln.length = 0; F.karuAlt = null;
      boden(S.gras, 'gras', 200, 60);

      // ===== 🧱 Parkmauer in der gezeichneten Form, mit Fähnchen =====
      const tore = [P([860, 660]), P([120, 1043])];
      wand(MAUER, 0.7, (x, zz) => [weit && tore.some(([a, b]) => Math.hypot(a - x, b - zz) < 3) ? 4.2 : 0, 9], S.mauer, true);
      if (weit) for (const t of tore) holzTor(t, MAUER);
      for (let i = 0; i < MAUER.length; i += 9) {
        const [x, zz] = MAUER[i];
        deko(new THREE.CylinderGeometry(0.06, 0.06, 1.6, 6), S.stahl, x, 9.8, zz, false);
        deko(new THREE.BoxGeometry(0.9, 0.5, 0.05), S.bunt[(i / 9 | 0) % 7], x + 0.48, 10.3, zz, false);
      }
      // 🟫 Wege
      const weg = (a, b, breit) => { const [x, zz] = P(a), [c, d] = P(b), l = Math.hypot(c - x, d - zz), o = deko(new THREE.PlaneGeometry(breit, l + breit * 0.5), S.pflaster, (x + c) / 2, 0.012 + (Math.abs(c - x) > Math.abs(d - zz) ? 0.003 : 0), (zz + d) / 2, false); const uv = o.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * breit / 2, uv.getY(i) * l / 2); o.rotation.set(-Math.PI / 2, 0, Math.atan2(c - x, d - zz)); };
      weg([80, 880], [180, 880], 6); weg([165, 725], [165, 1010], 4); weg([240, 668], [240, 725], 7); weg([165, 725], [440, 725], 4); weg([440, 725], [830, 750], 5);
      weg([440, 662], [440, 1000], 4); weg([165, 1010], [440, 1000], 4); weg([285, 1000], [285, 1080], 5); weg([560, 612], [820, 612], 4); weg([648, 560], [648, 612], 3.5);

      // ===== 🎟️ Eingang: Torbogen und Kasse =====
      const [tx, tz] = P([82, 880]);
      for (const a of [-4.5, 4.5]) { saeule(tx, tz + a, 0.45, 0, 5.4, S.rot, 'stein'); deko(new THREE.SphereGeometry(0.55, 12, 10), S.gold, tx, 5.9, tz + a); }
      kiste(tx - 0.3, 4.6, tz - 4.5, tx + 0.3, 5.4, tz + 4.5, S.gelb, 'holz');
      schild('🎡 EINGANG', tx + 0.33, 5, tz, Math.PI / 2, 4.4, '#ffe14a');
      { const [a, b] = P([95, 772]); kiste(a - 1.4, 0, b - 1.2, a + 1.4, 2.6, b + 1.2, S.blau, 'holz'); kiste(a - 1.7, 2.6, b - 1.5, a + 1.7, 2.9, b + 1.5, S.markise, 'pilz', { huepf: true }); schild('KASSE', a + 1.43, 1.9, b, Math.PI / 2, 2, '#ffffff'); }

      // ===== 👻 Geisterbahn + der schraffierte Block beim Eingang =====
      geisterbahn(z);
      { const x0 = X(290), z0 = Z(650), x1 = X(395), z1 = Z(716); kiste(x0, 0, z0, x1, 4.4, z1, S.geistAussen, 'stein'); schild('BUH!', (x0 + x1) / 2, 2.6, z1 + 0.03, 0, 4, '#c99aff', '#120a1e'); }

      // ===== 🌿 Labyrinth =====
      for (const h of HECKEN) wand(dicht(PL(h), 0.4), 0.33, () => [0, 3.2], S.hecke);
      { const [a, b] = P([288, 843]); saeule(a, b, 0.3, 0, 4.5, MAT.rinde, 'holz'); deko(new THREE.SphereGeometry(1.1, 10, 8), MAT.blatt2, a, 5, b); }
      { const [a, b] = P([318, 955]); schild('LABYRINTH', a, 3.6, b + 0.4, 0, 5, '#9dff6a'); for (const s of [-2.6, 2.6]) saeule(a + s, b + 0.35, 0.12, 0, 4.2, S.holz, 'holz'); }

      // ===== 🚚 Die 6 Foodtrucks =====
      TRUCKS.forEach(([px, py, text, farbe, vorne], k) => truck(px, py, text, farbe, vorne, k));

      // ===== 🎢 Achterbahn mit Looping =====
      const B = F.bahn = strecke();
      for (const s of [-0.55, 0.55]) {
        const kurve = new THREE.CatmullRomCurve3(B.liste.filter((q, i) => i % 3 === 0).map(q => q.p.clone().addScaledVector(q.r, s).addScaledVector(q.o, -0.25)), false, 'centripetal');
        const o = deko(new THREE.TubeGeometry(kurve, 900, 0.11, 7), S.bahn, 0, 0, 0); o.userData.art = 'metall'; w.fassbar.push(o);
      }
      { let naechste = 0, stuetze = 1;
        for (const q of B.liste) {
          if (q.s < naechste) continue; naechste = q.s + 0.8;
          const o = deko(new THREE.BoxGeometry(1.3, 0.08, 0.2), S.stahl, 0, 0, 0, false); o.position.copy(q.p).addScaledVector(q.o, -0.34); o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(q.r, q.o, q.t.clone().negate()));
          if (--stuetze <= 0 && !q.loop && q.p.y > 2.4) { stuetze = 5; saeule(q.p.x, q.p.z, 0.14, 0, q.p.y - 0.45, S.weiss, 'stein'); }
        }
        for (const s of [-1, 1]) { const x = LX + s * 1.2, zz = LZ - 1 + (s > 0 ? 0 : LV + 2); saeule(x, zz, 0.2, 0, 1.8 + LR * 2 + 0.6, S.weiss, 'stein'); }
        kiste(LX - 1.4, 1.8 + LR * 2 + 0.6, LZ - 1.2, LX + 1.4, 1.8 + LR * 2 + 0.9, LZ + LV + 1.2, S.gelb, 'metall');
      }
      schild('🎢 LOOPING', LX, 1.8 + LR * 2 + 1.6, LZ + LV + 1.25, 0, 5, '#ff7a5a');
      // Bahnhof mit Stiege (vom Park aus von Süden)
      { const x0 = X(588), x1 = X(712), zk = Z(536), z1 = Z(557), sx0 = X(650), sx1 = X(681);
        kiste(x0, 0, zk, x1, STATION_Y - 0.1, z1, S.pflaster, 'stein');
        for (let k = 0; k < 3; k++) kiste(sx0, 0, z1 + k * 0.8, sx1, STATION_Y - 0.1 - (k + 1) * 0.375, z1 + (k + 1) * 0.8, S.pflaster, 'stein');
        for (const x of [x0 + 0.3, x1 - 0.3]) saeule(x, z1 - 0.3, 0.14, STATION_Y - 0.1, 4.6, S.stahl, 'metall');
        kiste(x0, 4.6, zk, x1, 4.8, z1, S.markise, 'pilz', { huepf: true });
        schild('ACHTERBAHN', (x0 + x1) / 2, 4.2, z1 + 0.02, 0, 6, '#ff7a5a'); }
      // der Wagen
      {
        const g = new THREE.Group(); w.gruppe.add(g);
        griff(g, new THREE.BoxGeometry(1.3, 0.14, 2.4), S.gelb, 0, -0.07, 0);
        for (const q of [-0.66, 0.66]) { griff(g, new THREE.BoxGeometry(0.1, 0.55, 2.2), S.gelb, q, 0.24, 0); griff(g, new THREE.CylinderGeometry(0.06, 0.06, 2.2, 8), S.stahl, q, 0.56, 0, Math.PI / 2); }
        for (const q of [-0.55, 0.5]) griff(g, new THREE.CylinderGeometry(0.07, 0.07, 1.3, 8), S.dunkel, 0, 0.75, q, 0, 0, Math.PI / 2);   // Haltebügel
        griff(g, new THREE.BoxGeometry(1.2, 0.7, 0.14), S.rot, 0, 0.35, 1.1);
        const nase = nurDa(g, new THREE.SphereGeometry(0.62, 14, 10), S.rot, 0, 0.12, -1.25); nase.scale.set(1, 0.6, 0.8);
        for (const a of [-0.6, 0.6]) for (const b of [-0.8, 0.8]) nurDa(g, new THREE.CylinderGeometry(0.17, 0.17, 0.1, 10), S.dunkel, a, -0.2, b, 0, 0, Math.PI / 2);
        B.g = g; B.p = plattform(0.6, 0.1, 0.6, M({ visible: false }), 'metall');
      }

      // ===== 🎠 Karussell =====
      const [kx, kz] = P([518, 825]), D = F.karuDreh;
      D.x = kx; D.z = kz; D.w = 0;
      saeule(kx, kz, 0.5, 0, 6.2, S.gold, 'stein');
      saeule(kx, kz, 5.2, 0, 0.4, S.weiss, 'holz', { dreh: D });
      for (const [r, y0, y1] of [[5.6, 3.9, 4.3], [4.2, 4.3, 4.9], [2.7, 4.9, 5.5], [1.2, 5.5, 6.1]]) w.koll.push({ typ: 'zyl', x: kx, z: kz, r, y0, y1, dreh: D });
      const kd = F.karuDeko = new THREE.Group(); kd.position.set(kx, 0, kz); w.gruppe.add(kd);
      const dach = griff(kd, new THREE.ConeGeometry(5.8, 2.3, 24, 1, true), S.karuDach, 0, 5.2, 0); dach.userData.art = 'holz';
      nurDa(kd, new THREE.CylinderGeometry(5.8, 5.8, 0.45, 24, 1, true), S.karuDach, 0, 3.9, 0);
      for (let k = 0; k < 20; k++) { const a = k / 20 * Math.PI * 2; nurDa(kd, new THREE.SphereGeometry(0.14, 8, 6), S.birne[k % 4], Math.cos(a) * 5.85, 3.7, Math.sin(a) * 5.85); }
      for (let k = 0; k < 8; k++) {
        const g = new THREE.Group(), fm = S.bunt[k % 7];
        const koerper = nurDa(g, new THREE.CapsuleGeometry(0.26, 0.62, 4, 10), fm, 0, 0, 0, Math.PI / 2); koerper.userData.art = 'holz';
        nurDa(g, new THREE.CapsuleGeometry(0.13, 0.36, 4, 8), fm, 0, 0.3, 0.46, 0.6);
        nurDa(g, new THREE.BoxGeometry(0.2, 0.22, 0.38), fm, 0, 0.5, 0.66);
        nurDa(g, new THREE.BoxGeometry(0.06, 0.36, 0.28), S.gold, 0, 0.46, 0.42, 0.6);
        for (const [x, zz] of [[-0.14, 0.3], [0.14, 0.3], [-0.14, -0.3], [0.14, -0.3]]) nurDa(g, new THREE.CylinderGeometry(0.05, 0.04, 0.45, 6), fm, x, -0.36, zz, zz > 0 ? -0.5 : 0.5);
        griff(g, new THREE.CylinderGeometry(0.04, 0.04, 4, 8), S.gold, 0, 0.5, 0);
        w.gruppe.add(g);
        F.pferde.push({ g, p: plattform(0.3, 0.1, 0.3, M({ visible: false }), 'holz'), k });
      }
      { schild('🎠 KARUSSELL', kx, 2.9, kz + 5.9, 0, 4, '#ffe14a'); for (const s of [-2.1, 2.1]) saeule(kx + s, kz + 5.85, 0.08, 0, 3.4, S.stahl, 'metall'); }

      // ===== 🎡 Riesenrad unten =====
      const [rx, rz] = P([285, 1097]), RR = F.RR = { x: rx, y: 12.5, z: rz, r: 10, n: 10, om: Math.PI * 2 / 60 };
      for (const zz of [rz - 2.1, rz + 2.1]) {
        kiste(rx - 0.3, 0, zz - 0.25, rx + 0.3, RR.y + 0.4, zz + 0.25, S.weiss, 'stein');
        for (let y = 1; y < RR.y; y += 0.7) kiste(rx - 0.6, y, zz - 0.1, rx + 0.6, y + 0.08, zz + 0.1, S.weiss, 'stein');
        for (const s of [-1, 1]) { const l = Math.hypot(6, RR.y), b = deko(new THREE.CylinderGeometry(0.16, 0.2, l, 8), S.weiss, rx + s * 3, RR.y / 2, zz); b.rotation.z = s * Math.atan2(6, RR.y); }
      }
      deko(new THREE.CylinderGeometry(0.35, 0.35, 4.8, 12), S.stahl, rx, RR.y, rz).rotation.x = Math.PI / 2;
      const rad = F.rad = new THREE.Group(); rad.position.set(rx, RR.y, rz); w.gruppe.add(rad);
      for (const sz of [-1, 1]) {
        for (const [r, d] of [[RR.r, 0.15], [RR.r * 0.62, 0.09]]) nurDa(rad, new THREE.TorusGeometry(r, d, 8, 64), S.weiss, 0, 0, sz);
        for (let k = 0; k < RR.n * 2; k++) { const a = k / (RR.n * 2) * Math.PI * 2; nurDa(rad, new THREE.CylinderGeometry(0.05, 0.05, RR.r, 6), S.weiss, Math.cos(a) * RR.r / 2, Math.sin(a) * RR.r / 2, sz, 0, 0, a - Math.PI / 2); }
      }
      for (let k = 0; k < 40; k++) { const a = k / 40 * Math.PI * 2; nurDa(rad, new THREE.SphereGeometry(0.16, 8, 6), S.birne[k % 4], Math.cos(a) * RR.r, Math.sin(a) * RR.r, 1.2); }
      nurDa(rad, new THREE.CylinderGeometry(0.9, 0.9, 2.4, 18), S.rot, 0, 0, 0, Math.PI / 2);
      for (let k = 0; k < RR.n; k++) {
        const g = new THREE.Group(), fm = S.bunt[k % 7];
        nurDa(g, new THREE.CylinderGeometry(0.3, 1.2, 0.45, 12), fm, 0, 2, 0);
        for (const [x, zz] of [[-0.95, -0.75], [0.95, -0.75], [-0.95, 0.75], [0.95, 0.75]]) griff(g, new THREE.CylinderGeometry(0.04, 0.04, 1.85, 6), S.stahl, x, 0.95, zz);
        for (const zz of [-0.8, 0.8]) griff(g, new THREE.BoxGeometry(2.05, 0.5, 0.08), fm, 0, 0.32, zz);
        nurDa(g, new THREE.CylinderGeometry(0.05, 0.05, 0.45, 6), S.stahl, 0, 2.35, 0);
        w.gruppe.add(g);
        F.gondeln.push({ g, p: plattform(1.05, 0.1, 0.85, fm, 'holz'), k });
      }
      { schild('🎡 RIESENRAD', rx, 3.2, rz - 4.6, Math.PI, 5, '#7ad8ff'); for (const s of [-2.7, 2.7]) saeule(rx + s, rz - 4.55, 0.1, 0, 3.8, S.stahl, 'metall'); }

      // ===== 🌳 Bäume (schwarze Punkte), Bänke, Lampen =====
      for (const b of BAEUME) {
        const [x, zz] = P(b), h = 3.4 + z() * 2;
        saeule(x, zz, 0.28, 0, h, MAT.rinde, 'holz');
        const krone = deko(new THREE.SphereGeometry(1.3 + z() * 0.5, 10, 8), z() < 0.5 ? MAT.blatt : MAT.blatt2, x, h + 0.7, zz); krone.userData.art = 'gras'; w.fassbar.push(krone);
      }
      for (const [px, py, quer] of [[548, 880, 1], [600, 915, 1], [668, 925, 1], [735, 905, 1], [785, 922, 1], [545, 955, 1], [640, 885, 1], [770, 950, 1], [455, 900, 0]]) {
        const [x, zz] = P([px, py]), bx = quer ? 1 : 0.3, bz = quer ? 0.3 : 1;
        kiste(x - bx, 0.45, zz - bz, x + bx, 0.6, zz + bz, S.holz, 'holz');
        kiste(x - (quer ? 1 : 0.35), 0.6, zz - (quer ? -0.2 : 1), x + (quer ? 1 : -0.22), 1.25, zz + (quer ? 0.32 : 1), S.holz, 'holz');
        for (const s of [-0.85, 0.85]) deko(new THREE.BoxGeometry(0.12, 0.45, 0.12), S.dunkel, x + (quer ? s : 0), 0.22, zz + (quer ? 0 : s));
      }
      { const [a, b] = P([668, 870]); schild('PARK', a, 3, b, 0, 3, '#9dff6a'); saeule(a, b - 0.1, 0.1, 0, 3.4, S.holz, 'holz'); }
      for (const [px, py] of [[185, 760], [185, 960], [430, 700], [430, 900], [560, 750], [690, 750], [830, 600], [560, 600], [745, 1000], [500, 1000], [250, 1000], [500, 560]]) {
        const [x, zz] = P([px, py]);
        saeule(x, zz, 0.1, 0, 3.6, S.dunkel, 'metall'); deko(new THREE.SphereGeometry(0.28, 10, 8), S.birne[0], x, 3.8, zz, false);
      }
      // 🌸 Blumen und Gras
      const frei = (x, zz) => inPoly(x, zz, AUS) && !(x > GR.x0 - 0.5 && x < GR.x1 + 0.5 && zz < GR.z1 + 8) && nahKoll(x, zz) > 0.4
        && !TRUCKS.some(([px, py]) => Math.abs(X(px) - x) < 3.4 && Math.abs(Z(py) - zz) < 2.3);
      const ort = (y, g) => zr => { const x = (zr() - 0.5) * 112, zz = (zr() - 0.5) * 115; return frei(x, zz) ? [x, y, zz, g] : null; };
      streuen(900, new THREE.ConeGeometry(0.07, 0.35, 3), MAT.gras2, ort(0.14, 1));
      for (const k of [2, 4, 5]) streuen(90, new THREE.SphereGeometry(0.08, 6, 4), S.bunt[k], ort(0.2, 1));

      this.mehrDeko(S, frei);
      this.update(0, 0, false);   // alles Bewegliche an den Start
    },
    // Darf hier Deko stehen?
    dekoFrei: (x, z) => inPoly(x, z, AUS) && !(x > GR.x0 - 1 && x < GR.x1 + 1 && z < GR.z1 + 8) && nahKoll(x, z) > 1.1,
    spawn(i) { const [x, z] = P(AFFEN[i % AFFEN.length]), r = Math.floor(i / AFFEN.length); return [x + (r % 2) * 0.8, 1, z + Math.floor(r / 2) * 0.8]; },
    monsterSpawn(i) { const [x, z] = P(MONSTER[i % MONSTER.length]); return [x + Math.floor(i / 6) * 0.9, 0.6, z]; },
    knastOrt() { const [x, z] = P([420, 770]); return [x, 1, z]; },
    innen: (x, z) => inPoly(x, z, AUS),
    wander: NETZ.wander, navi: NETZ.navi, fluchtZiel: NETZ.fluchtZiel,
    test: { P, X, Z, wege: NETZ.wege, inPoly, MONSTER, AFFEN, F, NR, GR },
    menuKamera: (t, k) => { k.position.set(Math.cos(t) * 52, 42, Math.sin(t) * 56); k.lookAt(0, 2, 0); },
    // 🎉 Noch mehr Deko (nur zum Anschauen, man stößt nirgends an)
    mehrDeko(S, frei) {
      const z = zufall(616), kugelG = new THREE.SphereGeometry(1, 12, 10);
      F.ballons = []; F.feuer = [];
      // 🎈 Luftballon-Sträuße an Schnüren
      const plaetze = []; for (let i = 0; i < 600 && plaetze.length < 22; i++) { const x = (z() - 0.5) * 112, zz = (z() - 0.5) * 115; if (frei(x, zz) && !plaetze.some(([a, b]) => Math.hypot(a - x, b - zz) < 7)) plaetze.push([x, zz]); }
      for (const [x, zz] of plaetze) {
        const g = new THREE.Group(); g.position.set(x, 0, zz); w.gruppe.add(g);
        for (let k = 0; k < 5; k++) {
          const a = k * 1.26, r = k ? 0.32 : 0, y = k ? 2.4 + (k % 2) * 0.2 : 2.85, o = new THREE.Mesh(kugelG, S.bunt[(k + Math.floor(z() * 7)) % 7]); o.position.set(Math.cos(a) * r, y, Math.sin(a) * r); o.scale.set(0.24, 0.3, 0.24); g.add(o);
          g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(0, 0.9, 0), V(Math.cos(a) * r, y - 0.3, Math.sin(a) * r)]), new THREE.LineBasicMaterial({ color: 0x555560 })));
        }
        const gewicht = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 6), S.stahl); gewicht.position.y = 0.45; g.add(gewicht);
        F.ballons.push({ g, t: z() * 6 });
      }
      // 🎊 Konfetti und Popcorn am Boden
      const ecke = q => { const x = (q() - 0.5) * 112, zz = (q() - 0.5) * 115; return frei(x, zz) ? [x, 0.02 + q() * 0.02, zz, 0.6 + q() * 0.8, q() * 6] : null; };
      for (let k = 0; k < 7; k++) streuen(220 + k, new THREE.BoxGeometry(0.13, 0.008, 0.08), S.bunt[k], ecke);
      streuen(350, new THREE.DodecahedronGeometry(0.05, 0), S.weiss, ecke);
      // 🚩 Wimpelketten zwischen Masten
      const wimpel = new THREE.BufferGeometry(); wimpel.setAttribute('position', new THREE.Float32BufferAttribute([-0.18, 0, 0, 0.18, 0, 0, 0, -0.42, 0], 3)); wimpel.computeVertexNormals();
      const fahnen = S.bunt.map(m => M({ color: m.color, side: THREE.DoubleSide, roughness: 0.8 }));
      let ketten = 0;
      for (let i = 0; i < plaetze.length && ketten < 12; i++) for (let j = i + 1; j < plaetze.length; j++) {
        const [x0, z0] = plaetze[i], [x1, z1] = plaetze[j], l = Math.hypot(x1 - x0, z1 - z0); if (l < 7 || l > 15) continue;
        const A = V(x0 + 0.5, 4.2, z0), B = V(x1 + 0.5, 4.2, z1), mi = A.clone().lerp(B, 0.5); mi.y -= 0.8;
        const k = new THREE.QuadraticBezierCurve3(A, mi, B), n = Math.round(l / 0.55);
        w.gruppe.add(new THREE.Mesh(new THREE.TubeGeometry(k, 16, 0.02, 4), S.dunkel));
        for (let q = 1; q < n; q++) { const m = deko(wimpel, fahnen[q % 7], 0, 0, 0, false); m.position.copy(k.getPoint(q / n)); m.rotation.y = -Math.atan2(z1 - z0, x1 - x0); }
        for (const e of [A, B]) deko(new THREE.CylinderGeometry(0.05, 0.05, 4.2, 6), S.stahl, e.x, 2.1, e.z);
        ketten++; break;
      }
      // 🎪 Zirkuszelte hinter der Parkmauer
      const dach = new THREE.ConeGeometry(1, 1, 16), rumpf = new THREE.CylinderGeometry(1, 1, 1, 16, 1, true);
      let zelte = 0;
      for (let i = 0; i < 900 && zelte < 22; i++) {
        const x = (z() - 0.5) * 170, zz = (z() - 0.5) * 170; if (inPoly(x, zz, AUS) || linie(x, zz, AUS, true) < 9 || Math.max(Math.abs(x), Math.abs(zz)) < 62) continue;
        const r = 3 + z() * 3, h = 4 + z() * 3, stoff = z() < 0.5 ? S.markise : S.karuDach;
        deko(rumpf, stoff, x, h / 2, zz, false).scale.set(r, h, r); deko(dach, stoff, x, h + r * 0.4, zz, false).scale.set(r * 1.15, r * 0.8, r * 1.15); deko(kugelG, S.gold, x, h + r * 0.85, zz, false).scale.setScalar(0.35);
        zelte++;
      }
      // 🎆 Feuerwerk am Himmel
      for (let k = 0; k < 5; k++) {
        const n = 90, richtung = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = z() * 6.28, y = z() * 2 - 1, r = Math.sqrt(1 - y * y); richtung.set([Math.cos(a) * r, y, Math.sin(a) * r], i * 3); }
        const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(richtung, 3));
        const p = new THREE.Points(geo, new THREE.PointsMaterial({ color: [0xff3a6a, 0xffd000, 0x30c0ff, 0x60e040, 0xc060ff][k], size: 0.9, transparent: true, depthWrite: false, fog: false })); p.frustumCulled = false; w.gruppe.add(p);
        const a = k / 5 * 6.28; p.position.set(Math.cos(a) * 62, 30 + (k % 3) * 7, Math.sin(a) * 62); F.feuer.push({ p, t: k / 5 });
      }
    },
    update(dt, zeit, nacht) {
      for (const b of F.ballons || []) { b.g.rotation.z = Math.sin(zeit * 1.1 + b.t) * 0.04; b.g.rotation.x = Math.cos(zeit * 0.9 + b.t) * 0.04; }
      for (const f of F.feuer || []) { const t = (zeit * 0.22 + f.t) % 1; f.p.scale.setScalar(0.5 + (1 - (1 - t) ** 3) * 8); f.p.material.opacity = Math.min(1, (1 - t) * 1.6); }
      const T = parkZeit(), S = stoffe();
      // 🎠 Karussell
      const ka = T * 0.5, D = F.karuDreh;
      D.w = F.karuAlt === null ? 0 : ka - F.karuAlt;
      if (Math.abs(D.w) > 1) D.w = 0;
      F.karuAlt = ka;
      if (F.karuDeko) F.karuDeko.rotation.y = -ka;
      for (const pf of F.pferde) {
        const a = ka + pf.k / 8 * Math.PI * 2, r = pf.k % 2 ? 4.1 : 2.6, x = D.x + Math.cos(a) * r, z = D.z + Math.sin(a) * r, y = 1.35 + Math.sin(T * 2.2 + pf.k * 1.3) * 0.3;
        pf.g.position.set(x, y, z); pf.g.rotation.y = -a + Math.PI;
        pf.p.setzen(x, y + 0.26, z);
      }
      // 🎡 Riesenrad
      const RR = F.RR;
      if (RR) {
        const rw = T * RR.om; F.rad.rotation.z = rw;
        for (const gd of F.gondeln) {
          const a = rw + gd.k / RR.n * Math.PI * 2, x = RR.x + Math.cos(a) * RR.r, y = RR.y + Math.sin(a) * RR.r - 2.2;
          gd.g.position.set(x, y, RR.z); gd.g.rotation.z = Math.sin(T * 1.3 + gd.k) * 0.05;
          gd.p.setzen(x, y, RR.z);
        }
      }
      // 👻 Geisterwagen
      const W = F.geistWagen;
      if (W) {
        const d = (T * 2.6) % W.lang; let i = 1; while (i < W.wege.length - 1 && W.wege[i] < d) i++;
        const a = W.d[i - 1], b = W.d[i], k = (d - W.wege[i - 1]) / Math.max(1e-6, W.wege[i] - W.wege[i - 1]), x = a[0] + (b[0] - a[0]) * k, z = a[1] + (b[1] - a[1]) * k;
        const c = W.d[(i + 6) % W.d.length], ziel = Math.atan2(c[0] - x, c[1] - z);
        W.g.position.set(x, 0.3, z); W.g.rotation.y = ziel;
        W.p.setzen(x, 0.3, z);
      }
      // 🎢 Achterbahn
      const B = F.bahn;
      if (B && B.g) {
        const bt = T % B.dauer - B.halt, i = Math.floor(Math.max(0, bt) / 0.05), d0 = i ? B.plan[Math.min(B.plan.length, i) - 1] : 0, d1 = B.plan[Math.min(B.plan.length - 1, i)], d = bt < 0 ? 0 : d0 + (d1 - d0) * (bt / 0.05 - i);   // weich zwischen den Fahrplan-Schritten
        const [a, b, k] = B.punkt(d % B.lang), p = a.p.clone().lerp(b.p, k), o = a.o.clone().lerp(b.o, k).normalize(), t = a.t.clone().lerp(b.t, k).normalize();
        const r = t.clone().cross(o).normalize();
        B.g.position.copy(p); B.g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(r, o, t.clone().negate()));
        B.g.updateMatrixWorld(true);
        // Der Boden im Wagen trägt nur, solange er ziemlich gerade ist – im Looping muss man sich festhalten!
        if (o.y > 0.75) B.p.setzen(p.x, p.y - 0.06, p.z); else B.p.weg();
      }
      // 🛝 Rutsche: wer draufsteht, rutscht
      for (const c of F.rutsche) { c.bew.z = 7 * dt; c.bew.y = -7 * dt * 0.64; }
      // 💡 Lichter
      for (const [k, m] of S.birne.entries()) m.emissiveIntensity = (nacht ? 1.8 : 0.8) * (0.6 + 0.4 * (Math.sin(T * 4 + k * 1.6) > 0 ? 1 : 0));
      const stock = this.schreckUpdate(dt, T);   // 🔦 beim Schreck geht kurz das Licht aus
      for (const q of F.flacker) { const an = !stock && Math.sin(T * 11 + q.k * 5) + Math.sin(T * 3.1 + q.k * 2) > -0.8; q.m.emissiveIntensity = an ? 1.4 : 0.05; if (q.l) q.l.intensity = an ? 9 : 0.6; }
      for (const a of F.augen) a.g.visible = Math.sin(T * 0.9 + a.w) > -0.2 && Math.sin(T * 7 + a.w * 3) > -0.96;
      for (const g of F.geister) { g.g.position.y = 2.9 + Math.sin(T * 1.7 + g.w) * 0.35; g.g.rotation.y = Math.sin(T * 0.6 + g.w) * 1.4; }
    },
    // 😱 Kommt MEIN Affe an einem Versteck vorbei, springt etwas heraus. Gibt true zurück, wenn gerade das Licht aus sein soll
    schreckUpdate(dt, T) {
      const e = w.ich && w.ich(); if (!e || !F.schreck.length) return false;
      const p = e.pos, drin = p.x > GR.x0 && p.x < GR.x1 && p.z > GR.z0 && p.z < GR.z1 + 0.5 && p.y < GH && !imNotraum(p.x, p.z);
      F.pause -= dt;
      if (drin && (F.knarz -= dt) <= 0) { F.knarz = 2.5 + Math.random() * 4; const s = w.klang && w.klang(); if (s) { s.ton(55 + Math.random() * 30, 1.6, 0.09, 'sawtooth', 40); if (Math.random() < 0.5) s.rauschen(1.2, 500, 6, 0.06); } if (Math.random() < 0.4) w.probe('moebel_knarren', 0.5); }
      let A = F.aktiv;
      for (const q of F.schreck) q.frei -= dt;
      if (!A && drin && F.pause <= 0) {
        const q = F.schreck.find(q => q.frei <= 0 && Math.hypot(q.x - p.x, q.z - p.z) < 3.4);
        if (q) {
          A = F.aktiv = q; q.t = 0; q.frei = 14; q.g.visible = true;
          const kopf = V(p.x, p.y + 0.75, p.z), weg = kopf.clone().sub(q.versteck); if (q.von === 'boden') { const ry = e.ry || 0; q.ziel.set(p.x - Math.sin(ry) * 1.6, 1.15, p.z - Math.cos(ry) * 1.6); q.versteck.set(q.ziel.x, -2, q.ziel.z); } else q.ziel.copy(kopf).addScaledVector(weg.normalize(), -(q.art === 'spinne' ? 1.6 : q.art === 'monster' ? 1.85 : 1.45));
          q.g.position.copy(q.versteck);
          // 💥 Knall + Schrei
          w.probe(q.ton, 1.2);
          const s = w.klang && w.klang(); if (s) { s.rauschen(0.55, 2600, 0.7, 0.45); s.ton(90, 0.7, 0.45, 'sawtooth', 35); s.ton(880, 0.5, 0.16, 'square', 1500); s.ton(932, 0.5, 0.14, 'sawtooth', 1400); }
        }
      }
      if (!A) { if (F.blitzLicht) F.blitzLicht.intensity = 0; return false; }
      A.t += dt;
      const raus = Math.min(1, A.t / 0.16), zurueck = Math.max(0, Math.min(1, (A.t - 1.25) / 0.35)), k = (1 - (1 - raus) ** 3) * (1 - zurueck);
      A.g.position.copy(A.versteck).lerp(A.ziel, k);
      if (k > 0.9) { A.g.position.x += Math.sin(T * 61) * 0.045; A.g.position.y += Math.sin(T * 47) * 0.045; }
      if (A.von === 'boden') A.g.rotation.set(0, Math.sin(T * 9) * 0.3, 0); else A.g.lookAt(p.x, p.y + 0.75, p.z);
      A.g.scale.setScalar(0.55 + k * 0.65);
      if (A.deckel) A.deckel.rotation.y = -2.2 * Math.min(1, A.t / 0.1) * (1 - zurueck);
      F.blitzLicht.position.set((A.g.position.x + p.x) / 2, p.y + 1.6, (A.g.position.z + p.z) / 2); F.blitzLicht.intensity = 22 * k;
      if (A.t > 1.6) { A.g.visible = false; F.aktiv = null; F.pause = 2.5; if (A.deckel) A.deckel.rotation.y = 0; }
      return A.t < 0.9;
    },
    klang(s) {
      if (Math.random() < 0.5) { const f = [523, 659, 784, 1047][Math.floor(Math.random() * 4)]; s.ton(f, 0.18, 0.03, 'triangle'); s.ton(f * 1.25, 0.18, 0.025, 'triangle', null, 0.18); }   // 🎶 Drehorgel
      else s.rauschen(0.8, 1200, 0.6, 0.04);   // 🎢 Achterbahn rauscht vorbei
    },
  };
}
