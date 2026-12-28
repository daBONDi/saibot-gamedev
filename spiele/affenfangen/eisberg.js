// =====================================================================
//  ❄️ EISBERG – nach der Zeichnung vom Kind (assets/affenfangen/maps/map-eisberg.jpeg)
//  Alle Zahlen-Paare hier sind Punkte auf der Zeichnung (2,5-fach vergrößerter Ausschnitt).
//  P() macht daraus Meter: oben auf dem Blatt = Norden = -z. Blatt-Mitte = Mitte der Karte.
// =====================================================================
export function eisbergKarte(w, { MAT, TEX, M, streuen }) {
  const { THREE, saeule, deko, boden, zufall } = w;
  const MASS = 0.0672, P = ([x, y]) => [(x - 625) * MASS, (y - 795) * MASS], PL = l => l.map(P);
  const DACH = 5.6, OBEN = 9;   // Höhlendecke, Höhe der Brücken

  // ---------- 🗺️ Die Zeichnung ----------
  // Außenwand, einmal rundherum
  const AUSSEN = [[298, 575], [290, 480], [290, 395], [335, 285], [375, 205], [470, 200], [540, 225], [580, 180], [640, 145], [720, 130], [800, 135], [860, 150], [920, 80], [1020, 55], [1120, 85], [1180, 160], [1195, 250], [1170, 360], [1130, 405], [1020, 430], [905, 455],
    [985, 530], [1020, 580], [1060, 690], [1080, 800], [1095, 950], [1080, 1030], [1000, 1065], [905, 1080], [880, 1155], [950, 1200], [930, 1330], [870, 1430], [760, 1505], [620, 1535], [450, 1515], [340, 1460], [250, 1385], [215, 1310], [225, 1225], [300, 1160], [300, 1075], [240, 1055], [120, 1000], [70, 950], [55, 880], [65, 790], [95, 720], [105, 660], [140, 590], [215, 560]];
  const LOCH_N = [[298, 575], [345, 605], [395, 655]];                                    // pink: von der Affen-Höhle zur Stiege
  const INSEL_W = [[395, 655], [385, 480], [390, 350], [435, 300], [495, 320], [480, 420], [485, 560], [510, 630], [460, 680]];   // Block zwischen Stiege und Platz
  const PLATZ_NW = [[495, 320], [540, 225]], PLATZ_NO = [[860, 150], [930, 210]];          // hier gehen die Brücken drüber
  const INSEL_O = [[930, 210], [985, 160], [1050, 135], [1110, 165], [1110, 230], [1070, 310], [990, 350], [940, 345], [935, 280]];   // Block in der rechten Schleife
  const BOGEN = [[165, 790], [135, 810], [130, 860], [150, 910], [200, 935], [340, 935], [430, 915], [490, 885], [520, 820], [525, 720]];   // gebogene Wand in der Affen-Höhle
  const SUEDWAND = [[300, 1075], [450, 1075], [580, 1085], [725, 1100]];                  // mit dem zweiten pinken Loch
  const STUMMEL = [[455, 1080], [460, 1150]];
  const FELS = [   // gestreift + schwarz ausgemalt: dicker Fels
    [[525, 720], [580, 705], [640, 670], [715, 668], [700, 770], [665, 955], [430, 915], [490, 885], [520, 820]],
    [[700, 660], [770, 650], [840, 590], [885, 590], [880, 695], [704, 692]],
    [[1008, 575], [1030, 580], [1075, 690], [1012, 685]],
    [[715, 1100], [825, 1040], [785, 1145]]];
  const HOEHLE = [[298, 575], [215, 560], [140, 590], [105, 660], [95, 720], [65, 790], [55, 880], [70, 950], [120, 1000], [240, 1055], [300, 1075], [450, 1075], [580, 1085], [725, 1100], [800, 1095], [905, 1080], [1000, 1065], [1080, 1030], [1095, 950], [1080, 800], [1060, 690], [1020, 600], [885, 640], [720, 680], [640, 675], [520, 720], [490, 690], [460, 680], [395, 655], [345, 605]];
  const LICHTLOCH = [[930, 900, 1.9], [230, 660, 1.7], [350, 1005, 1.3]];
  const STIEGE_W = [[342, 590], [340, 500], [340, 400], [362, 300], [430, 250], [512, 268]];
  const STIEGE_O = [[950, 402], [1010, 390], [1085, 355], [1140, 285], [1152, 200], [1110, 118], [1020, 95], [940, 140], [893, 183]];
  const BERG = [720, 395], BERG_R = 6.4;
  const BRUECKEN = [[[506, 268], [632, 348]], [[897, 180], [782, 312]]];
  const FLUSS_N = [[695, 130], [725, 130], [722, 180], [690, 240], [655, 300], [610, 285], [625, 250], [655, 195]], FLUSS_S = [[690, 480], [718, 485], [712, 560], [695, 680], [648, 680], [650, 560], [665, 510]];
  const SEE = [[225, 1235], [290, 1290], [350, 1330], [430, 1355], [520, 1375], [610, 1390], [700, 1395], [800, 1388], [915, 1365], [930, 1330], [870, 1430], [760, 1505], [620, 1535], [450, 1515], [340, 1460], [250, 1385], [215, 1310]];
  const PUNKTE = [[612, 205, 't'], [787, 170, 't'], [528, 390, 's'], [537, 540, 't'], [580, 508, 's'], [610, 597, 't'], [780, 535, 's'], [865, 400, 's'], [880, 315, 't'], [915, 300, 's'], [380, 1153, 't'], [328, 1217, 't'], [855, 1230, 't'], [860, 1290, 's']];   // t = Tanne, s = Eissäule
  const AFFEN = [[272, 722], [247, 750], [300, 742], [274, 772], [366, 762], [338, 804], [386, 824], [255, 822], [206, 826], [286, 870]];   // die blauen Punkte
  const MONSTER = [[900, 830], [960, 780], [840, 780], [980, 860], [830, 880], [900, 740], [970, 950], [860, 970]];
  const SCHOLLEN = [[380, 1420, 1.5], [560, 1450, 1.9], [720, 1450, 1.4], [820, 1410, 1.2]];
  const TOR = [262, 1193];   // Holz-Tor nach draußen, nur in der Riesen-Welt (Sandbox, Freies Klettern)

  // ---------- 📐 Rechnen ----------
  const inPoly = (x, z, p) => { let d = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[i], [c, e] = p[j]; if (b > z !== e > z && x < (c - a) * (z - b) / (e - b) + a) d = !d; } return d; };
  const strecke = (x, z, [a, b], [c, e]) => { const dx = c - a, dz = e - b, t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a - dx * t, z - b - dz * t); };
  const linie = (x, z, l, zu) => { let m = 1e9; for (let i = 0; i < l.length - (zu ? 0 : 1); i++) m = Math.min(m, strecke(x, z, l[i], l[(i + 1) % l.length])); return m; };
  const kurve = (l, abstand, zu = false) => {   // weiche Linie durch die Punkte, gleichmäßig verteilt
    const k = new THREE.CatmullRomCurve3(l.map(([x, z]) => new THREE.Vector3(x, 0, z)), zu, 'centripetal'); k.arcLengthDivisions = 600;
    const n = Math.max(1, Math.round(k.getLength() / abstand)), pk = k.getSpacedPoints(n).map(v => [v.x, v.z]); if (zu) pk.pop();
    return pk;
  };
  const weg = l => { const pk = kurve(l, 0.4); return { pk, lang: (pk.length - 1) * 0.4 }; };
  const aufWeg = (g, x, z) => { let b = 0, bd = 1e9; g.pk.forEach(([a, c], i) => { const d = (a - x) ** 2 + (c - z) ** 2; if (d < bd) { bd = d; b = i; } }); return [b / (g.pk.length - 1), Math.sqrt(bd)]; };

  const AUS = PL(AUSSEN), AUSK = kurve(AUS, 1.1, true), HOE = PL(HOEHLE), BR = BRUECKEN.map(PL), SW = weg(PL(STIEGE_W)), SO = weg(PL(STIEGE_O)), BM = P(BERG), WASSER = [FLUSS_N, FLUSS_S, SEE].map(PL);
  const brNah = (x, z) => Math.min(...BR.map(([a, b]) => strecke(x, z, a, b)));
  const STUFEN = 34, stufeH = t => OBEN * Math.min(STUFEN, Math.floor(t * STUFEN) + 1) / STUFEN;
  const TP = { x0: P([475, 0])[0], x1: P([740, 0])[0], z0: P([0, 1178])[1], z1: P([0, 1318])[1], h: 1.5 };   // 🛕

  // ---------- 🎨 Materialien ----------
  const eisWand = M({ map: TEX.eis, color: 0xd6efff, roughness: 0.35 }), eisDecke = M({ map: TEX.eis, color: 0xbfe2f6, roughness: 0.5, emissive: 0x2a5a7a, emissiveIntensity: 0.35 });
  const eisFels = M({ map: TEX.eis, color: 0x8fb4d0, roughness: 0.6 }), stufe = M({ map: TEX.schnee, color: 0xe4eef8, roughness: 0.9 }), meer = M({ color: 0x14557f, roughness: 0.2, metalness: 0.2 });
  const tempelStein = M({ map: TEX.beton, color: 0xd2e6f5, roughness: 0.8 }), nadel = M({ color: 0x3d7a4e, roughness: 0.9 }), wasserMat = M({ color: 0x2aa2cf, roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.86 });

  // ---------- 🧱 Bauteile ----------
  const netz = (v, uv, mat, art, schatten = true) => {   // Dreiecke → Netz, an dem man sich festhalten kann
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, mat); m.castShadow = schatten; m.receiveShadow = true; m.userData.art = art; w.gruppe.add(m); w.fassbar.push(m); return m;
  };
  // Runde Wand: sichtbar ein glattes Band, zum Anstoßen viele Säulen dicht nebeneinander.
  // wie(x, z) → [unten, oben] oder null (= Lücke)
  const wand = (pk, r, wie, mat = eisWand, zu = false) => {
    const n = pk.length, H = pk.map(([x, z]) => wie(x, z)), im = i => zu ? (i + n) % n : Math.max(0, Math.min(n - 1, i));
    const S = pk.map((p, i) => { const a = pk[im(i - 1)], b = pk[im(i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; return [-dz / l * r, dx / l * r]; });
    pk.forEach(([x, z], i) => { if (H[i]) w.koll.push({ typ: 'zyl', x, z, r, y0: H[i][0], y1: H[i][1] }); });
    let v = [], uv = [];
    const vier = (a, b, c, d, u0, u1) => { v.push(...a, ...b, ...c, ...a, ...c, ...d); const h = q => q[1] / 2; uv.push(u0, h(a), u1, h(b), u1, h(c), u0, h(a), u1, h(c), u0, h(d)); };
    const flach = (a, b, c, d) => { v.push(...a, ...b, ...c, ...a, ...c, ...d); for (const q of [a, b, c, a, c, d]) uv.push(q[0] / 2, q[2] / 2); };
    const fertig = () => { if (v.length) netz(v, uv, mat, 'stein'); v = []; uv = []; };
    const kappe = (i, s) => {   // rundes Ende: s = 1 vorne, -1 hinten
      const [x, z] = pk[i], [nx, nz] = S[i], tx = nz * s, tz = -nx * s, [y0, y1] = H[i];
      const pt = (k, y) => { const a = k / 6 * Math.PI; return [x + nx * Math.cos(a) * s + tx * Math.sin(a), y, z + nz * Math.cos(a) * s + tz * Math.sin(a)]; };
      for (let k = 0; k < 6; k++) { vier(pt(k, y0), pt(k + 1, y0), pt(k + 1, y1), pt(k, y1), k / 3, k / 3 + 0.3); v.push(x, y1, z, ...pt(k, y1), ...pt(k + 1, y1)); uv.push(0, 0, 0.5, 0, 0.5, 0.5); if (y0 > 0) { v.push(x, y0, z, ...pt(k + 1, y0), ...pt(k, y0)); uv.push(0, 0, 0.5, 0, 0.5, 0.5); } }
    };
    for (let i = 0; i < (zu ? n : n - 1); i++) {
      const j = (i + 1) % n, A = H[i], B = H[j];
      if (A && B) {
        const e = (k, s, o) => [pk[k][0] + S[k][0] * s, H[k][o], pk[k][1] + S[k][1] * s], u0 = i * 0.55, u1 = u0 + 0.55;
        vier(e(i, 1, 0), e(j, 1, 0), e(j, 1, 1), e(i, 1, 1), u0, u1);
        vier(e(j, -1, 0), e(i, -1, 0), e(i, -1, 1), e(j, -1, 1), u1, u0);
        flach(e(i, 1, 1), e(j, 1, 1), e(j, -1, 1), e(i, -1, 1));
        if (A[0] > 0 || B[0] > 0) flach(e(j, 1, 0), e(i, 1, 0), e(i, -1, 0), e(j, -1, 0));
      }
      if (A && (!B || Math.abs(A[1] - B[1]) > 1.5 || Math.abs(A[0] - B[0]) > 1)) kappe(i, 1);
      if (B && (!A || Math.abs(A[1] - B[1]) > 1.5 || Math.abs(A[0] - B[0]) > 1)) kappe(j, -1);
      if (i % 9 === 8) fertig();
    }
    if (!zu) { if (H[0]) kappe(0, -1); if (H[n - 1]) kappe(n - 1, 1); }
    fertig();
  };
  // Fläche in Kästchen zerlegen und gleiche zu großen Kisten zusammenfassen (nur zum Anstoßen).
  // was(x, z) → null oder [unten, oben]
  const raster = (x0, z0, x1, z1, c, was, extra) => {
    const nx = Math.ceil((x1 - x0) / c), nz = Math.ceil((z1 - z0) / c), g = [];
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const h = was(x0 + (i + 0.5) * c, z0 + (j + 0.5) * c); g.push(h ? h.join() : ''); }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const s = g[j * nx + i]; if (!s) continue;
      let a = i + 1; while (a < nx && g[j * nx + a] === s) a++;
      let b = j + 1; aussen: while (b < nz) { for (let k = i; k < a; k++) if (g[b * nx + k] !== s) break aussen; b++; }
      for (let q = j; q < b; q++) for (let k = i; k < a; k++) g[q * nx + k] = '';
      const [y0, y1] = s.split(',').map(Number); w.koll.push({ typ: 'box', x0: x0 + i * c, x1: x0 + a * c, z0: z0 + j * c, z1: z0 + b * c, y0, y1, ...extra });
    }
  };
  const kasten = p => [Math.min(...p.map(q => q[0])), Math.min(...p.map(q => q[1])), Math.max(...p.map(q => q[0])), Math.max(...p.map(q => q[1]))];
  const form = p => new THREE.Shape(p.map(([x, z]) => new THREE.Vector2(x, z)));
  // Platte / Block mit beliebigem Umriss
  const block = (p, y0, y1, mat, { loecher = [], schatten = true, zelle = 0.7 } = {}) => {
    const s = form(p); for (const [x, z, r] of loecher) { const h = new THREE.Path(); h.absarc(x, z, r, 0, Math.PI * 2, false); s.holes.push(h); }
    const g = new THREE.ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false }); g.rotateX(Math.PI / 2); g.translate(0, y1, 0); const uv = g.attributes.uv.array; for (let i = 0; i < uv.length; i++) uv[i] /= 2;
    const m = new THREE.Mesh(g, mat); m.castShadow = schatten; m.receiveShadow = true; m.userData.art = 'stein'; w.gruppe.add(m); w.fassbar.push(m);
    raster(...kasten(p), zelle, (x, z) => inPoly(x, z, p) && !loecher.some(([a, b, r]) => Math.hypot(x - a, z - b) < r) ? [y0, y1] : null);
    return m;
  };
  const flaeche = (p, y, mat, loch) => { const s = form(p); if (loch) s.holes.push(new THREE.Path(loch.map(([x, z]) => new THREE.Vector2(x, z)))); const g = new THREE.ShapeGeometry(s); g.rotateX(Math.PI / 2); const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.position.y = y; m.receiveShadow = true; w.gruppe.add(m); return m; };
  const stiege = (g, breit) => {
    const n = g.pk.length - 1, bei = t => { const f = t * n, i = Math.min(n - 1, Math.floor(f)), a = g.pk[i], b = g.pk[i + 1], k = f - i, dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); return [a[0] + dx * k, a[1] + dz * k, -dz / l * breit, dx / l * breit]; };
    for (let s = 0; s < STUFEN; s++) {
      const [ax, az, au, av] = bei(s / STUFEN), [bx, bz, bu, bv] = bei((s + 1) / STUFEN), h = OBEN * (s + 1) / STUFEN;
      const e = [[ax - au, az - av], [bx - bu, bz - bv], [bx + bu, bz + bv], [ax + au, az + av]], v = [], uv = [];
      const vier = (a, b, c, d, oben) => { v.push(...a, ...b, ...c, ...a, ...c, ...d); for (const q of [a, b, c, a, c, d]) uv.push(...(oben ? [q[0] / 2, q[2] / 2] : [(q[0] + q[2]) / 2, q[1] / 2])); };
      const o = e.map(([x, z]) => [x, h, z]), u = e.map(([x, z]) => [x, 0, z]);
      vier(o[3], o[2], o[1], o[0], true); for (let k = 0; k < 4; k++) { const l = (k + 1) % 4; vier(u[l], u[k], o[k], o[l]); }
      netz(v, uv, stufe, 'stein');
    }
    raster(...(([a, b, c, d]) => [a - breit, b - breit, c + breit, d + breit])(kasten(g.pk)), 0.6, (x, z) => { const [t, d] = aufWeg(g, x, z); return d < breit && !((t === 0 || t === 1) && d > 0.45) ? [0, Math.round(stufeH(t) * 1000) / 1000] : null; });
  };

  let flocken = null; const pinguine = []; let zeiger = null;

  // ---------- 🧭 Wege für die Bots: 1-m-Kästchen mit allen Böden übereinander ----------
  const NX = 82, NZ = 106, X0 = -41, Z0 = -53;
  let W = null;
  const wegeBauen = () => {
    const zellen = Array.from({ length: NX * NZ }, () => []), rr = 0.42;
    for (const c of w.koll) {
      const [a, b, d, e] = c.typ === 'box' ? [c.x0, c.x1, c.z0, c.z1] : [c.x - c.r, c.x + c.r, c.z - c.r, c.z + c.r];
      for (let i = Math.max(0, Math.floor(a - rr - X0 - 0.5)); i <= Math.min(NX - 1, Math.ceil(b + rr - X0)); i++) for (let j = Math.max(0, Math.floor(d - rr - Z0 - 0.5)); j <= Math.min(NZ - 1, Math.ceil(e + rr - Z0)); j++) {
        const x = X0 + i + 0.5, z = Z0 + j + 0.5, ab = c.typ === 'box' ? Math.hypot(Math.max(a - x, 0, x - b), Math.max(d - z, 0, z - e)) : Math.max(0, Math.hypot(x - c.x, z - c.z) - c.r);
        if (ab < rr) zellen[j * NX + i].push([c, ab < 0.05]);
      }
    }
    const kn = [], in_ = zellen.map(() => []);   // Knoten: { x, z, h, c }
    zellen.forEach((l, c) => {
      const x = X0 + c % NX + 0.5, z = Z0 + Math.floor(c / NX) + 0.5; if (!inPoly(x, z, AUSK)) return;
      const hs = [0, ...new Set(l.filter(q => q[1]).map(q => q[0].y1))].sort((a, b) => a - b);
      for (const h of hs) if (h < 12 && !l.some(([k]) => k.y0 < h + 1 && k.y1 > h + 0.45)) { in_[c].push(kn.length); kn.push({ x, z, h, c }); }
    });
    const nach = kn.map(() => []), her = kn.map(() => []);
    kn.forEach((k, a) => { const i = k.c % NX; for (const c of [i ? k.c - 1 : -1, i < NX - 1 ? k.c + 1 : -1, k.c - NX, k.c + NX]) for (const b of in_[c] || []) if (kn[b].h - k.h <= 0.7 && kn[b].h - k.h > -9.5) {
      if (k.h - kn[b].h > 0.7 && in_[c].some(q => kn[q].h > kn[b].h && kn[q].h <= k.h + 0.7)) continue;   // nicht durch einen Boden durchfallen
      nach[a].push(b); her[b].push(a); } });
    W = { kn, in_, nach, her, n: w.koll.length, felder: new Map(), liste: null };
    const s = P(AFFEN[4]), los = knoten(s[0], 0.4, s[1]), da = new Set([los]), q = [los]; for (const a of q) for (const b of nach[a]) if (!da.has(b)) { da.add(b); q.push(b); }
    W.liste = q; return W;
  };
  const wege = () => W || wegeBauen();
  const knoten = (x, y, z) => {   // welcher Boden ist direkt unter mir?
    let b = -1, bw = 1e9; const i = Math.floor(x - X0), j = Math.floor(z - Z0);
    for (let r = 0; r <= 3; r++) { for (let a = -r; a <= r; a++) for (let c = -r; c <= r; c++) { if (Math.max(Math.abs(a), Math.abs(c)) !== r || i + a < 0 || i + a >= NX || j + c < 0 || j + c >= NZ) continue;
      for (const k of W.in_[(j + c) * NX + i + a]) { const q = W.kn[k], dy = y - q.h, wert = Math.hypot(q.x - x, q.z - z) + (dy < 0.1 ? 20 : dy * 0.4); if (wert < bw) { bw = wert; b = k; } } } if (b >= 0 && bw < 8) break; }
    return b;
  };
  const fluten = ziel => {
    let f = W.felder.get(ziel); if (f) return f;
    f = new Int32Array(W.kn.length).fill(-1); f[ziel] = 0; const q = [ziel]; for (const a of q) for (const b of W.her[a]) if (f[b] < 0) { f[b] = f[a] + 1; q.push(b); }
    if (W.felder.size > 40) W.felder.delete(W.felder.keys().next().value); W.felder.set(ziel, f); return f;
  };
  const gerade = (x, z, h, k) => { const l = Math.hypot(k.x - x, k.z - z), n = Math.ceil(l / 0.4); for (let s = 1; s <= n; s++) { const a = x + (k.x - x) * s / n, b = z + (k.z - z) * s / n, c = Math.floor(b - Z0) * NX + Math.floor(a - X0); let best = null; for (const q of W.in_[c] || []) if (Math.abs(W.kn[q].h - h) <= 0.7) best = W.kn[q].h; if (best === null) return false; h = best; } return true; };

  const ausserhalb = (x, z, d) => !inPoly(x, z, AUS) && linie(x, z, AUS, true) > d;
  const imWasser = (x, z) => WASSER.some(p => inPoly(x, z, p));

  const karte = {
    id: 'eisberg', name: '❄️ Eisberg', rand: 53, folgen: true,
    stimmung: { himmel: 0xcfe4f5, nebel: 0xe2ecf5, near: 32, far: 120, hemi: 0xffffff, boden: 0x9ab0c8, hemiI: 1.15, sonne: 2.2, sonneFarbe: 0xffffff },
    bauen() {
      W = null; const weit = !!this.weit, z = zufall(2812);
      boden(MAT.schnee, 'gras', 200, 60);
      if (!weit) {   // 🌊 rundherum das kalte Meer mit Eisschollen
        const n = AUSK.length, ufer = AUSK.map(([x, zz], i) => { const a = AUSK[(i + n - 3) % n], b = AUSK[(i + 3) % n], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; return [x + dz / l * 3.2, zz - dx / l * 3.2]; });
        const loch = ufer.filter(([x, zz]) => linie(x, zz, AUS, true) > 2.6);
        flaeche([[-100, -100], [100, -100], [100, 100], [-100, 100]], 0.03, meer, loch);
        for (let k = 0; k < 70; k++) { const x = (z() - 0.5) * 170, zz = (z() - 0.5) * 170; if (!ausserhalb(x, zz, 7)) continue; const r = 0.8 + z() * 2.6, s = deko(new THREE.CylinderGeometry(r, r * 1.08, 0.3, 7), MAT.schnee, x, 0.1, zz, false); s.rotation.y = z() * 6; if (z() < 0.3) { const h = 2 + z() * 6, q = deko(new THREE.ConeGeometry(r * 0.8, h, 5), eisWand, x, h / 2, zz, false); q.rotation.y = z() * 6; } }
      }
      // 🧊 Wände
      const zack = (x, zz) => Math.sin(x * 1.3 + zz * 0.7) * 0.25 + Math.sin(zz * 1.9 - x * 0.4) * 0.2, niedrig = (x, zz) => brNah(x, zz) < 2.5, torP = P(TOR), pinkN = P([345, 605]), pinkS = P([372, 1077]);
      const hoch = (x, zz) => {
        if (niedrig(x, zz)) return OBEN - 0.6;
        const [a, da] = aufWeg(SW, x, zz), [b, db] = aufWeg(SO, x, zz);
        if (da < 5 && a > 0.02) return Math.max(6.6, stufeH(a) + 1.7); if (db < 5 && b > 0.02) return Math.max(5, stufeH(b) + 1.7);
        return zz < P([0, 540])[1] ? 11 + zack(x, zz) * 2 : zz < P([0, 1085])[1] ? 7 + zack(x, zz) : 8 + zack(x, zz);
      };
      wand(AUSK, 1, (x, zz) => [weit && Math.hypot(torP[0] - x, torP[1] - zz) < 2.9 ? 4.2 : 0, hoch(x, zz)], eisWand, true);
      if (weit) {   // 🚪 Rahmen ums Tor
        const n = AUSK.length, i = AUSK.reduce((b, q, k) => Math.hypot(q[0] - torP[0], q[1] - torP[1]) < Math.hypot(AUSK[b][0] - torP[0], AUSK[b][1] - torP[1]) ? k : b, 0), a = AUSK[(i + n - 2) % n], b = AUSK[(i + 2) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l;
        for (const t of [-1, 1]) for (const q of [-1.1, 1.1]) saeule(AUSK[i][0] + ux * t * 2.1 - uz * q, AUSK[i][1] + uz * t * 2.1 + ux * q, 0.24, 0, 4.4, MAT.rinde, 'holz');
        for (const q of [-1.1, 1.1]) { const m = deko(new THREE.BoxGeometry(5, 0.45, 0.4), MAT.holzBrett, AUSK[i][0] - uz * q, 4.45, AUSK[i][1] + ux * q); m.rotation.y = -Math.atan2(uz, ux); }
      }
      wand(kurve(PL(LOCH_N), 0.55), 0.9, (x, zz) => [Math.hypot(x - pinkN[0], zz - pinkN[1]) < 2.4 ? 3.6 : 0, 7]);
      wand(kurve(PL(INSEL_W), 1, true), 0.8, (x, zz) => [0, niedrig(x, zz) ? OBEN - 0.6 : 10.6], eisWand, true);
      wand(kurve(PL(INSEL_O), 1, true), 0.8, (x, zz) => [0, niedrig(x, zz) ? OBEN - 0.6 : 11.6], eisWand, true);
      for (const l of [PLATZ_NW, PLATZ_NO]) wand(kurve(PL(l), 1), 0.8, (x, zz) => [0, niedrig(x, zz) ? OBEN - 0.6 : 10.6]);
      block(PL(INSEL_W), 0, 10, MAT.schnee); block(PL(INSEL_O), 0, 11, MAT.schnee);
      wand(kurve(PL(BOGEN), 0.8), 0.6, () => [0, DACH + 0.1]);
      wand(kurve(PL(SUEDWAND), 0.8), 0.9, (x, zz) => [Math.hypot(x - pinkS[0], zz - pinkS[1]) < 2.9 ? 3.6 : 0, 7.2]);
      wand(kurve(PL(STUMMEL), 0.8), 0.7, () => [0, 5]);
      // 🪨 Dicker Fels (gestreift + schwarz)
      FELS.forEach((f, i) => { block(PL(f), 0, i < 2 ? 8.6 : 7.4, eisFels, { zelle: 0.3 }); flaeche(PL(f), i < 2 ? 8.66 : 7.46, MAT.schneeDach); });
      // 🕳️ Höhlendecke aus Eis (lässt Licht durch) mit drei Lichtlöchern
      const licht = LICHTLOCH.map(([x, y, r]) => [...P([x, y]), r]);
      block(HOE, DACH, DACH + 0.8, eisDecke, { loecher: licht, schatten: false, zelle: 0.6 });
      // 🪜 Stiegen + 🌉 Brücken + 🏔️ Eisberg in der Mitte
      stiege(SW, 3); stiege(SO, 3.1);
      for (const [r, y0, y1, mat] of [[BERG_R + 0.4, 0, 4.4, eisWand], [BERG_R, 4.4, OBEN, MAT.schnee]]) {   // ganz gerade, damit man genau dort anstößt, wo man das Eis sieht
        const g = new THREE.CylinderGeometry(r, r, y1 - y0, 48), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * Math.round(Math.PI * r), uv.getY(i) * (y1 - y0) / 2);
        const m = deko(g, mat, BM[0], (y0 + y1) / 2, BM[1]); m.userData.art = 'stein'; w.fassbar.push(m); w.koll.push({ typ: 'zyl', x: BM[0], z: BM[1], r, y0, y1 });
      }
      saeule(BM[0], BM[1], 0.07, OBEN, OBEN + 3.6, MAT.rinde, 'holz');
      zeiger = deko(new THREE.PlaneGeometry(1.2, 0.7), MAT.fahne, BM[0] + 0.62, OBEN + 3.2, BM[1], false);
      for (const [a, b] of BR) {
        const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), ux = dx / l, uz = dz / l, B = 1.4;
        const m = deko(new THREE.BoxGeometry(l, 0.4, B * 2), MAT.holzBrett, (a[0] + b[0]) / 2, OBEN - 0.17, (a[1] + b[1]) / 2); m.rotation.y = -Math.atan2(dz, dx); m.userData.art = 'holz'; w.fassbar.push(m);
        for (let k = 0.4; k < l; k += 0.8) { const q = deko(new THREE.BoxGeometry(0.08, 0.03, B * 2), MAT.rinde, a[0] + ux * k, OBEN + 0.035, a[1] + uz * k, false); q.rotation.y = m.rotation.y; }
        raster(Math.min(a[0], b[0]) - B, Math.min(a[1], b[1]) - B, Math.max(a[0], b[0]) + B, Math.max(a[1], b[1]) + B, 0.45, (x, zz) => { const t = (x - a[0]) * ux + (zz - a[1]) * uz; return t > 0 && t < l && Math.abs((x - a[0]) * -uz + (zz - a[1]) * ux) < B ? [OBEN - 0.37, OBEN + 0.03] : null; });
        for (const s of [-1, 1]) {   // Geländer: Pfosten + Seil
          const an = (k, y) => new THREE.Vector3(a[0] + ux * k - uz * B * s, y, a[1] + uz * k + ux * B * s), N = Math.floor(l / 1.7);
          for (let k = 1; k < N; k++) { const p = an(k * 1.7, 0); saeule(p.x, p.z, 0.09, OBEN, OBEN + 1.05, MAT.rinde, 'holz'); if (k > 1) { const p0 = an((k - 1) * 1.7, OBEN + 0.95), p1 = an(k * 1.7, OBEN + 0.95), mi = p0.clone().lerp(p1, 0.5); mi.y -= 0.18; const g = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(p0, mi, p1), 6, 0.035, 5); const r = new THREE.Mesh(g, MAT.seil); w.gruppe.add(r); } }
        }
      }
      // 🌊 Fluss + See, dazu Wasserfälle am Eisberg
      for (const p of WASSER) flaeche(p, 0.05, wasserMat);
      for (const [a, b] of [[642, 295], [705, 503]]) { const [x, zz] = P([a, b]), wi = Math.atan2(x - BM[0], zz - BM[1]); for (const [r, y0, y1] of [[BERG_R + 0.4, 0, 4.4], [BERG_R, 4.4, OBEN]]) deko(new THREE.CylinderGeometry(r + 0.06, r + 0.06, y1 - y0, 6, 1, true, wi - 0.19, 0.38), wasserMat, BM[0], (y0 + y1) / 2, BM[1], false); }
// 🕳️ Hier verschwindet der Fluss im Fels: Tunnel-Tor, ganz dicht an der Felswand (Fels-Kante auf der Zeichnung: 640,670 → 715,668)
      const [k0, k1] = PL([[640, 670], [715, 668]]), [tx] = P([671.5, 0]), tz = k0[1] + (k1[1] - k0[1]) * (tx - k0[0]) / (k1[0] - k0[0]), tw = Math.PI - Math.atan2(k1[1] - k0[1], k1[0] - k0[0]);
      const tief = w.malTextur(128, (g, n) => { const v = g.createRadialGradient(n / 2, n * 0.55, n * 0.08, n / 2, n * 0.5, n * 0.52); v.addColorStop(0, '#020910'); v.addColorStop(0.55, '#07202f'); v.addColorStop(1, '#1d5878'); g.fillStyle = v; g.fillRect(0, 0, n, n); });
      deko(new THREE.CircleGeometry(1.55, 24, 0, Math.PI), new THREE.MeshBasicMaterial({ map: tief }), tx, 0.04, tz - 0.03, false).rotation.y = tw;
      deko(new THREE.TorusGeometry(1.6, 0.24, 7, 18, Math.PI), eisWand, tx, 0, tz, true).rotation.y = tw;
      for (const [x, y, r] of SCHOLLEN) { const [a, b] = P([x, y]); saeule(a, b, r, 0, 0.32, MAT.schnee, 'gras'); }
      // 🛕 Tempel
      const mx = (TP.x0 + TP.x1) / 2, mz = (TP.z0 + TP.z1) / 2, K = (a, b, c, d, e, f, m = tempelStein) => w.kiste(a, b, c, d, e, f, m, 'stein');
      K(TP.x0, 0, TP.z0, TP.x1, TP.h, TP.z1);
      for (let k = 0; k < 4; k++) { const h = TP.h * (k + 1) / 5, l0 = P([0, 1192])[1], r0 = P([0, 1235])[1]; K(TP.x0 - 0.75 * (4 - k), 0, l0, TP.x0 - 0.75 * (3 - k), h, l0 + 4.4); K(TP.x1 + 0.75 * (3 - k), 0, r0, TP.x1 + 0.75 * (4 - k), h, r0 + 4.4); }
      const [ix0, iz0] = P([508, 1196]), [ix1, iz1] = P([690, 1298]);
      for (let k = 0; k < 5; k++) for (const zz of [iz0, iz1]) saeule(ix0 + (ix1 - ix0) * k / 4, zz, 0.42, TP.h, 6, eisWand, 'stein');
      K(ix0 - 1, 6, iz0 - 0.9, ix1 + 1, 6.6, iz1 + 0.9); K(ix0 + 0.6, 6.6, iz0 + 0.4, ix1 - 0.6, 7.3, iz1 - 0.4, MAT.schnee); K(ix0 + 3, 7.3, iz0 + 1.7, ix1 - 3, 8, iz1 - 1.7, MAT.schnee);
      saeule(mx - 0.7, mz, 0.75, TP.h, 6, MAT.kristall, 'stein');   // die Säule in der Mitte leuchtet
      // 🌲 Bäume + Eissäulen genau auf den Punkten
      for (const [a, b, art] of PUNKTE) {
        const [x, zz] = P([a, b]);
        if (art === 's') { const h = 5 + z() * 3; saeule(x, zz, 0.75, 0, h, MAT.eis, 'stein'); deko(new THREE.ConeGeometry(0.72, 1.6, 9), MAT.eis, x, h + 0.8, zz); continue; }
        const platz = Math.min(...w.koll.map(c => c.y1 < 2 ? 9 : c.typ === 'box' ? Math.hypot(Math.max(c.x0 - x, 0, x - c.x1), Math.max(c.z0 - zz, 0, zz - c.z1)) : Math.hypot(x - c.x, zz - c.z) - c.r)), f = Math.max(0.5, Math.min(1, (platz - 0.1) / 2.1));
        const h = 7 + z() * 2; saeule(x, zz, 0.3, 0, h, MAT.rinde, 'holz');
        for (let k = 0; k < 4; k++) { deko(new THREE.ConeGeometry((2.1 - k * 0.42) * f, 2.1, 10), nadel, x, h * 0.36 + k * h * 0.17, zz); deko(new THREE.ConeGeometry((1.2 - k * 0.24) * f, 0.55, 10), MAT.schnee, x, h * 0.36 + 0.8 + k * h * 0.17, zz, false); }
      }
      // ✨ Kristalle an den Höhlenwänden, Eiszapfen an der Decke
      const inH = (x, zz) => inPoly(x, zz, HOE), nurH = (d, y) => q => { const x = X0 + q() * NX, zz = Z0 + q() * NZ; return inH(x, zz) && linie(x, zz, HOE, true) > 1.3 && !licht.some(([a, b, r]) => Math.hypot(a - x, b - zz) < r + 0.4) && y(x, zz, q); };
      const zapfen = new THREE.ConeGeometry(0.16, 1, 6); zapfen.rotateX(Math.PI); zapfen.translate(0, -0.5, 0);
      streuen(260, zapfen, eisWand, nurH(0, (x, zz, q) => [x, DACH + 0.02, zz, 0.7 + q() * 0.9, q() * 6, 0.4 + q() * 1.1]));
      const kr = new THREE.ConeGeometry(0.16, 0.9, 5); kr.translate(0, 0.4, 0);
      const wandNah = AUSK.concat(kurve(PL(SUEDWAND), 1), kurve(PL(BOGEN), 1), FELS.flatMap(f => kurve(PL(f), 1, true))).filter(([x, zz]) => inPoly(x, zz, HOE) || linie(x, zz, HOE, true) < 1);
      for (const mat of [MAT.kristall, MAT.kristallLila]) streuen(mat === MAT.kristall ? 80 : 60, kr, mat, q => { const [a, b] = wandNah[Math.floor(q() * wandNah.length)], u = q() * 6.28, x = a + Math.cos(u) * 1.35, zz = b + Math.sin(u) * 1.35; return inH(x, zz) && !karte.sperre(x, zz) && linie(x, zz, HOE, true) > 0.9 ? [x, 0, zz, 0.6 + q(), q() * 6, 0.5 + q() * 1.2] : null; });
      for (const [a, b, f] of [[290, 800, 0x8fe0ff], [560, 1015, 0xb89aff], [900, 860, 0x7fd8ff]]) { const l = new THREE.PointLight(f, 14, 17, 1.4); l.position.set(P([a, b])[0], DACH - 1, P([a, b])[1]); w.gruppe.add(l); }
      // ❄️ kleine Schneehaufen
      streuen(160, new THREE.SphereGeometry(0.5, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), MAT.schnee, q => { const x = X0 + q() * NX, zz = Z0 + q() * NZ; return karte.frei(x, zz) ? [x, 0, zz, 0.5 + q() * 1.2, 0, 0.22] : null; });
      // 🐧 Pinguine am See
      pinguine.length = 0;
      const schwarz = M({ color: 0x1a1a22, roughness: 0.6 }), weiss = M({ color: 0xf8f8f8, roughness: 0.6 }), gelb = M({ color: 0xffa020, roughness: 0.5 });
      for (let k = 0; k < 9; k++) {
        const pg = new THREE.Group(), teil = (geo, mat, x, y, zz) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, zz); m.castShadow = true; pg.add(m); return m; };
        teil(new THREE.SphereGeometry(0.28, 12, 10), schwarz, 0, 0.42, 0).scale.y = 1.5; teil(new THREE.SphereGeometry(0.24, 12, 10), weiss, 0, 0.4, 0.13).scale.set(0.9, 1.35, 0.6);
        teil(new THREE.SphereGeometry(0.19, 12, 10), schwarz, 0, 0.92, 0); teil(new THREE.ConeGeometry(0.05, 0.16, 6), gelb, 0, 0.9, 0.22).rotation.x = Math.PI / 2;
        for (const s of [-0.07, 0.07]) { teil(new THREE.SphereGeometry(0.035, 6, 4), weiss, s, 0.97, 0.15); teil(new THREE.BoxGeometry(0.1, 0.03, 0.16), gelb, s * 1.4, 0.02, 0.05); }
        pg.scale.setScalar(0.8 + (k % 3) * 0.2); w.gruppe.add(pg);
        const [x, zz] = P([[400, 1385], [640, 1430], [810, 1405]][k % 3]); pinguine.push({ g: pg, mx: x, mz: zz, w: k * 1.7, r: 2 + (k % 3) * 0.5, v: 0.25 + (k % 4) * 0.08 });
      }
      // ❄️ Schneeflocken (nicht in den Höhlen)
      const n = 1500, pos = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) { let x, zz; do { x = (Math.random() - 0.5) * 100; zz = (Math.random() - 0.5) * 110; } while (inH(x, zz)); pos.set([x, Math.random() * 25, zz], i * 3); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      flocken = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.12, transparent: true, opacity: 0.9 })); w.gruppe.add(flocken);
    },
    // Darf hier Deko stehen? (draußen, nicht im Wasser, nicht auf Stiegen und Wegen)
    sperre: (x, z) => w.koll.some(c => c.y0 < 1 && (c.typ === 'box' ? x > c.x0 - 0.1 && x < c.x1 + 0.1 && z > c.z0 - 0.1 && z < c.z1 + 0.1 : Math.hypot(x - c.x, z - c.z) < c.r + 0.1)),
    frei: (x, z) => inPoly(x, z, AUS) && !imWasser(x, z) && WASSER.every(p => linie(x, z, p, true) > 1.4) && !inPoly(x, z, HOE) && linie(x, z, HOE, true) > 3 && Math.hypot(x - P(TOR)[0], z - P(TOR)[1]) > 5 && linie(x, z, AUS, true) > 1.8 && aufWeg(SW, x, z)[1] > 4 && aufWeg(SO, x, z)[1] > 4.5 && !(x > TP.x0 - 4.5 && x < TP.x1 + 4.5 && z > TP.z0 - 1.5 && z < TP.z1 + 1.5),
    wasser: p => p.y < 0.62 && (imWasser(p.x, p.z) || ausserhalb(p.x, p.z, 2.8)),
    draussen: p => p.y < 0.6 && ausserhalb(p.x, p.z, 3.4),   // 🌊 ins Meer gefallen
    spawn(i) { const [x, z] = P(AFFEN[i % AFFEN.length]), r = Math.floor(i / AFFEN.length); return [x + (r % 2) * 0.95, 1, z + Math.floor(r / 2) * 0.95]; },
    monsterSpawn(i) { const [x, z] = P(MONSTER[i % MONSTER.length]); return [x + Math.floor(i / 8) * 1.1, 0.5, z]; },
    knastOrt() { const [x, z] = P([895, 860]); return [x, 1, z]; },
    wander() { const L = wege().liste, k = W.kn[L[Math.floor(Math.random() * L.length)]]; return new THREE.Vector3(k.x, k.h + 0.4, k.z); },
    navi(von, nach) {
      wege(); const a = knoten(von.x, von.y, von.z), b = knoten(nach.x, nach.y, nach.z); if (a < 0 || b < 0 || a === b) return null;
      const f = fluten(b); if (f[a] < 0) return null;
      let k = a, ziel = -1; const h = W.kn[a].h;
      for (let s = 0; s < 14 && f[k] > 0; s++) {
        let m = -1; const dz = Math.abs(nach.z - W.kn[k].z) > Math.abs(nach.x - W.kn[k].x);
        for (const q of W.nach[k]) if (f[q] === f[k] - 1) { m = q; if ((Math.abs(q === undefined ? 0 : W.kn[q].z - W.kn[k].z) > 0.5) === (s & 1 ? !dz : dz)) break; }
        if (m < 0 || (s > 0 && !gerade(von.x, von.z, h, W.kn[m]))) break; k = ziel = m;
      }
      if (ziel < 0) return null; const q = W.kn[ziel]; return ziel === b ? null : new THREE.Vector3(q.x, q.h, q.z);
    },
    // 🏃 Wohin flüchten? Weit weg von den Monstern, aber nicht an ihnen vorbei
    fluchtZiel(p, jaeger) {
      let best = null, bw = -1e9;
      for (let k = 0; k < 10; k++) {
        const q = this.wander(), s = this.navi(p, q) || q, d = Math.hypot(s.x - p.x, s.z - p.z) || 1; let wert = 0;
        for (const j of jaeger) { const jd = Math.hypot(j.x - p.x, j.z - p.z) || 1; wert += Math.min(30, q.distanceTo(j)) - 22 * Math.max(-0.2, ((s.x - p.x) * (j.x - p.x) + (s.z - p.z) * (j.z - p.z)) / (d * jd)); }
        if (wert > bw) { bw = wert; best = q; }
      }
      return best;
    },
    test: { P, AUSK, wege, inPoly, STIEGE_W, STIEGE_O, BERG, MONSTER, AFFEN },
    menuKamera: (t, k) => { k.position.set(Math.cos(t) * 40, 30, Math.sin(t) * 46); k.lookAt(0, 2, 0); },
    update(dt, zeit) {
      for (const p of pinguine) {   // 🐧 watscheln im Kreis
        p.w += dt * p.v;
        const px = p.mx + Math.cos(p.w) * p.r, pz = p.mz + Math.sin(p.w) * p.r, auf = SCHOLLEN.some(([a, b, r]) => Math.hypot(P([a, b])[0] - px, P([a, b])[1] - pz) < r + 0.1) ? 0.32 : 0;
        p.g.position.set(px, auf + Math.abs(Math.sin(zeit * 8 + p.r)) * 0.07 + Math.max(0, Math.sin(zeit * 0.9 + p.r * 2) - 0.93) * 5, pz);   // ab und zu ein Hüpfer
        p.g.rotation.set(Math.sin(zeit * 16 + p.r) * 0.05, -p.w + Math.sin(zeit * 8 + p.r) * 0.12, Math.sin(zeit * 8 + p.r) * 0.2);
      }
      if (flocken) { const p = flocken.geometry.attributes.position; for (let i = 0; i < p.count; i++) { let y = p.getY(i) - dt * 1.6; if (y < 0) y += 25; p.setY(i, y); } p.needsUpdate = true; }
      if (zeiger) zeiger.rotation.y = Math.sin(zeit * 3) * 0.3;
    },
    klang(s) { s.rauschen(2.5, 400, 0.5, 0.05, 'lowpass'); },   // 🌬️ Wind
  };
  return karte;
}
