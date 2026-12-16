"""Macht eine kachelbare FISCHschuppen-Textur (rund, ohne Grat, hell zum Einfärben) – abgeleitet von schuppen-textur.py.
Macht eine kachelbare Schuppen-Textur (Farbe, Normal-Map, Rauheit) als PPM-Bilder.
Aufruf: python3 schuppen-textur.py ausgabe_praefix [groesse]   → danach mit ImageMagick in JPG umwandeln."""
import math, random, sys
P = sys.argv[1]; N = int(sys.argv[2]) if len(sys.argv) > 2 else 512
SP, ZE = 12, 16                      # Schuppen pro Reihe, Reihen
W, H = N / SP, N / ZE
R = W * 0.66
random.seed(7)
var = {(i, j): (random.uniform(0.9, 1.05), random.uniform(-0.12, 0.12)) for i in range(SP) for j in range(ZE)}
hoehe = [[0.0] * N for _ in range(N)]
farbe = [[0.0] * N for _ in range(N)]
for y in range(N):
    for x in range(N):
        best = None
        for j in range(ZE + 2):
            cyr = (j - 1) * H
            if abs(y - cyr) > R + H and abs(y - cyr - N) > R + H and abs(y - cyr + N) > R + H: continue
            off = (W / 2) if (j % 2) else 0
            for i in range(-1, SP + 1):
                cx = i * W + off
                for dy0 in (0, N, -N):
                    for dx0 in (0, N, -N):
                        dx = x - cx - dx0; dy = y - cyr - dy0
                        d = math.hypot(dx / 1.0, dy / 1.1)
                        if d < R and (best is None or cyr + dy0 < best[0]):   # obere Reihe liegt drüber → runde Unterkante sichtbar
                            best = (cyr + dy0, dx, dy, d, (i % SP, j % ZE))
        if best is None:
            hoehe[y][x] = 0; farbe[y][x] = 0.7; continue
        _, dx, dy, d, k = best
        t = d / R
        h = (1 - t * t) * 0.6    # Wölbung + Mittelgrat   # Wölbung + Mittelgrat
        h *= min(1, (R - d) / (R * 0.12))                                                  # weiche Kante
        hoehe[y][x] = h
        hell, _ = var[k]
        farbe[y][x] = hell * (0.72 + 0.28 * h) * (0.82 + 0.18 * min(1, max(0, dy / R)))
def schreib(name, pix):
    with open(name, 'wb') as f:
        f.write(b'P6 %d %d 255\n' % (N, N))
        f.write(bytes(v for row in pix for px in row for v in px))
cl = lambda v: max(0, min(255, int(v)))
# Farbe: dunkles Anthrazit mit leichtem Blaustich (Tönung macht später das Werkzeug)
schreib(P + '_diff.ppm', [[(cl(250 * c), cl(252 * c), cl(245 * c)) for c in row] for row in farbe])
st = 1.6
nor = []
for y in range(N):
    zeile = []
    for x in range(N):
        gx = (hoehe[y][(x + 1) % N] - hoehe[y][(x - 1) % N]) * st
        gy = (hoehe[(y + 1) % N][x] - hoehe[(y - 1) % N][x]) * st
        l = math.sqrt(gx * gx + gy * gy + 1)
        zeile.append((cl((-gx / l * 0.5 + 0.5) * 255), cl((gy / l * 0.5 + 0.5) * 255), cl((1 / l * 0.5 + 0.5) * 255)))
    nor.append(zeile)
schreib(P + '_nor.ppm', nor)
schreib(P + '_rough.ppm', [[(cl(255 * (0.75 - 0.35 * h)),) * 3 for h in row] for row in hoehe])
