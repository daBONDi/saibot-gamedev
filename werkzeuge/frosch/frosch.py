"""Baut einen sitzenden Teichfrosch als Sculta-Code (nach Kind-Screenshot 2026-12-14).
Aufruf: python3 frosch.py [--blatt] > frosch.sculta ; sculta eval --no-strict --scene --out roh.glb frosch.sculta
Maßstab: 1 Einheit = 1 m, Z oben, vorne = -Y. Im Code wird in ZENTIMETERN gedacht (C = 0.01).
Ein echter Teichfrosch ist ca. 11 cm lang."""
import math, sys

BLATT = '--blatt' in sys.argv
C = 0.01
out = []
nr = [0]
def emit(s): out.append(s)
def name(p):
    nr[0] += 1; return '%s_%d' % (p, nr[0])
def f(v): return '%.5f' % (v * C)           # Länge in cm → m
def g(v): return '%.3f' % v                  # Winkel / Faktor, unverändert
def P(p): return '(%s,%s,%s)' % (f(p[0]), f(p[1]), f(p[2]))
def add(a, b): return (a[0]+b[0], a[1]+b[1], a[2]+b[2])
def sub(a, b): return (a[0]-b[0], a[1]-b[1], a[2]-b[2])
def mul(a, s): return (a[0]*s, a[1]*s, a[2]*s)
def lerp(a, b, t): return add(a, mul(sub(b, a), t))
def norm(a):
    l = math.sqrt(a[0]**2+a[1]**2+a[2]**2) or 1; return mul(a, 1/l)

M_HAUT = 'mat("haut", color=(0.45,0.6,0.18), roughness=0.4) | smooth(50)'
M_BAUCH = 'mat("bauch", color=(0.92,0.9,0.8), roughness=0.45) | smooth(50)'
M_LEISTE = 'mat("leiste", color=(0.7,0.72,0.3), roughness=0.4) | smooth(50)'
M_BEIN = 'mat("bein", color=(0.75,0.65,0.35), roughness=0.45) | smooth(50)'
M_IRIS = 'mat("iris", color=(0.85,0.62,0.15), metallic=0.3, roughness=0.25) | smooth(60)'
M_PUP = 'mat("pupille", color=(0.01,0.01,0.01), roughness=0.05) | smooth(60)'
M_DUNKEL = 'mat("dunkel", color=(0.2,0.13,0.06), roughness=0.5) | smooth(50)'
M_TROMMEL = 'mat("trommel", color=(0.45,0.38,0.18), roughness=0.35) | smooth(50)'
M_BLATT = 'mat("blatt", color=(0.18,0.38,0.12), roughness=0.3) | smooth(40)'
M_ADER = 'mat("ader", color=(0.45,0.12,0.15), roughness=0.4) | smooth(40)'
M_TROPFEN = 'mat("tropfen", color=(0.85,0.95,1.0), roughness=0.02, metallic=0.1) | smooth(60)'

def kreis(r, n=14):
    return '[' + ','.join('(%s,%s)' % (f(r*math.cos(2*math.pi*i/n)), f(r*math.sin(2*math.pi*i/n))) for i in range(n)) + ']'
def rohr(pre, pts, r0, r1, mat, n=14):
    nm = name(pre)
    emit('%s = sweep(%s, [%s], scale_end=%s) | %s' % (nm, kreis(r0, n), ','.join(P(p) for p in pts), g(r1/r0), mat)); return nm
def kugel(pre, p, r, mat, s=(1, 1, 1), rotx=0, roty=0, rotz=0):
    nm = name(pre)
    emit('%s = sphere(%s) | scale(%s,%s,%s) | rot(%s,0,0) | rot(0,%s,0) | rot(0,0,%s) | move%s | %s' % (nm, f(r), g(s[0]), g(s[1]), g(s[2]), g(rotx), g(roty), g(rotz), P(p), mat)); return nm

def glied(pre, pts, radien, mat):
    """Bein-Stück aus mehreren Röhren mit Kugeln an den Gelenken (weiche Übergänge)"""
    for i in range(len(pts)-1):
        rohr(pre, [pts[i], pts[i+1]], radien[i], radien[i+1], mat)
    for p, r in zip(pts, radien):
        kugel(pre, p, r, mat)

# ===================== KÖRPER =====================
# Körperachse a läuft von hinten (a=0) nach vorne zur Schnauze, schräg nach oben (Frosch sitzt aufrecht)
NEIG = 66                     # rot um X: 90 = waagrecht nach vorne, kleiner = Kopf höher
O = (0, 4.2, 1.6)             # hinterstes Ende
sn, cs = math.sin(math.radians(NEIG)), math.cos(math.radians(NEIG))
def W(x, a, h):
    """Körper-Koordinaten (x seitlich, a entlang Achse, h nach oben) → Welt"""
    return (O[0]+x, O[1] + h*cs - a*sn, O[2] + h*sn + a*cs)

def ell(w, h, cy, n=24, flach_oben=1.0):
    pts = []
    for i in range(n):
        t = 2*math.pi*i/n
        y = math.sin(t)*h
        if y > 0: y *= flach_oben
        pts.append('(%s,%s)' % (f(math.cos(t)*w), f(y+cy)))
    return '[' + ','.join(pts) + ']'
def koerper(pre, schnitte, mat, dw=0.0, dh=0.0, dcy=0.0):
    nm = name(pre)
    emit('%s = loft([%s]) | rot(%s,0,0) | move%s | %s' % (nm, ','.join(
        '(%s,%s)' % (f(a), ell(max(0.05, w+dw), max(0.05, h+dh), cy+dcy, flach_oben=fo)) for a, w, h, cy, fo in schnitte), g(NEIG), P(O), mat)); return nm

# (a, halbe Breite, halbe Höhe, Mitte-Höhe, oben flacher)
RUMPF = [(0.0, 0.6, 0.5, 0.3, 1), (0.5, 1.7, 1.5, 0.2, 1), (1.6, 2.6, 2.2, 0.1, 1), (3.2, 3.0, 2.35, 0.0, 0.95),
         (4.8, 2.95, 2.2, 0.0, 0.9), (6.0, 2.85, 2.0, 0.0, 0.8), (7.2, 2.75, 1.75, -0.05, 0.75),
         (8.4, 2.4, 1.4, -0.1, 0.7), (9.5, 1.75, 1.05, -0.15, 0.7), (10.3, 1.05, 0.75, -0.2, 0.75), (10.75, 0.35, 0.4, -0.25, 0.8)]
def schnitt(a):
    """RUMPF-Querschnitt bei a (linear interpoliert)"""
    for i in range(len(RUMPF)-1):
        a0, a1 = RUMPF[i][0], RUMPF[i+1][0]
        if a0 <= a <= a1:
            t = (a - a0) / (a1 - a0)
            return tuple(RUMPF[i][k] + (RUMPF[i+1][k] - RUMPF[i][k]) * t for k in range(1, 5))
    return RUMPF[-1][1:]
def oben(a, x, tiefer=0.0):
    """Höhe h der Rückenhaut bei a und seitlich x"""
    w, hh, cy, fo = schnitt(a)
    q = max(0, 1 - (x / w) ** 2)
    return cy + hh * fo * math.sqrt(q) - tiefer
def seite(a, h, tiefer=0.0):
    """seitlicher Abstand x der Haut bei a und Höhe h"""
    w, hh, cy, fo = schnitt(a)
    d = (h - cy) / (hh * (fo if h > cy else 1))
    return w * math.sqrt(max(0, 1 - d * d)) - tiefer
koerper('ruecken', RUMPF, M_HAUT)
# Bauch + Kehle: gleiche Form, etwas schmaler und nach unten versetzt → cremeweiße Unterseite
koerper('bauch', [(a, w*0.94, h*0.9, cy-0.35, fo) for a, w, h, cy, fo in RUMPF[1:-2]] + [(10.15, 0.9, 0.5, -0.45, 1)], M_BAUCH)

# Rückenleisten (helle Hautfalten vom Auge bis zur Hüfte)
for s in (1, -1):
    pts = []
    for t in [i/8 for i in range(9)]:
        a = 6.9 - 6.0*t
        x = s*(1.45 + 0.35*math.sin(t*math.pi) - 0.25*t)
        pts.append(W(x, a, oben(a, x, 0.05)))
    rohr('leiste', pts, 0.22, 0.12, M_LEISTE)
# Maulspalte (dunkle Linie unter dem Auge bis zum Trommelfell)
for s in (1, -1):
    pts = [W(s*seite(10.45 - 4.4*t, -0.35 - 0.25*t, 0.05), 10.45 - 4.4*t, -0.35 - 0.25*t) for t in [i/7 for i in range(8)]]
    rohr('maul', pts, 0.09, 0.12, M_DUNKEL)
    # dunkler Streifen vom Auge nach hinten (wie im Foto)
    rohr('streifen', [W(s*seite(a, h, 0.12), a, h) for a, h in ((7.1, 0.7), (6.4, 0.45), (5.6, 0.1), (4.9, -0.25))], 0.14, 0.08, M_DUNKEL)

# ===================== KOPF-DETAILS =====================
for s in (1, -1):
    # Augenhügel + großes Glubschauge
    kugel('augenhuegel', W(s*1.85, 7.65, 1.25), 0.98, M_HAUT, (1.0, 1.15, 0.85))
    A = W(s*1.95, 7.7, 1.75)
    kugel('auge', A, 0.82, M_IRIS)
    rich = norm((s*0.85, -0.35, 0.4))                     # Blick: seitlich, etwas nach vorne-oben
    kugel('pupille', add(A, mul(rich, 0.5)), 0.5, M_PUP, (1.0, 0.55, 0.62), rotz=s*-22)
    kugel('glanz', add(A, add(mul(rich, 0.8), (0, 0.1, 0.25))), 0.1, 'mat("glanz", color=(1,1,1), emissive=(0.6,0.6,0.6)) | smooth(40)')
    # Trommelfell hinter dem Auge
    kugel('trommelfell', W(s*(seite(6.2, 0.9) - 0.12), 6.2, 0.9), 0.6, M_TROMMEL, (0.3, 1, 1), rotz=s*8)
    # Nasenloch
    kugel('nase', W(s*0.55, 10.2, 0.55), 0.13, M_DUNKEL, (1, 1, 0.6))

# ===================== VORDERBEINE =====================
for s in (1, -1):
    sch = W(s*2.3, 6.1, -1.1)                         # Schulter
    ell_ = (s*3.2, -0.2, 1.5)                         # Ellbogen (nach hinten-außen)
    hand = (s*3.5, -3.9, 0.35)                        # Handgelenk am Boden
    glied('arm', [sch, ell_], [0.8, 0.62], M_HAUT)
    glied('unterarm', [ell_, lerp(ell_, hand, 0.5), hand], [0.62, 0.55, 0.4], M_HAUT)
    kugel('hand', add(hand, (0, -0.2, -0.05)), 0.45, M_BEIN, (1.1, 1.2, 0.55))
    # 4 Finger, gespreizt, mit Knubbel-Spitzen
    for k, wi in enumerate((-55, -20, 15, 50)):
        w = math.radians(wi * s + (0 if s > 0 else 0))
        rx, ry = math.sin(w) * s, -math.cos(w)
        laenge = (1.1, 1.5, 1.4, 1.0)[k]
        p1 = add(hand, (rx*0.3, ry*0.3 - 0.2, -0.1))
        p2 = add(hand, (rx*laenge, ry*laenge - 0.2, -0.22))
        rohr('finger', [p1, p2], 0.15, 0.11, M_BEIN)
        kugel('fingerspitze', p2, 0.17, M_BEIN, (1, 1, 0.8))

# ===================== HINTERBEINE (zusammengefaltet) =====================
for s in (1, -1):
    huefte = (s*1.9, 3.6, 1.8)
    knie = (s*3.9, -0.3, 2.0)
    ferse = (s*3.5, 4.4, 1.0)
    # Oberschenkel dick, Unterschenkel schlanker
    glied('schenkel', [huefte, lerp(huefte, knie, 0.5), knie], [1.55, 1.35, 0.85], M_HAUT)
    glied('wade', [knie, lerp(knie, ferse, 0.45), ferse], [0.85, 0.95, 0.5], M_HAUT)
    # Fuß: von der Ferse nach vorne zu den Zehen am Boden
    fuss = (s*4.4, 0.6, 0.35)
    glied('fuss', [ferse, lerp(ferse, fuss, 0.5), fuss], [0.5, 0.42, 0.38], M_BEIN)
    # 5 lange Zehen mit Schwimmhaut
    spitzen = []
    for k, wi in enumerate((-50, -25, 0, 22, 42)):
        w = math.radians(wi)
        laenge = (1.4, 2.2, 2.9, 2.4, 1.6)[k]
        d = (math.sin(w) * s, -math.cos(w), 0)
        mitte = add(fuss, add(mul(d, laenge*0.55), (0, 0, -0.1)))
        sp = add(fuss, add(mul(d, laenge), (0, 0, -0.18)))
        rohr('zeh', [fuss, mitte, sp], 0.17, 0.09, M_BEIN)
        kugel('zehspitze', sp, 0.13, M_BEIN, (1, 1, 0.8))
        spitzen.append((mitte, sp))
    # Schwimmhäute zwischen benachbarten Zehen (flach, bis zur Zehenmitte)
    for k in range(4):
        m1, m2 = spitzen[k][0], spitzen[k+1][0]
        mm = lerp(lerp(m1, m2, 0.5), fuss, 0.35)
        dx, dy = m2[0]-m1[0], m2[1]-m1[1]
        breite = math.hypot(dx, dy) / 2
        winkel = math.degrees(math.atan2(dy, dx))
        kugel('schwimmhaut', mm, 1.0, M_BEIN, (breite+0.15, 0.9, 0.05), rotz=winkel)

# ===================== BLATT (Variante 2) =====================
if BLATT:
    # großes, leicht gewölbtes Seerosenblatt mit Einschnitt hinten
    kerbe = 'box(%s,%s,%s) | rot(0,0,-8) | move(%s,%s,0)' % (f(1.2), f(12), f(2), f(0.8), f(8))
    emit('%s = cyl(%s, %s, segs=48) | scale(1,1.1,1) | cut(%s) | move(0,0,%s) | %s' % (name('blatt'), f(11), f(0.25), kerbe, f(-0.25), M_BLATT))
    # Adern (rötlich, wie im Foto)
    for k in range(12):
        w = math.radians(k * 30 + 8)
        rohr('ader', [(0, 0, 0.02), (math.sin(w)*9.5, math.cos(w)*10.5, 0.02)], 0.09, 0.04, M_ADER)
    # Wassertropfen
    for (x, y, r) in ((6.5, -4, 0.45), (-7, -2, 0.3), (5, 6, 0.35), (-4, -7.5, 0.4), (8, 1, 0.25), (-6.5, 5, 0.3)):
        kugel('tropfen', (x, y, 0.05), r, M_TROPFEN, (1, 1, 0.55))

print('\n'.join(out))
