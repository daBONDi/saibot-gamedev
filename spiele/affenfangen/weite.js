// =====================================================================
//  🌍 WEITE WELT: macht jede Karte riesig (Sandbox + Freies Klettern)
//  In die Randmauern kommen Tore, dahinter liegt eine große Welt im Stil der Karte.
//  Alles wird mit festem Zufall gebaut → online sieht jeder dieselbe Welt.
//  Viele kleine Teile werden zu wenigen großen Netzen verschmolzen, damit es nicht ruckelt.
// =====================================================================
export const WEIT = 300;                 // halbe Breite (vorher 42–70)
const STUECK = 75, ZELLE = 16, RASTER = 16;
export const THEMEN = ['urwald', 'baustelle', 'eisberg', 'daecher', 'freizeitpark', 'spukschloss', 'backrooms', 'raumstation'];

export function weiteBauen(w) {
  const { THREE, MAT, gruppe, koll, fassbar, kiste, malTextur, zufall } = w;
  const zellen = new Map(), LEER = [];
  const stand = { an: false, innen: 0, basis: 0 };
  const M = (farbe, mehr = {}) => new THREE.MeshStandardMaterial({ color: farbe, roughness: 0.85, ...mehr });
  let mats = null;
  const fenster = (wand, an, aus) => malTextur(128, (g, n, z) => {
    g.fillStyle = wand; g.fillRect(0, 0, n, n);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = z() < 0.45 ? an : aus; g.fillRect(i * 32 + 7, j * 32 + 6, 18, 20); }
  });
  function materialien() {
    if (mats) return mats;
    const haus = (a, b, c) => { const m = new THREE.MeshStandardMaterial({ map: fenster(a, b, c), roughness: 0.8 }); m.userData.meter = 8; return m; };
    mats = {
      schnee: M(0xf4f8ff), eis: M(0x9fd4f0, { roughness: 0.25 }), tanne: M(0x2e5a3a), beton: M(0x9a9a96), gelb: M(0xf2b51d), rost: M(0xb5562a),
      c1: M(0xc0392b), c2: M(0x2a6fb8), c3: M(0x3a9a4a), c4: M(0x8a4ab8), sand: M(0xb8925a), rot: M(0xe23b3b), weiss: M(0xf5f0e6), blau: M(0x3a8ae0), pink: M(0xff6ab0),
      h1: haus('#8a4a3a', '#ffe9a0', '#3a4450'), h2: haus('#c8a070', '#ffe9a0', '#46525e'), h3: haus('#5a7a90', '#d8f0ff', '#2e3a46'), h4: haus('#6a9a80', '#fff0b0', '#33424a'), dach: M(0x5a5048),
      grab: M(0x6a6a78), tot: M(0x3a2c30), turm: M(0x55506a), spitz: M(0x3a2a5a), leucht: M(0x9dff6a, { emissive: 0x6aff3a, emissiveIntensity: 0.8 }), kuerbis: M(0xff8a2a, { emissive: 0xff6a10, emissiveIntensity: 0.5 }),
      modul: M(0xdfe4ea), dunkel: M(0x3a4048), solar: M(0x1a3a8a, { roughness: 0.3 }), asteroid: M(0x7a7068), lampe: M(0xffffff, { emissive: 0xfff6cc, emissiveIntensity: 1.4 }),
    };
    return mats;
  }

  // ---------- Bau-Kasten: sammelt alles und verschmilzt es am Ende ----------
  let eimer = null;
  function dazu(geo, mat, art, cx, cz) {
    const g = geo.index ? geo.toNonIndexed() : geo, k = `${Math.floor(cx / STUECK)},${Math.floor(cz / STUECK)}|${mat.uuid}|${art}`;
    let e = eimer.get(k); if (!e) eimer.set(k, e = { mat, art, teile: [], n: 0 });
    e.teile.push(g); e.n += g.attributes.position.count;
  }
  function stoss(c) {
    if (Math.abs(c.y0) < 0.3) c.y0 = -20;   // steht am Boden: nie nach unten rausschieben (sonst steckt man im Boden)
    const x0 = c.x0 ?? c.x - c.r, x1 = c.x1 ?? c.x + c.r, z0 = c.z0 ?? c.z - c.r, z1 = c.z1 ?? c.z + c.r;
    for (let i = Math.floor(x0 / ZELLE); i <= Math.floor(x1 / ZELLE); i++) for (let j = Math.floor(z0 / ZELLE); j <= Math.floor(z1 / ZELLE); j++) {
      const k = i * 10000 + j; let l = zellen.get(k); if (!l) zellen.set(k, l = []); l.push(c);
    }
  }
  const uvMal = (g, f) => { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) { const [a, b] = f(i, uv.getX(i), uv.getY(i)); uv.setXY(i, a, b); } return g; };
  function box(x0, y0, z0, x1, y1, z1, mat, art = 'stein', hart = true, extra = {}) {
    const b = x1 - x0, h = y1 - y0, t = z1 - z0, m = mat.userData.meter || 2, masse = [[t, h], [t, h], [b, t], [b, t], [b, h], [b, h]];
    const g = uvMal(new THREE.BoxGeometry(b, h, t), (i, u, v) => { const s = masse[i >> 2]; return [u * s[0] / m, v * s[1] / m]; });
    g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); dazu(g, mat, art, (x0 + x1) / 2, (z0 + z1) / 2);
    if (hart) stoss({ typ: 'box', x0, y0, z0, x1, y1, z1, ...extra });
  }
  function rohr(x, z, r, y0, y1, mat, art = 'holz', oben = r, ecken = 9, hart = true, extra = {}) {   // Säule, Stamm, Kegel (oben = 0)
    const h = y1 - y0, g = uvMal(new THREE.CylinderGeometry(oben, r, h, ecken), (i, u, v) => [u * Math.PI * r, v * h / 2]);
    g.translate(x, (y0 + y1) / 2, z); dazu(g, mat, art, x, z);
    if (!hart) return;
    if (oben >= r * 0.6) stoss({ typ: 'zyl', x, z, r, y0, y1, ...extra });
    else for (let k = 0; k < 4; k++) { const a = y0 + h * k / 4, rr = r + (oben - r) * (k + 0.5) / 4; if (rr > 0.15) stoss({ typ: 'zyl', x, z, r: rr, y0: a, y1: a + h / 4 }); }   // Kegel = 4 Stufen
  }
  function ball(x, y, z, r, mat, art = 'gras', platt = 0.85, hart = false) {
    const g = new THREE.IcosahedronGeometry(r, 1); g.scale(1, platt, 1); g.translate(x, y, z); dazu(g, mat, art, x, z);
    if (hart) stoss({ typ: 'zyl', x, z, r: r * 0.75, y0: y - r * platt * 0.8 < 0.5 && y < 5 ? -4 : y - r * platt * 0.8, y1: y + r * platt * 0.8 });
  }
  const wahl = (z, l) => l[Math.floor(z() * l.length)];
  const mz = (z, a, b) => a + z() * (b - a);

  // ---------- Themen: ein Feld (16 × 16 m) füllen. gross = alle paar Felder etwas Riesiges ----------
  const FELD = {
    urwald(x, z, r, gross, m) {
      if (gross) { for (let k = 0; k < 7; k++) { const b = 14 - k * 1.9; box(x - b, k * 3, z - b, x + b, k * 3 + 3, z + b, MAT.stein); } box(x - 1.6, 21, z - 1.6, x + 1.6, 24, z + 1.6, MAT.fels); return; }   // Stufen-Pyramide
      const a = r(); 
      if (a < 0.62) { const h = mz(r, 8, 20), d = h / 14; rohr(x, z, d, 0, h, MAT.rinde, 'holz', d * 0.75); ball(x, h, z, h * 0.32, r() < 0.5 ? MAT.blatt : MAT.blatt2); if (r() < 0.35) box(x - 2.2, h * 0.5, z - 2.2, x + 2.2, h * 0.5 + 0.3, z + 2.2, MAT.holz, 'holz'); }
      else if (a < 0.74) { const s = mz(r, 1, 3.5); ball(x, s * 0.4, z, s, MAT.fels, 'stein', 0.7, true); }
      else if (a < 0.84) { rohr(x, z, 0.5, 0, 1.6, MAT.pilzStiel, 'pilz'); rohr(x, z, 2.1, 1.6, 2.5, MAT.pilzHut, 'pilz', 1.4, 14, true, { huepf: true }); }
      else if (a < 0.93) for (const s of [-1, 1]) { rohr(x + s * 3, z, 0.5, 0, 6, MAT.stein, 'stein'); if (s > 0) box(x - 4, 6, z - 0.7, x + 4, 6.8, z + 0.7, MAT.stein); }
    },
    baustelle(x, z, r, gross, m) {
      if (gross) {
        if (r() < 0.5) { const n = 5 + Math.floor(r() * 6); for (let k = 0; k < n; k++) { box(x - 9, k * 4 + 3.6, z - 9, x + 9, k * 4 + 4, z + 9, m.beton); for (const a of [-8, 8]) for (const b of [-8, 8]) box(x + a - 0.4, k * 4, z + b - 0.4, x + a + 0.4, k * 4 + 3.6, z + b + 0.4, m.beton); } }   // Rohbau
        else { box(x - 1, 0, z - 1, x + 1, 42, z + 1, m.gelb, 'metall'); box(x - 12, 40, z - 0.8, x + 32, 41.4, z + 0.8, m.gelb, 'metall'); box(x + 1, 37, z - 1.2, x + 4, 40, z + 1.2, m.c2, 'metall'); box(x - 12, 37, z - 1.4, x - 8, 40, z + 1.4, m.beton); box(x + 24, 12, z - 0.1, x + 24.2, 40, z + 0.1, m.dunkel, 'metall'); box(x + 22, 9, z - 2, x + 26.5, 12, z + 2, m.rost, 'metall'); }   // Kran
        return;
      }
      const a = r();
      if (a < 0.45) { const n = 1 + Math.floor(r() * 4), q = r() < 0.5; for (let k = 0; k < n; k++) box(x - (q ? 3 : 1.3), k * 2.6, z - (q ? 1.3 : 3), x + (q ? 3 : 1.3), k * 2.6 + 2.6, z + (q ? 1.3 : 3), wahl(r, [m.c1, m.c2, m.c3, m.c4, m.rost]), 'metall'); }
      else if (a < 0.62) { const h = mz(r, 2, 6); rohr(x, z, h * 1.3, 0, h, m.sand, 'gras', 0.3, 12); }
      else if (a < 0.8) { for (let k = 0; k < 3; k++) rohr(x + k * 1.9 - 1.9, z, 0.9, 0, mz(r, 2, 7), m.beton, 'stein', 0.9, 12); }
      else if (a < 0.9) { box(x - 4, 0, z - 0.3, x + 4, 3.5, z + 0.3, m.beton); }
    },
    eisberg(x, z, r, gross, m) {
      if (gross) { const h = mz(r, 28, 60); rohr(x, z, h * 0.42, 0, h * 0.7, m.eis, 'stein', h * 0.13, 8); rohr(x, z, h * 0.13, h * 0.7, h, m.schnee, 'gras', 0.2, 8); return; }   // Eis-Berg
      const a = r();
      if (a < 0.45) { const h = mz(r, 6, 15); rohr(x, z, h * 0.05, 0, h * 0.3, MAT.rinde); for (let k = 0; k < 3; k++) rohr(x, z, h * (0.3 - k * 0.07), h * (0.2 + k * 0.24), h * (0.55 + k * 0.23), k === 2 ? m.schnee : m.tanne, 'holz', 0.05, 9, false); }
      else if (a < 0.65) { const h = mz(r, 3, 11); rohr(x, z, h * 0.22, 0, h, m.eis, 'stein', 0.1, 6); }
      else if (a < 0.8) { const s = mz(r, 2, 4.5); ball(x, 0, z, s, m.schnee, 'gras', 0.8, true); }
      else if (a < 0.9) { const s = mz(r, 1.5, 4); box(x - s, 0, z - s, x + s, s * 1.3, z + s, m.eis); }
    },
    daecher(x, z, r, gross, m) {
      if (Math.abs(x) < 7 || Math.abs(z) < 7) return;   // die zwei großen Straßen bleiben frei
      const h = gross ? mz(r, 55, 110) : mz(r, 9, 34), b = gross ? 7 : 5.6, f = wahl(r, [m.h1, m.h2, m.h3, m.h4]);
      box(x - b, 0, z - b, x + b, h, z + b, f); box(x - b - 0.2, h, z - b - 0.2, x + b + 0.2, h + 0.4, z + b + 0.2, m.dach);
      if (gross) { box(x - 4, h + 0.4, z - 4, x + 4, h + 12, z + 4, f); rohr(x, z, 0.25, h + 12, h + 24, m.dunkel, 'metall'); }
      else if (r() < 0.4) { rohr(x + 2, z - 2, 1.2, h + 0.4, h + 3, m.rost, 'holz'); rohr(x + 2, z - 2, 1.4, h + 3, h + 4.2, m.dach, 'holz', 0.1, 9, false); }
      else if (r() < 0.5) box(x - 3, h + 0.4, z + 1, x - 1, h + 1.6, z + 3, m.modul, 'metall');
    },
    freizeitpark(x, z, r, gross, m) {
      if (gross) {
        if (r() < 0.5) { for (let k = 0; k < 8; k++) { const w0 = k / 8 * Math.PI * 2; rohr(x + Math.cos(w0) * 10, z + Math.sin(w0) * 10, 0.3, 0, 8, m.weiss, 'metall', 0.3, 6); } rohr(x, z, 12.5, 8, 9, m.rot, 'holz', 12.5, 16); for (let k = 0; k < 6; k++) rohr(x, z, 12 - k * 2, 9 + k * 1.8, 10.8 + k * 1.8, k % 2 ? m.rot : m.weiss, 'gras', 11 - k * 2, 16); }   // Zirkus-Zelt
        else { const R = 17; for (const s of [-1, 1]) box(x + s * 1.4 - 0.3, 0, z - 0.5, x + s * 1.4 + 0.3, 21, z + 0.5, m.weiss, 'metall'); const g = new THREE.TorusGeometry(R, 0.45, 6, 40); g.rotateY(Math.PI / 2); g.translate(x, 21, z); dazu(g, m.pink, 'metall', x, z); for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2, y = 21 + Math.sin(a) * R, zz = z + Math.cos(a) * R; box(x - 1.2, y - 1.6, zz - 1.1, x + 1.2, y + 0.6, zz + 1.1, wahl(r, [m.c1, m.c2, m.gelb, m.c3, m.c4]), 'metall'); } }   // Riesenrad (steht still)
        return;
      }
      const a = r(), bunt = wahl(r, [m.rot, m.blau, m.gelb, m.pink, m.c3]);
      if (a < 0.4) { const h = mz(r, 5, 10); rohr(x, z, 0.35, 0, h, MAT.rinde); ball(x, h, z, h * 0.3, r() < 0.5 ? MAT.blatt : MAT.blatt2); }
      else if (a < 0.6) { box(x - 2.5, 0, z - 2, x + 2.5, 2.6, z + 2, m.weiss, 'holz'); box(x - 3, 2.6, z - 2.5, x + 3, 3.1, z + 2.5, bunt, 'holz'); }
      else if (a < 0.72) box(x - 3, 0, z - 3, x + 3, 1, z + 3, bunt, 'pilz', true, { huepf: true });   // Hüpfburg
      else if (a < 0.82) { const h = mz(r, 12, 26); for (let k = 0; k < 6; k++) box(x - 1.5, h * k / 6, z - 1.5, x + 1.5, h * (k + 1) / 6, z + 1.5, k % 2 ? m.weiss : bunt, 'metall'); box(x - 3, h, z - 3, x + 3, h + 0.5, z + 3, bunt, 'metall'); }
      else if (a < 0.9) box(x - 6, 0, z - 0.8, x + 6, 2.2, z + 0.8, MAT.blatt, 'gras');
    },
    spukschloss(x, z, r, gross, m) {
      if (gross) {   // kleine Burg: 4 Türme + Mauern mit Tor
        for (const a of [-9, 9]) for (const b of [-9, 9]) { rohr(x + a, z + b, 2.6, 0, 16, m.turm, 'stein', 2.6, 10); rohr(x + a, z + b, 3.3, 16, 23, m.spitz, 'holz', 0.1, 10); }
        box(x - 9, 0, z - 10, x + 9, 9, z - 8.6, m.turm); for (const s of [-1, 1]) { box(x + s * 9.3 - 0.7, 0, z - 9, x + s * 9.3 + 0.7, 9, z + 9, m.turm); box(Math.min(x + s * 2, x + s * 9), 0, z + 8.6, Math.max(x + s * 2, x + s * 9), 9, z + 10, m.turm); } box(x - 2, 5, z + 8.6, x + 2, 9, z + 10, m.turm); return;
      }
      const a = r();
      if (a < 0.42) { const h = mz(r, 6, 13); rohr(x, z, h * 0.06, 0, h, m.tot, 'holz', h * 0.025, 7); for (let k = 0; k < 3; k++) { const y = h * (0.5 + k * 0.15), s = k % 2 ? 1 : -1; box(Math.min(x, x + s * h * 0.28), y, z - 0.14, Math.max(x, x + s * h * 0.28), y + 0.28, z + 0.14, m.tot, 'holz'); } }
      else if (a < 0.72) for (let k = 0; k < 4; k++) { const gx = x - 4.5 + k * 3; box(gx - 0.5, 0, z - 0.15, gx + 0.5, mz(r, 0.9, 1.6), z + 0.15, m.grab); }
      else if (a < 0.84) ball(x, 0.7, z, mz(r, 0.8, 2), m.kuerbis, 'holz', 0.8, true);
      else if (a < 0.92) { rohr(x, z, 0.12, 0, 3.4, m.dunkel, 'metall'); ball(x, 3.6, z, 0.4, m.leucht, 'metall', 1); }
    },
    backrooms(x, z, r, gross, m, t) {   // Labyrinth geht weiter: Räume 16 × 16 m mit Türen
      const H = t.H, zu = (quer) => { const a = r(); if (a < 0.25) return; const luecke = a < 0.8 ? mz(r, -5, 5) : 99;
        const wand = (p, q) => { if (q - p < 0.2) return; quer ? box(x + p, 0, z - 8.15, x + q, H, z - 7.85, t.wand) : box(x - 8.15, 0, z + p, x - 7.85, H, z + q, t.wand); };
        if (luecke === 99) wand(-8, 8); else { wand(-8, luecke - 1.4); wand(luecke + 1.4, 8); } };
      zu(true); zu(false);
      if (r() < 0.35) for (const a of [-3, 3]) box(x + a - 0.5, 0, z - 0.5, x + a + 0.5, H, z + 0.5, t.wand);
      for (const a of [-4, 4]) for (const b of [-4, 4]) if (r() < 0.8) box(x + a - 0.8, H - 0.06, z + b - 0.4, x + a + 0.8, H - 0.01, z + b + 0.4, m.lampe, 'stein', false);
    },
    raumstation(x, z, r, gross, m, t) {   // schwebende Inseln, nah genug zum Springen (wenig Schwerkraft)
      const y = t.Y - 5 + Math.sin(x * 0.045) * 3 + Math.cos(z * 0.05) * 3 + mz(r, -1, 1);
      if (gross) { rohr(x, z, 7, y - 1, y + 14, m.modul, 'metall', 7, 16); rohr(x, z, 0.4, y + 14, y + 30, m.dunkel, 'metall'); for (const s of [-1, 1]) box(x + s * 14 - 7, y + 6, z - 4, x + s * 14 + 7, y + 6.3, z + 4, m.solar, 'metall'); return; }
      if (r() < 0.22) { const s = mz(r, 2.5, 5.5); ball(x, y - 1, z, s, m.asteroid, 'stein', 0.8, true); return; }
      const s = mz(r, 3.2, 5.6); box(x - s, y - 0.5, z - s, x + s, y, z + s, r() < 0.7 ? m.modul : m.dunkel, 'metall');
      if (r() < 0.25) box(x - 1.2, y, z - 1.2, x + 1.2, y + mz(r, 1.5, 6), z + 1.2, wahl(r, [m.gelb, m.c2, m.modul]), 'metall'); else if (r() < 0.2) { rohr(x, z, 0.2, y, y + 7, m.dunkel, 'metall'); box(x - 3, y + 7, z - 1.5, x + 3, y + 7.2, z + 1.5, m.solar, 'metall'); }
    },
  };

  // ---------- Tore in die Randmauer ----------
  const TORE = { freizeitpark: [0.62, 0.05] };   // wo die Tore sind (Nord/Süd, Ost/West), damit keine Bude davor steht
  function toreBrechen(R, id) {
    const rand = koll.filter(c => c.typ === 'box' && c.y0 < 1 && c.y1 > 2.5 && (c.x1 <= -R + 0.01 || c.x0 >= R - 0.01 || c.z1 <= -R + 0.01 || c.z0 >= R - 0.01));
    let wand = null;
    for (const c of rand) {
      const quer = c.x1 - c.x0 > c.z1 - c.z0, a0 = quer ? c.x0 : c.z0, a1 = quer ? c.x1 : c.z1, lang = a1 - a0;
      const mesh = fassbar.find(m => m.geometry && m.geometry.type === 'BoxGeometry' && Math.abs(m.position.x - (c.x0 + c.x1) / 2) < 0.02 && Math.abs(m.position.z - (c.z0 + c.z1) / 2) < 0.02 && Math.abs(m.position.y - (c.y0 + c.y1) / 2) < 0.02);
      if (!mesh) continue;
      wand ||= mesh.material;
      koll.splice(koll.indexOf(c), 1); fassbar.splice(fassbar.indexOf(mesh), 1); gruppe.remove(mesh); mesh.geometry.dispose();
      if (lang < 30) continue;                                       // einzelne Randhäuser (Stadt): ganz weg, da kommt eine Ringstraße hin
      const tor = R * (TORE[id] || [0.62, 0.62])[quer ? 0 : 1], b = tor < 10 ? 2.6 : 5;                                  // zwei Tore pro Seite, 10 m breit
      for (const [p, q] of [[a0, -tor - b], [-tor + b, tor - b], [tor + b, a1]]) quer ? kiste(p, c.y0, c.z0, q, c.y1, c.z1, mesh.material, mesh.userData.art) : kiste(c.x0, c.y0, p, c.x1, c.y1, q, mesh.material, mesh.userData.art);
    }
    return wand;
  }
  // Der Boden wird einfach riesig (gleiches Muster)
  function bodenStrecken() {
    const m = fassbar.find(o => o.geometry && o.geometry.type === 'PlaneGeometry' && o.geometry.parameters.width >= 80 && Math.abs(o.position.y) < 0.02); if (!m) return;
    const alt = m.geometry, b = alt.parameters.width, neu = WEIT * 2 + 200, f = neu / b, g = new THREE.PlaneGeometry(neu, neu);
    let max = 0; for (const v of alt.attributes.uv.array) max = Math.max(max, v);
    m.geometry = uvMal(g, (i, u, v) => [(u - 0.5) * f * max + max / 2, (v - 0.5) * f * max + max / 2]); alt.dispose();
  }

  function bauen(id, R, hoehe) {
    const m = materialien(), r = zufall(7100 + id.length * 31 + id.charCodeAt(1)), t = { H: 3.2, Y: hoehe, wand: null }; eimer = new Map();
    const decke = id === 'backrooms' && fassbar.find(o => o.geometry && o.geometry.type === 'BoxGeometry' && o.geometry.parameters.width > 70 && o.geometry.parameters.height < 1);
    if (id !== 'raumstation') { bodenStrecken(); t.wand = toreBrechen(R, id) || MAT.stein;
      if (id === 'daecher') for (const o of [...gruppe.children]) if (o.isMesh && !o.isInstancedMesh && !fassbar.includes(o) && Math.max(Math.abs(o.position.x), Math.abs(o.position.z)) > R + 4) { gruppe.remove(o); o.geometry.dispose(); }   // gemalte Hochhaus-Kulisse: hier stehen jetzt echte
      if (Array.isArray(t.wand)) t.wand = m.h1; }
    const f = FELD[id], n = Math.ceil(WEIT / RASTER), aussen = R + (id === 'backrooms' ? 7 : id === 'raumstation' ? 2 : 11);
    for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) {
      const wackel = id === 'daecher' || id === 'backrooms' ? 0 : 3.5, x = i * RASTER + (r() - 0.5) * 2 * wackel, z = j * RASTER + (r() - 0.5) * 2 * wackel;
      const d = Math.max(Math.abs(x), Math.abs(z)); if (d < aussen || d > WEIT - 9) continue;
      const platz = i % 5 === 0 && j % 5 === 0, neben = Math.abs(i - Math.round(i / 5) * 5) <= 1 && Math.abs(j - Math.round(j / 5) * 5) <= 1;   // rund um Riesiges Platz lassen
      const gx = Math.round(i / 5) * 5 * RASTER, gz = Math.round(j / 5) * 5 * RASTER, gd = Math.max(Math.abs(gx), Math.abs(gz)), gibts = gd > R + 26 && gd < WEIT - 25 && id !== 'backrooms';
      if (gibts && platz) f(gx, gz, r, true, m, t); else if (gibts && neben && id !== 'daecher' && id !== 'raumstation') continue; else f(x, z, r, false, m, t);
    }
    if (id !== 'raumstation') {   // ganz außen wieder eine Mauer
      const H = id === 'backrooms' ? t.H : 14, a = WEIT, mat = t.wand;
      for (let k = -a; k < a; k += STUECK) for (const s of [-1, 1]) { const p = s < 0 ? -a - 3 : a, q = p + 3; box(k, 0, p, k + STUECK, H, q, mat); box(p, 0, k, q, H, k + STUECK, mat); }
      if (decke) for (let x = -a; x < a; x += STUECK) for (let z = -a; z < a; z += STUECK) {   // Decke um die alte herum
        const x1 = x + STUECK, z1 = z + STUECK, teile = [[x, z, x1, Math.min(z1, -R)], [x, Math.max(z, R), x1, z1], [x, Math.max(z, -R), Math.min(x1, -R), Math.min(z1, R)], [Math.max(x, R), Math.max(z, -R), x1, Math.min(z1, R)]];
        for (const [p, q, u, v] of teile) if (u - p > 0.01 && v - q > 0.01) box(p, t.H, q, u, t.H + 0.3, v, decke.material);
      }
    }
    // verschmelzen
    for (const e of eimer.values()) {
      const P = new Float32Array(e.n * 3), N = new Float32Array(e.n * 3), U = new Float32Array(e.n * 2); let o = 0;
      for (const g of e.teile) { P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); U.set(g.attributes.uv.array, o * 2); o += g.attributes.position.count; g.dispose(); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.computeBoundingSphere();
      const netz = new THREE.Mesh(g, e.mat); netz.castShadow = netz.receiveShadow = id !== 'backrooms'; netz.userData.art = e.art; netz.matrixAutoUpdate = false; gruppe.add(netz); fassbar.push(netz);
    }
    eimer = null; stand.an = true; stand.innen = R; stand.basis = koll.length;
  }
  function weg() { zellen.clear(); stand.an = false; }
  // Welche Wände sind in der Nähe? (innen die alte Karte, außen nur das Feld, in dem man steht)
  const listen = [];
  function nahe(p, rad) {
    listen.length = 0; const nah = Math.max(Math.abs(p.x), Math.abs(p.z)) < stand.innen + 14 + rad;
    listen.push(nah ? koll : koll.length > stand.basis ? koll.slice(stand.basis) : LEER);
    for (let i = Math.floor((p.x - rad) / ZELLE); i <= Math.floor((p.x + rad) / ZELLE); i++) for (let j = Math.floor((p.z - rad) / ZELLE); j <= Math.floor((p.z + rad) / ZELLE); j++) { const l = zellen.get(i * 10000 + j); if (l) listen.push(l); }
    return listen;
  }
  return { bauen, weg, nahe, stand };
}
