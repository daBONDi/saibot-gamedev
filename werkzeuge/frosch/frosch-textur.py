"""Macht kachelbare Froschhaut-Texturen (Farbe, Normal-Map, Rauheit) als JPG.
Aufruf: python3 frosch-textur.py ziel_ordner [groesse]
Erzeugt: froschhaut_* (grün mit braunen Flecken und Warzen) und froschbauch_* (cremeweiß, fein gekörnt)."""
import math, random, sys, os, subprocess
ZIEL = sys.argv[1]; N = int(sys.argv[2]) if len(sys.argv) > 2 else 512
os.makedirs(ZIEL, exist_ok=True)

def rauschen(zellen, seed):
    """kachelbares Wert-Rauschen 0..1 mit weicher Interpolation"""
    rnd = random.Random(seed)
    g = [[rnd.random() for _ in range(zellen)] for _ in range(zellen)]
    s = lambda t: t * t * (3 - 2 * t)
    bild = [[0.0] * N for _ in range(N)]
    for y in range(N):
        fy = y * zellen / N; iy = int(fy); ty = s(fy - iy)
        y0, y1 = iy % zellen, (iy + 1) % zellen
        for x in range(N):
            fx = x * zellen / N; ix = int(fx); tx = s(fx - ix)
            x0, x1 = ix % zellen, (ix + 1) % zellen
            a = g[y0][x0] + (g[y0][x1] - g[y0][x0]) * tx
            b = g[y1][x0] + (g[y1][x1] - g[y1][x0]) * tx
            bild[y][x] = a + (b - a) * ty
    return bild

def fbm(oktaven, seed, basis=4):
    teile = [(rauschen(basis * 2 ** o, seed + o), 0.5 ** o) for o in range(oktaven)]
    summe = sum(w for _, w in teile)
    return [[sum(t[y][x] * w for t, w in teile) / summe for x in range(N)] for y in range(N)]

def warzen(anzahl, rmin, rmax, seed):
    """kleine runde Hügel (kachelbar)"""
    rnd = random.Random(seed)
    h = [[0.0] * N for _ in range(N)]
    for _ in range(anzahl):
        cx, cy, r = rnd.random() * N, rnd.random() * N, rnd.uniform(rmin, rmax) * N
        for y in range(int(cy - r) - 1, int(cy + r) + 2):
            for x in range(int(cx - r) - 1, int(cx + r) + 2):
                d = math.hypot(x - cx, y - cy) / r
                if d < 1:
                    v = (1 - d * d) ** 1.5
                    yy, xx = y % N, x % N
                    h[yy][xx] = max(h[yy][xx], v)
    return h

cl = lambda v: max(0, min(255, int(v)))
def schreib(name, pix):
    ppm = os.path.join(ZIEL, name + '.ppm')
    with open(ppm, 'wb') as f:
        f.write(b'P6 %d %d 255\n' % (N, N))
        f.write(bytes(v for row in pix for px in row for v in px))
    subprocess.run(['convert', ppm, '-resize', '1024x1024', '-quality', '90', os.path.join(ZIEL, name + '_1k.jpg')], check=True)
    os.remove(ppm)

def normal(hoehe, st):
    nor = []
    for y in range(N):
        z = []
        for x in range(N):
            gx = (hoehe[y][(x + 1) % N] - hoehe[y][(x - 1) % N]) * st
            gy = (hoehe[(y + 1) % N][x] - hoehe[(y - 1) % N][x]) * st
            l = math.sqrt(gx * gx + gy * gy + 1)
            z.append((cl((-gx / l * 0.5 + 0.5) * 255), cl((gy / l * 0.5 + 0.5) * 255), cl((1 / l * 0.5 + 0.5) * 255)))
        nor.append(z)
    return nor

def mische(a, b, t): return tuple(a[k] + (b[k] - a[k]) * t for k in range(3))

# ---------- Rückenhaut: gelbgrün, dunkle braune Flecken mit Rand, Warzen ----------
grund = fbm(4, 11)          # Farbschwankung grün
flecken = fbm(3, 23, 8)        # wo Flecken sind
fleckrand = fbm(5, 37)      # ausgefranste Ränder
punkte = warzen(60, 0.004, 0.01, 51)   # kleine dunkle Sprenkel
wz = warzen(260, 0.008, 0.022, 5)
fein = fbm(5, 61)
GELBGRUEN, GRUEN, OLIV = (172, 190, 70), (110, 150, 45), (95, 110, 40)
BRAUN, DUNKEL = (95, 62, 30), (45, 32, 18)
diff, hoehe, rau = [], [], []
for y in range(N):
    zf, zh, zr = [], [], []
    for x in range(N):
        g = grund[y][x]
        c = mische(GRUEN, GELBGRUEN, min(1, max(0, (g - 0.35) * 2.2)))
        c = mische(c, OLIV, max(0, 0.45 - g) * 1.2)
        f = flecken[y][x] + (fleckrand[y][x] - 0.5) * 0.45
        if f > 0.6:                                  # Fleck: brauner Rand, dunkler Kern
            t = min(1, (f - 0.6) / 0.03)
            c = mische(c, BRAUN, t)
            if f > 0.645: c = mische(c, DUNKEL, min(1, (f - 0.645) / 0.06) * 0.75)
        c = mische(c, DUNKEL, min(1, punkte[y][x] * 2.5) * 0.7)   # kleine Sprenkel
        w = wz[y][x]
        c = mische(c, (210, 215, 120), w * 0.25)              # Warzen etwas heller
        c = tuple(v * (0.88 + 0.24 * fein[y][x]) for v in c)
        zf.append(tuple(cl(v) for v in c))
        zh.append(w * 0.9 + fein[y][x] * 0.15)
        zr.append((cl(255 * (0.42 - 0.2 * w)),) * 3)        # feucht-glänzend
    diff.append(zf); hoehe.append(zh); rau.append(zr)
schreib('froschhaut_diff', diff)
schreib('froschhaut_nor_gl', normal(hoehe, 9.0))
schreib('froschhaut_rough', rau)

# ---------- Bauch: cremeweiß, leicht gekörnt ----------
korn = warzen(900, 0.004, 0.009, 77)
diff, hoehe, rau = [], [], []
for y in range(N):
    zf, zh, zr = [], [], []
    for x in range(N):
        v = 0.9 + 0.12 * fein[y][x] - 0.08 * korn[y][x]
        c = mische((238, 236, 215), (225, 228, 190), grund[y][x])
        zf.append(tuple(cl(k * v) for k in c))
        zh.append(korn[y][x] * 0.5 + fein[y][x] * 0.2)
        zr.append((cl(255 * 0.45),) * 3)
    diff.append(zf); hoehe.append(zh); rau.append(zr)
schreib('froschbauch_diff', diff)
schreib('froschbauch_nor_gl', normal(hoehe, 6.0))
schreib('froschbauch_rough', rau)
print('fertig')
