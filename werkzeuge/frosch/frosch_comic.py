"""Comic-/Cartoon-Frosch (frosch_v3) als Sculta-Code – Kinderwunsch 2026-12-14:
"eine neue Version von frosch_v1, die mehr wie ein Comic aussieht".
Aufruf: python3 frosch_comic.py > arbeit/frosch_comic.sculta
        sculta eval --no-strict --scene --out arbeit/roh.glb arbeit/frosch_comic.sculta
        python3 comic-umriss.py arbeit/roh.glb frosch_v3.glb   (schwarze Comic-Umrisse + matte Farben)
Maßstab: 1 Einheit = 1 m, Z oben, vorne = -Y. Gedacht wird in ZENTIMETERN (C = 0.01). Ca. 11 cm lang.
Stil: großer runder Kopf, riesige Glubschaugen, breites Grinsen, Kugelbauch, Knubbelfinger, flache satte Farben."""
import math

C = 0.01
out = []
nr = [0]
def emit(s): out.append(s)
def name(p):
    nr[0] += 1; return '%s_%d' % (p, nr[0])
def f(v): return '%.5f' % (v * C)
def g(v): return '%.3f' % v
def P(p): return '(%s,%s,%s)' % (f(p[0]), f(p[1]), f(p[2]))
def add(a, b): return (a[0]+b[0], a[1]+b[1], a[2]+b[2])
def sub(a, b): return (a[0]-b[0], a[1]-b[1], a[2]-b[2])
def mul(a, s): return (a[0]*s, a[1]*s, a[2]*s)
def lerp(a, b, t): return add(a, mul(sub(b, a), t))
def norm(a):
    l = math.sqrt(a[0]**2+a[1]**2+a[2]**2) or 1; return mul(a, 1/l)

# Flache, satte Comic-Farben, matt (hohe Rauheit, kein Metall)
M_GRUEN = 'mat("gruen", color=(0.30,0.78,0.18), roughness=0.85) | smooth(80)'
M_BAUCH = 'mat("bauch", color=(1.0,0.95,0.55), roughness=0.85) | smooth(80)'
M_PUNKT = 'mat("punkt", color=(0.10,0.45,0.10), roughness=0.85) | smooth(80)'
M_WEISS = 'mat("augweiss", color=(1,1,1), roughness=0.6) | smooth(80)'
M_PUP = 'mat("pupille", color=(0.02,0.02,0.03), roughness=0.4) | smooth(80)'
M_GLANZ = 'mat("glanz", color=(1,1,1), emissive=(0.9,0.9,0.9)) | smooth(80)'
M_MUND = 'mat("mund", color=(0.05,0.03,0.03), roughness=0.8) | smooth(60)'
M_WANGE = 'mat("wange", color=(1.0,0.48,0.55), roughness=0.85) | smooth(80)'

def kugel(pre, p, r, mat, s=(1, 1, 1), rotx=0, roty=0, rotz=0):
    nm = name(pre)
    emit('%s = sphere(%s) | scale(%s,%s,%s) | rot(%s,0,0) | rot(0,%s,0) | rot(0,0,%s) | move%s | %s' % (
        nm, f(r), g(s[0]), g(s[1]), g(s[2]), g(rotx), g(roty), g(rotz), P(p), mat)); return nm
def kreis(r, n=16):
    return '[' + ','.join('(%s,%s)' % (f(r*math.cos(2*math.pi*i/n)), f(r*math.sin(2*math.pi*i/n))) for i in range(n)) + ']'
def rohr(pre, pts, r0, r1, mat, n=16):
    nm = name(pre)
    emit('%s = sweep(%s, [%s], scale_end=%s) | %s' % (nm, kreis(r0, n), ','.join(P(p) for p in pts), g(r1/r0), mat)); return nm
def glied(pre, pts, radien, mat):
    for i in range(len(pts)-1):
        rohr(pre, [pts[i], pts[i+1]], radien[i], radien[i+1], mat)
    for p, r in zip(pts, radien):
        kugel(pre, p, r, mat)

# Ellipsoid-Helfer: Punkt auf der Oberfläche (für Details genau auf der Haut)
class Ell:
    def __init__(s, c, r): s.c, s.r = c, r
    def vorne(s, x, z, rein=0.0):
        """y der Vorderseite (-Y) bei x,z"""
        q = 1 - ((x-s.c[0])/s.r[0])**2 - ((z-s.c[2])/s.r[2])**2
        return s.c[1] - s.r[1]*math.sqrt(max(0, q)) + rein
    def oben(s, x, y, rein=0.0):
        q = 1 - ((x-s.c[0])/s.r[0])**2 - ((y-s.c[1])/s.r[1])**2
        return s.c[2] + s.r[2]*math.sqrt(max(0, q)) - rein
    def normale(s, p):
        return norm(tuple((p[k]-s.c[k])/s.r[k]**2 for k in range(3)))

# ===================== KÖRPER (Kugelbauch) =====================
KOERPER = Ell((0, 1.4, 3.3), (3.7, 3.5, 3.3))
kugel('koerper', KOERPER.c, 1, M_GRUEN, KOERPER.r, rotx=-12)
# Bauch: cremegelbe Kugel, die vorne herausschaut
BAUCH = Ell((0, 0.35, 3.0), (3.05, 2.75, 2.85))
kugel('bauch', BAUCH.c, 1, M_BAUCH, BAUCH.r)

# ===================== KOPF (groß und rund) =====================
KOPF = Ell((0, -0.6, 6.6), (4.7, 3.6, 2.9))
kugel('kopf', KOPF.c, 1, M_GRUEN, KOPF.r)
# helles Kinn/Unterkiefer
KINN = Ell((0, -1.05, 5.55), (4.0, 3.0, 1.75))
kugel('kinn', KINN.c, 1, M_BAUCH, KINN.r)

# Breites Grinsen: Linie auf der Kopf-Vorderseite, Enden nach oben
mund = []
for i in range(21):
    t = -1 + 2*i/20
    x = t * 3.9
    z = 5.55 + 0.9*t**4 + 0.45*t**2
    mund.append((x, KOPF.vorne(x, z, 0.06), z))
rohr('mund', mund, 0.16, 0.16, M_MUND, n=12)
for p in (mund[0], mund[-1]):
    kugel('mundecke', p, 0.17, M_MUND)

# Rosa Wangen
for s in (1, -1):
    x, z = s*3.15, 6.75
    p = (x, KOPF.vorne(x, z, 0.35), z)
    n = KOPF.normale(p)
    rz = math.degrees(math.atan2(n[0], -n[1]))
    kugel('wange', p, 0.85, M_WANGE, (1.0, 0.35, 0.72), rotz=rz)
# Nasenlöcher
for s in (1, -1):
    x, z = s*0.7, 7.55
    kugel('nase', (x, KOPF.vorne(x, z, 0.08), z), 0.17, M_MUND, (1, 0.6, 0.7))

# ===================== RIESIGE GLUBSCHAUGEN =====================
for s in (1, -1):
    A = (s*2.15, -0.9, 9.0)
    # grüner Augenhügel (wie ein Becher, in dem das Auge sitzt)
    kugel('augenhuegel', (s*2.15, -0.6, 8.35), 1, M_GRUEN, (2.05, 1.95, 1.6))
    kugel('auge', A, 1.95, M_WEISS)
    # große runde Pupille vorne, leicht zur Mitte (süßer Blick)
    rich = norm((-s*0.12, -1, 0.05))
    kugel('pupille', add(A, mul(rich, 1.45)), 1.0, M_PUP, (1.0, 0.55, 1.0), rotz=math.degrees(math.atan2(rich[0], -rich[1])))
    # weißer Glanzpunkt + kleiner zweiter
    kugel('glanz', add(add(A, mul(rich, 1.98)), (s*0.25 - 0.3, 0, 0.42)), 0.3, M_GLANZ, (1, 0.5, 1))
    kugel('glanz', add(add(A, mul(rich, 2.0)), (s*0.25 + 0.15, 0, -0.25)), 0.13, M_GLANZ, (1, 0.5, 1))

# ===================== DUNKELGRÜNE RÜCKENPUNKTE =====================
for (x, y, r) in ((0.0, 2.6, 0.85), (-1.9, 3.6, 0.6), (1.8, 3.0, 0.7), (-1.3, 1.2, 0.5), (1.4, 4.6, 0.45), (-0.4, 4.4, 0.5), (2.9, 1.6, 0.45), (-2.9, 2.3, 0.5)):
    z = KOERPER.oben(x, y, 0.12)
    p = (x, y, z)
    n = KOERPER.normale(p)
    rx = -math.degrees(math.atan2(n[1], n[2]))
    ry = math.degrees(math.atan2(n[0], n[2]))
    kugel('punkt', p, r, M_PUNKT, (1, 1, 0.22), rotx=rx, roty=ry)
for (x, z, r) in ((-1.6, 8.2, 0.4), (1.2, 8.35, 0.32)):
    y = KOPF.vorne(x, z) + 1.4
    p = (x, y, KOPF.oben(x, y, 0.1))
    n = KOPF.normale(p)
    kugel('punkt', p, r, M_PUNKT, (1, 1, 0.22), rotx=-math.degrees(math.atan2(n[1], n[2])), roty=math.degrees(math.atan2(n[0], n[2])))

# ===================== ARME (kurz und dick) =====================
for s in (1, -1):
    schulter = (s*2.9, -0.6, 3.6)
    ell = (s*3.55, -2.2, 2.0)
    hand = (s*3.4, -3.4, 0.55)
    glied('arm', [schulter, ell, hand], [1.05, 0.85, 0.72], M_GRUEN)
    kugel('hand', add(hand, (0, -0.35, -0.15)), 0.95, M_GRUEN, (1.15, 1.0, 0.5))
    # 3 runde Knubbel-Finger
    for wi in (-38, 0, 38):
        w = math.radians(wi)
        d = (math.sin(w), -math.cos(w), 0)
        kugel('finger', add(hand, add(mul(d, 1.25), (0, -0.35, -0.2))), 0.5, M_GRUEN, (1, 1, 0.8))

# ===================== HINTERBEINE (dicke Schenkel, große Füße) =====================
for s in (1, -1):
    kugel('schenkel', (s*3.35, 2.4, 2.0), 1, M_GRUEN, (1.75, 2.9, 1.75), rotx=-14, rotz=-s*10)
    knie = (s*4.2, -0.2, 1.4)
    ferse = (s*4.3, 1.4, 0.55)
    glied('wade', [knie, ferse], [0.95, 0.7], M_GRUEN)
    fuss = (s*4.75, -1.2, 0.4)
    kugel('fuss', fuss, 1, M_GRUEN, (1.25, 2.3, 0.45), rotz=-s*10)
    for wi in (-30, 0, 30):
        w = math.radians(wi - s*10)
        d = (math.sin(w), -math.cos(w), 0)
        kugel('zeh', add(fuss, add(mul(d, 2.3), (0, 0, -0.05))), 0.55, M_GRUEN, (1, 1, 0.75))

print('\n'.join(out))
