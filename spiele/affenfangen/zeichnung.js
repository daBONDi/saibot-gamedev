// =====================================================================
//  ✏️ BAUKASTEN für Karten, die das Kind gezeichnet hat (eisberg.js, urwald.js)
//  Runde Wände, dicke Felsen, Flächen, Stiegen und Wege für die Bots
// =====================================================================
export function zeichenKasten(w, { MAT }) {
  const { THREE, saeule, deko } = w;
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

  const netz = (v, uv, mat, art, schatten = true) => {   // Dreiecke → Netz, an dem man sich festhalten kann
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, mat); m.castShadow = schatten; m.receiveShadow = true; m.userData.art = art; w.gruppe.add(m); w.fassbar.push(m); return m;
  };
  // Runde Wand: sichtbar ein glattes Band, zum Anstoßen viele Säulen dicht nebeneinander.
  // wie(x, z) → [unten, oben] oder null (= Lücke)
  const wand = (pk, r, wie, mat, zu = false, matOben = null) => {
    const n = pk.length, H = pk.map(([x, z]) => wie(x, z)), im = i => zu ? (i + n) % n : Math.max(0, Math.min(n - 1, i));
    const S = pk.map((p, i) => { const a = pk[im(i - 1)], b = pk[im(i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; return [-dz / l * r, dx / l * r]; });
    pk.forEach(([x, z], i) => { if (H[i]) w.koll.push({ typ: 'zyl', x, z, r, y0: H[i][0], y1: H[i][1] }); });
    let v = [], uv = [], vo = [], uo = [];
    const vier = (a, b, c, d, u0, u1) => { v.push(...a, ...b, ...c, ...a, ...c, ...d); const h = q => q[1] / 2; uv.push(u0, h(a), u1, h(b), u1, h(c), u0, h(a), u1, h(c), u0, h(d)); };
    const flach = (a, b, c, d, oben) => { const V = oben && matOben ? vo : v, U = oben && matOben ? uo : uv; V.push(...a, ...b, ...c, ...a, ...c, ...d); for (const q of [a, b, c, a, c, d]) U.push(q[0] / 2, q[2] / 2); };
    const fertig = () => { if (v.length) netz(v, uv, mat, 'stein'); if (vo.length) netz(vo, uo, matOben, 'gras'); v = []; uv = []; vo = []; uo = []; };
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
        flach(e(i, 1, 1), e(j, 1, 1), e(j, -1, 1), e(i, -1, 1), true);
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
  const stufeH = (t, n, hoch) => hoch * Math.min(n, Math.floor(t * n) + 1) / n;
  const stiege = (g, breit, STUFEN, OBEN, stufe) => {
    const n = g.pk.length - 1, bei = t => { const f = t * n, i = Math.min(n - 1, Math.floor(f)), a = g.pk[i], b = g.pk[i + 1], k = f - i, dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); return [a[0] + dx * k, a[1] + dz * k, -dz / l * breit, dx / l * breit]; };
    for (let s = 0; s < STUFEN; s++) {
      const [ax, az, au, av] = bei(s / STUFEN), [bx, bz, bu, bv] = bei((s + 1) / STUFEN), h = OBEN * (s + 1) / STUFEN;
      const e = [[ax - au, az - av], [bx - bu, bz - bv], [bx + bu, bz + bv], [ax + au, az + av]], v = [], uv = [];
      const vier = (a, b, c, d, oben) => { v.push(...a, ...b, ...c, ...a, ...c, ...d); for (const q of [a, b, c, a, c, d]) uv.push(...(oben ? [q[0] / 2, q[2] / 2] : [(q[0] + q[2]) / 2, q[1] / 2])); };
      const o = e.map(([x, z]) => [x, h, z]), u = e.map(([x, z]) => [x, 0, z]);
      vier(o[3], o[2], o[1], o[0], true); for (let k = 0; k < 4; k++) { const l = (k + 1) % 4; vier(u[l], u[k], o[k], o[l]); }
      netz(v, uv, stufe, 'stein');
    }
    raster(...(([a, b, c, d]) => [a - breit, b - breit, c + breit, d + breit])(kasten(g.pk)), 0.6, (x, z) => { const [t, d] = aufWeg(g, x, z); return d < breit && !((t === 0 || t === 1) && d > 0.45) ? [0, Math.round(stufeH(t, STUFEN, OBEN) * 1000) / 1000] : null; });
  };

  // 🚪 Holz-Rahmen um das Tor in die Riesen-Welt
  const holzTor = (torP, AUSK) => {
        const n = AUSK.length, i = AUSK.reduce((b, q, k) => Math.hypot(q[0] - torP[0], q[1] - torP[1]) < Math.hypot(AUSK[b][0] - torP[0], AUSK[b][1] - torP[1]) ? k : b, 0), a = AUSK[(i + n - 2) % n], b = AUSK[(i + 2) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l;
        for (const t of [-1, 1]) for (const q of [-1.1, 1.1]) saeule(AUSK[i][0] + ux * t * 2.1 - uz * q, AUSK[i][1] + uz * t * 2.1 + ux * q, 0.24, 0, 4.4, MAT.rinde, 'holz');
        for (const q of [-1.1, 1.1]) { const m = deko(new THREE.BoxGeometry(5, 0.45, 0.4), MAT.holzBrett, AUSK[i][0] - uz * q, 4.45, AUSK[i][1] + ux * q); m.rotation.y = -Math.atan2(uz, ux); }
  };

  // ---------- 🧭 Wege für die Bots: 1-m-Kästchen mit allen Böden übereinander ----------
  // AUSK = Außenwand, start = [x, z] vom Affen-Start, box = [kleinstes x, kleinstes z, Breite, Länge]
  const wegeNetz = ({ AUSK, start, hoehe = 0.4, box: [X0, Z0, NX, NZ], sperr }) => {   // sperr(x, z) = da laufen Bots nicht hin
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
      const x = X0 + c % NX + 0.5, z = Z0 + Math.floor(c / NX) + 0.5; if (!inPoly(x, z, AUSK) || (sperr && sperr(x, z))) return;
      const hs = [0, ...new Set(l.filter(q => q[1]).map(q => q[0].y1))].sort((a, b) => a - b);
      for (const h of hs) if (h < 12 && !l.some(([k]) => k.y0 < h + 1 && k.y1 > h + 0.45)) { in_[c].push(kn.length); kn.push({ x, z, h, c }); }
    });
    const nach = kn.map(() => []), her = kn.map(() => []);
    kn.forEach((k, a) => { const i = k.c % NX; for (const c of [i ? k.c - 1 : -1, i < NX - 1 ? k.c + 1 : -1, k.c - NX, k.c + NX]) for (const b of in_[c] || []) if (kn[b].h - k.h <= 0.7 && kn[b].h - k.h > -9.5) {
      if (k.h - kn[b].h > 0.7 && in_[c].some(q => kn[q].h > kn[b].h && kn[q].h <= k.h + 0.7)) continue;   // nicht durch einen Boden durchfallen
      nach[a].push(b); her[b].push(a); } });
    W = { kn, in_, nach, her, n: w.koll.length, felder: new Map(), liste: null };
    const s = start, los = knoten(s[0], hoehe, s[1]), da = new Set([los]), q = [los]; for (const a of q) for (const b of nach[a]) if (!da.has(b)) { da.add(b); q.push(b); }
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

    const wander = () => { const L = wege().liste, k = W.kn[L[Math.floor(Math.random() * L.length)]]; return new THREE.Vector3(k.x, k.h + 0.4, k.z); };
    const navi = (von, nach) => {
      wege(); const a = knoten(von.x, von.y, von.z), b = knoten(nach.x, nach.y, nach.z); if (a < 0 || b < 0 || a === b) return null;
      const f = fluten(b); if (f[a] < 0) return null;
      let k = a, ziel = -1; const h = W.kn[a].h;
      for (let s = 0; s < 14 && f[k] > 0; s++) {
        let m = -1; const dz = Math.abs(nach.z - W.kn[k].z) > Math.abs(nach.x - W.kn[k].x);
        for (const q of W.nach[k]) if (f[q] === f[k] - 1) { m = q; if ((Math.abs(q === undefined ? 0 : W.kn[q].z - W.kn[k].z) > 0.5) === (s & 1 ? !dz : dz)) break; }
        if (m < 0 || (s > 0 && !gerade(von.x, von.z, h, W.kn[m]))) break; k = ziel = m;
      }
      if (ziel < 0) return null; const q = W.kn[ziel]; return ziel === b ? null : new THREE.Vector3(q.x, q.h, q.z);
    };
    // 🏃 Wohin flüchten? Weit weg von den Monstern, aber nicht an ihnen vorbei
    const fluchtZiel = (p, jaeger) => {
      let best = null, bw = -1e9;
      for (let k = 0; k < 10; k++) {
        const q = wander(), s = navi(p, q) || q, d = Math.hypot(s.x - p.x, s.z - p.z) || 1; let wert = 0;
        for (const j of jaeger) { const jd = Math.hypot(j.x - p.x, j.z - p.z) || 1; wert += Math.min(30, q.distanceTo(j)) - 22 * Math.max(-0.2, ((s.x - p.x) * (j.x - p.x) + (s.z - p.z) * (j.z - p.z)) / (d * jd)); }
        if (wert > bw) { bw = wert; best = q; }
      }
      return best;
    };
    return { neu() { W = null; }, wege, wander, navi, fluchtZiel };
  };
  return { inPoly, strecke, linie, kurve, weg, aufWeg, netz, wand, raster, kasten, block, flaeche, stiege, stufeH, holzTor, wegeNetz };
}
