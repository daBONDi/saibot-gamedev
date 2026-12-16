"""🐟 Kabeljau für Klecks-Krieg (Kabeljau Run) als Sculta-Code – Kinderwunsch 2026-12-16:
"bau mithilfe der 3D-Vorschau die Kabeljaus schöner und mit besseren Animationen".

Aufruf:  python3 kabeljau.py [--dick 1.3] [--auge 1.25] > arbeit/x.sculta
         python3 kabeljau.py --gelenke [--dick ..]    → JSON mit den Drehpunkten (Spiel-Einheiten)
Alles wird in SPIEL-EINHEITEN gedacht (wie in baueFisch im Spiel): x = vorne, y = oben, z = Seite.
1 Spiel-Einheit = 3 cm (C = 0.03) → der Kabeljau ist ca. 1 m lang (siehe tools/3d-vorschau/MASSSTAB.md).
Sculta: Z oben, vorne = −Y  →  Sculta (sx, sy, sz) = (z, −x, y) · C.

Bewegliche Teile haben einen Namens-Anfang (Präfix), das Spiel hängt sie an Gelenke:
  vorne_*  Kopf + Vorderkörper (fest)       hinten_*  Hinterkörper (biegt sich beim Schwimmen/Laufen)
  schwanz_* Schwanzflosse (hängt an hinten)  flosseL_/flosseR_*  Brustflossen
  maul_*   Unterkiefer (klappt auf)          lidL_/lidR_*  Augenlider (blinzeln)
  beinL_/beinR_*  Beinchen mit Gummistiefeln
Materialien, die das Spiel umfärbt: haut, bauch, flecken, tinte, tinte_dunkel."""
import math, random, sys, json

C = 0.03
args = sys.argv[1:]
def arg(n, d):
    return float(args[args.index(n) + 1]) if n in args else d
DICK = arg('--dick', 1.0)      # 1.3 = Dicker Kabeljau
AUGE = arg('--auge', 1.0)      # 1.25 = Knirps (große Kulleraugen)

out = []
nr = [0]
def emit(s): out.append(s)
def name(p):
    nr[0] += 1; return '%s_%d' % (p, nr[0])
def f(v): return '%.5f' % (v * C)
def g(v): return '%.4f' % v
def S(p): return '(%s,%s,%s)' % (f(p[2]), f(-p[0]), f(p[1]))      # Spiel → Sculta
def add(a, b): return (a[0]+b[0], a[1]+b[1], a[2]+b[2])
def sub(a, b): return (a[0]-b[0], a[1]-b[1], a[2]-b[2])
def mul(a, s): return (a[0]*s, a[1]*s, a[2]*s)
def norm(a):
    l = math.sqrt(a[0]**2+a[1]**2+a[2]**2) or 1; return mul(a, 1/l)
def cross(a, b): return (a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0])

def M(n, col, rough=0.55, extra=''):
    return 'mat("%s", color=(%.3f,%.3f,%.3f), roughness=%.2f%s) | smooth(70)' % (n, col[0], col[1], col[2], rough, extra)
HAUT = M('haut', (0.42, 0.55, 0.40), 0.45)
BAUCH = M('bauch', (0.91, 0.92, 0.84), 0.6)
FLECK = M('flecken', (0.25, 0.34, 0.24), 0.5)
LINIE = M('seitenlinie', (0.72, 0.78, 0.66), 0.55)
TINTE = M('tinte', (0.10, 0.48, 0.20), 0.3)
TINTE_D = M('tinte_dunkel', (0.05, 0.30, 0.12), 0.35)
WEISS = M('augweiss', (1, 1, 1), 0.25)
IRIS = M('iris', (0.96, 0.74, 0.18), 0.3)
PUP = M('pupille', (0.02, 0.02, 0.03), 0.2)
GLANZ = 'mat("glanz", color=(1,1,1), emissive=(0.9,0.9,0.9)) | smooth(70)'
RACHEN = M('rachen', (0.50, 0.07, 0.13), 0.7)
ZUNGE = M('zunge', (0.95, 0.45, 0.52), 0.6)
BART = M('bart', (0.82, 0.70, 0.42), 0.6)
STIEFEL = M('stiefel', (1.0, 0.78, 0.10), 0.35)
SOHLE = M('sohle', (0.13, 0.13, 0.14), 0.8)

# ---------- Grundformen (alles in Spiel-Einheiten) ----------
def kugel(pre, c, r, mat, s=(1, 1, 1)):
    """Ellipsoid, achsen-gerade. s = Streckung in Spiel-Achsen (x, y, z)."""
    nm = name(pre)
    emit('%s = sphere(%s) | scale(%s,%s,%s) | move%s | %s' % (nm, f(r), g(s[2]), g(s[0]), g(s[1]), S(c), mat)); return nm
def scheibe(pre, c, r, mat, n, flach=0.3, segs=12):
    """Flache Linse mit Radius r, deren Achse in Richtung n (Spiel-Koordinaten) zeigt."""
    nm = name(pre)
    sn = norm((n[2], -n[0], n[1]))                       # Normale in Sculta-Achsen
    a = math.degrees(math.acos(max(-1, min(1, sn[2]))))
    b = math.degrees(math.atan2(sn[0], -sn[1])) if abs(sn[2]) < 0.9999 else 0
    t = r * flach   # flache Linse mit wenigen Dreiecken (statt einer ganzen Kugel)
    prof = [(0, t), (r*0.55, t*0.85), (r*0.88, t*0.45), (r, 0), (r*0.8, -t*0.45), (0, -t*0.6)]
    emit('%s = revolve([%s], segs=%d) | rot(%s,0,0) | rot(0,0,%s) | move%s | %s' % (nm, ','.join('(%s,%s)' % (f(x), f(y)) for x, y in prof), segs, g(a), g(b), S(c), mat)); return nm
def kreis(r, n=14):
    return '[' + ','.join('(%s,%s)' % (f(r*math.cos(2*math.pi*i/n)), f(r*math.sin(2*math.pi*i/n))) for i in range(n)) + ']'
def rohr(pre, pts, r0, r1, mat, n=12):
    nm = name(pre)
    emit('%s = sweep(%s, [%s], scale_end=%s) | %s' % (nm, kreis(r0, n), ','.join(S(p) for p in pts), g(r1/r0), mat)); return nm
def flosse(pre, pts, mat, dicke=0.6):
    """Flossenplatte in der senkrechten Ebene (x, y) bei z = 0, pts in Spiel-Koordinaten."""
    nm = name(pre)
    if sum(pts[i][0]*pts[(i+1) % len(pts)][1] - pts[(i+1) % len(pts)][0]*pts[i][1] for i in range(len(pts))) < 0: pts = pts[::-1]
    emit('%s = extrude2d([%s], %s, %s) | rot(90,0,0) | rot(0,0,-90) | %s' % (
        nm, ','.join('(%s,%s)' % (f(x), f(y)) for x, y in pts), f(-dicke/2), f(dicke/2), mat)); return nm

# ---------- Körperprofil ----------
# (x, halbe Breite, Höhe nach oben, Höhe nach unten, Mitte y)  – vorne ist der Kopf hoch, unten sitzt der Unterkiefer
PROFIL = [(17.2, 0.6, 0.8, 0.5, 11.2), (16.5, 2.6, 2.6, 1.4, 11.3), (15.0, 4.2, 4.6, 2.0, 11.6), (13.0, 5.6, 6.2, 2.8, 12.0),
          (11.0, 6.4, 7.2, 4.0, 12.2), (9.0, 7.0, 8.0, 6.2, 12.3), (7.0, 7.3, 8.4, 7.8, 12.4), (4.0, 7.4, 8.6, 8.6, 12.5),
          (0.0, 6.9, 8.0, 8.4, 12.6), (-4.0, 5.7, 6.6, 7.0, 12.8), (-8.0, 4.1, 4.9, 5.0, 13.0), (-12.0, 2.5, 3.0, 3.0, 13.0),
          (-15.5, 1.3, 1.8, 1.8, 13.0)]
def schnitt(x):
    P = PROFIL
    if x >= P[0][0]: w, ht, hb, cy = P[0][1:]
    elif x <= P[-1][0]: w, ht, hb, cy = P[-1][1:]
    else:
        for i in range(len(P)-1):
            if P[i][0] >= x >= P[i+1][0]:
                t = (P[i][0]-x)/(P[i][0]-P[i+1][0])
                w, ht, hb, cy = [P[i][k] + (P[i+1][k]-P[i][k])*t for k in range(1, 5)]
                break
    d = 1 + (DICK-1) * max(0, min(1, (x + 14) / 10))     # der Schwanz bleibt schlank
    return w*d, ht*d, hb*d, cy
def oben(x): w, ht, hb, cy = schnitt(x); return cy + ht
def unten(x): w, ht, hb, cy = schnitt(x); return cy - hb
def huelle(x, ty, seite=1):
    """Punkt + Normale auf der Haut: ty = −1 (ganz unten) … 0 (Seite) … 1 (ganz oben)."""
    w, ht, hb, cy = schnitt(x)
    h = ht if ty >= 0 else hb
    z = w * math.sqrt(max(0, 1 - ty*ty)) * seite
    y = cy + h * ty
    n = norm((0, (y-cy)/(h*h), z/(w*w)))
    return (x, y, z), n

def querschnitt(w, ht, hb, cy, n=30, s=1.0):
    pts = []
    for i in range(n):
        t = 2*math.pi*i/n
        sy = math.sin(t)
        pts.append((math.cos(t)*w*s, cy + sy*(ht if sy > 0 else hb)*s))
    return pts
def koerper(pre, x0, x1, mat, s=1.0, dy=0.0, schritt=0.8):
    nm = name(pre)
    xs = []; x = x0
    while x < x1: xs.append(x); x += schritt
    xs.append(x1)
    teile = []
    for x in xs:
        w, ht, hb, cy = schnitt(x)
        teile.append('(%s,[%s])' % (f(x), ','.join('(%s,%s)' % (f(px), f(py+dy)) for px, py in querschnitt(w, ht, hb, cy, s=s))))
    emit('%s = loft([%s]) | rot(90,0,0) | %s' % (nm, ','.join(teile), mat)); return nm

GELENK = {
    'hinten': (-1.0, 12.6, 0), 'schwanz': (-14.6, 13.0, 0), 'maul': (8.6, 8.9, 0),
}

# ===================== KÖRPER =====================
koerper('vorne', -3.0, 17.2, HAUT)
koerper('hinten', -15.6, 1.0, HAUT, s=0.985)
# heller Bauch: etwas tiefer gesetzt → schaut unten heraus
def bauch(pre, x0, x1, s):
    nm = name(pre)
    xs = []; x = x0
    while x < x1: xs.append(x); x += 0.8
    xs.append(x1)
    teile = []
    for x in xs:
        w, ht, hb, cy = schnitt(x)
        pts = querschnitt(w*0.95, ht*0.5, hb*0.9, cy - hb*0.18, s=s)
        teile.append('(%s,[%s])' % (f(x), ','.join('(%s,%s)' % (f(px), f(py)) for px, py in pts)))
    emit('%s = loft([%s]) | rot(90,0,0) | %s' % (nm, ','.join(teile), BAUCH))
bauch('vorne', -3.0, 11.5, 1.0)
bauch('hinten', -14.0, 1.0, 0.985)

# Seitenlinie (die helle, geschwungene Linie, die echte Kabeljaus haben)
for seite in (-1, 1):
    for pre, a, b in (('vorne', -2.5, 12.0), ('hinten', -14.0, -1.5)):
        pts = []
        n = 10
        for i in range(n+1):
            x = a + (b-a)*i/n
            ty = 0.12 + 0.33 * max(0, min(1, (x + 6) / 12)) - 0.12 * max(0, min(1, (x - 8) / 4))
            p, nn = huelle(x, ty, seite)
            pts.append(add(p, mul(nn, 0.02)))
        rohr(pre, pts, 0.24, 0.24, LINIE, n=6)

# Flecken (dunkle Tupfen oben und an den Seiten)
random.seed(11)
for i in range(46):
    x = random.uniform(-13, 12)
    ty = random.uniform(0.15, 0.97)
    seite = random.choice((-1, 1))
    p, nn = huelle(x, ty, seite)
    r = random.uniform(0.7, 1.5) * (1 - max(0, -x-6)/14)
    pre = 'vorne' if x > -1.5 else 'hinten'
    scheibe(pre, add(p, mul(nn, -0.05)), r, FLECK, nn, 0.25)

# ===================== KOPF: Augen, Brauen, Lider =====================
EX = 11.4
augen = {}
for seite, lid in ((1, 'lidL'), (-1, 'lidR')):
    p, nn = huelle(EX, 0.5, seite)
    r = 3.2 * AUGE
    c = add(p, mul(nn, r*0.55 - 1.3))
    blick = norm((0.9, 0.16, seite*0.42))
    kugel('vorne', c, r, WEISS)
    scheibe('vorne', add(c, mul(blick, r*0.9)), r*0.52, IRIS, blick, 0.3, 24)
    scheibe('vorne', add(c, mul(blick, r*1.0)), r*0.32, PUP, blick, 0.3, 20)
    hoch = norm(add(blick, (0.1, 0.42, -seite*0.1)))
    scheibe('vorne', add(c, mul(hoch, r*1.02)), r*0.13, GLANZ, hoch, 0.6, 8)
    # Lid: Haut-Kugel über dem Auge
    kugel(lid, c, r*1.07*0.05, HAUT)   # winzig in der Augenmitte versteckt – das Spiel bläst es zum Blinzeln auf (×20)
    # Braue (etwas grimmig: vorne tiefer)
    pts = []
    for k in range(5):
        u = -1 + k/2
        pts.append(add(c, add(mul((1, 0, 0), u*r*0.6 + r*0.25), (0, r*0.98 - u*0.5 - abs(u)*0.25, seite*r*0.12))))
    rohr('vorne', pts, 0.55*AUGE, 0.4*AUGE, FLECK, n=8)
    augen[lid] = c
    GELENK[lid] = c

# ===================== MAUL =====================
kugel('vorne', (12.8, 9.35, 0), 1, RACHEN, (3.9, 1.15, 3.3))                # Rachen (sieht man, wenn das Maul aufgeht)
kugel('maul', (12.4, 8.2, 0), 1, BAUCH, (4.7, 1.9, 4.0*min(DICK, 1.15)))   # Unterkiefer
kugel('maul', (12.9, 9.3, 0), 1, ZUNGE, (2.6, 0.55, 2.1))                  # Zunge
rohr('maul', [(15.4, 6.8, 0), (15.8, 5.2, 0), (15.6, 3.8, 0)], 0.5, 0.25, BART, n=8)   # Bartfaden am Kinn
# Lippen-Wulst oben (macht das Maul deutlicher)
for seite in (-1, 1):
    pts = []
    for k in range(6):
        x = 9.4 + k * 1.45
        w, ht, hb, cy = schnitt(x)
        pts.append((x, unten(x) + 0.35, seite * w * 0.62 * (1 - k/7)))
    rohr('vorne', pts, 0.55, 0.35, FLECK, n=8)

# ===================== FLOSSEN (in Tintenfarbe) =====================
def ruecken(pre, x0, x1, hoehe, spitze=0.3):
    """Rückenflosse: unten folgt sie dem Rücken, oben ein Bogen (vorne höher)."""
    pts = []
    n = 8
    for i in range(n+1):
        x = x1 - (x1-x0)*i/n
        t = i/n
        hh = hoehe * math.sin(math.pi * min(1, t*1.08)) ** 0.75 * (1.08 - 0.35*t)
        pts.append((x, oben(x) - 0.6 + max(0.3, hh)))
    for i in range(n+1):
        x = x0 + (x1-x0)*i/n
        pts.append((x, oben(x) - 1.0))
    flosse(pre, pts, TINTE)
    for k in range(4):                       # Flossenstrahlen
        x = x1 - (x1-x0)*(0.15 + k*0.22)
        rohr(pre, [(x, oben(x) - 0.3, 0), (x - 0.9, oben(x) - 0.6 + hoehe*0.8*(1 - k*0.2), 0)], 0.42, 0.22, TINTE_D, n=6)
def bauchflosse(pre, x0, x1, tiefe):
    pts = []
    n = 6
    for i in range(n+1):
        x = x1 - (x1-x0)*i/n
        t = i/n
        pts.append((x, unten(x) + 0.6 - tiefe*math.sin(min(1, t*1.3)*math.pi*0.5)*(1 - max(0, t-0.6)/0.4*0.8)))
    for i in range(n+1):
        x = x0 + (x1-x0)*i/n
        pts.append((x, unten(x) + 1.2))
    flosse(pre, pts, TINTE)
d = 1 + (DICK-1)*0.6
ruecken('vorne', 3.0, 9.5, 6.0*d)
ruecken('hinten', -5.5, 1.5, 5.2*d)
ruecken('hinten', -12.0, -6.5, 4.4*d)
bauchflosse('hinten', -6.5, 0.5, 3.6*d)
bauchflosse('hinten', -12.5, -7.5, 3.0*d)

# Schwanzflosse
SP = GELENK['schwanz']
sch = [(1.5, 2.0), (-3.5, 4.4), (-9.0, 8.6), (-11.4, 8.2), (-10.2, 3.4), (-9.0, 0.0), (-10.2, -3.4), (-11.4, -8.2), (-9.0, -8.6), (-3.5, -4.4), (1.5, -2.0)]
flosse('schwanz', [(SP[0]+x, SP[1]+y) for x, y in sch], TINTE, 0.8)
for a in (-0.62, -0.32, 0.0, 0.32, 0.62):
    l = 10.2 / math.cos(a*0.8)
    rohr('schwanz', [(SP[0]+0.5, SP[1], 0), (SP[0]-l*math.cos(a), SP[1]+l*math.sin(a)*1.35, 0)], 0.55, 0.25, TINTE_D, n=6)

# Brustflossen (schlagen beim Laufen)
for seite, pre in ((1, 'flosseL'), (-1, 'flosseR')):
    p, nn = huelle(6.8, -0.3, seite)
    piv = add(p, mul(nn, -0.4))
    GELENK[pre] = piv
    # Fächer in (hinten b, außen o), dann nach außen-unten gekippt
    R = 7.2
    form = [(-0.9, 0.0), (1.2, -0.2)] + [(R*math.cos(t)*(0.85 + 0.15*math.sin(t*3)), 0.4 + R*0.75*math.sin(t)) for t in [0.05 + i*0.16 for i in range(8)]]
    KIPP = 50
    nm = name(pre)
    pts2 = [(seite*o, b) for b, o in form]                 # Sculta: x = außen, y = hinten
    if seite < 0: pts2 = pts2[::-1]
    emit('%s = extrude2d([%s], %s, %s) | rot(0,%s,0) | move%s | %s' % (nm, ','.join('(%s,%s)' % (f(x), f(y)) for x, y in pts2), f(-0.3), f(0.3), g(seite*KIPP), S(piv), TINTE))
    def kipp(b, o):   # gleiche Drehung für die Strahlen (Spiel-Koordinaten)
        k = math.radians(KIPP)
        return add(piv, (-b, -o*math.sin(k), seite*o*math.cos(k)))
    for k in range(4):
        b2, o2 = form[3+k*2]
        rohr(pre, [kipp(0.2, 0.2), kipp(b2*0.88, o2*0.88)], 0.36, 0.2, TINTE_D, n=6)

# ===================== BEINCHEN mit Gummistiefeln =====================
for seite, pre in ((1, 'beinL'), (-1, 'beinR')):
    z = seite * 3.8 * (1 + (DICK-1)*0.8)
    top = min(unten(1.0) + 2.5, 7.0)
    GELENK[pre] = (1.0, top, z)
    rohr(pre, [(1.0, top, z), (1.2, 2.4, z)], 1.15, 1.0, HAUT, n=10)
    rohr(pre, [(1.25, 3.4, z), (1.3, 0.9, z)], 1.55, 1.5, STIEFEL, n=14)     # Stiefelschaft
    kugel(pre, (1.25, 3.4, z), 1, STIEFEL, (1.6, 0.35, 1.6))                 # Stulpe
    kugel(pre, (2.6, 0.95, z), 1, STIEFEL, (2.7, 0.95, 1.65))                # Fuß
    kugel(pre, (2.5, 0.3, z), 1, SOHLE, (2.9, 0.3, 1.75))                    # Sohle

if '--gelenke' in args:
    print(json.dumps({k: [round(v, 3) for v in p] for k, p in GELENK.items()}))
else:
    print('\n'.join(out))
