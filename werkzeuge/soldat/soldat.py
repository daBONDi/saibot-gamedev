"""Baut den Weltraum-Soldaten "Sternwache" (eigenes Design) als Sculta-Code.
Aufruf: python3 soldat.py > soldat.sculta ; sculta eval --no-strict --scene --out roh.glb soldat.sculta
Maßstab: 1 Einheit = 1 m, Z oben, vorne = -Y. Ca. 2,2 m groß in Rüstung."""
import math

out = []
nr = [0]
def emit(s): out.append(s)
def name(p):
    nr[0] += 1; return '%s_%d' % (p, nr[0])
def f(v): return '%.4f' % v
def P(p): return '(%s,%s,%s)' % (f(p[0]), f(p[1]), f(p[2]))
def add(a, b): return (a[0]+b[0], a[1]+b[1], a[2]+b[2])
def sub(a, b): return (a[0]-b[0], a[1]-b[1], a[2]-b[2])
def mul(a, s): return (a[0]*s, a[1]*s, a[2]*s)
def lerp(a, b, t): return add(a, mul(sub(b, a), t))
def laenge(a): return math.sqrt(a[0]**2+a[1]**2+a[2]**2)
def norm(a): l = laenge(a) or 1; return mul(a, 1/l)
def cross(a, b): return (a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0])
def dot(a, b): return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
def mx(p): return (-p[0], p[1], p[2])

# Materialien: panzer = blau lackiert, akzent = orange lackiert, dunkel = Gelenke/Metall, anzug = Unteranzug, leucht = Licht
M_PAN = 'mat("panzer", color=(0.25,0.35,0.5), metallic=0.3, roughness=0.45) | smooth(40)'
M_AKZ = 'mat("akzent", color=(0.9,0.45,0.1), metallic=0.3, roughness=0.45) | smooth(40)'
M_DUN = 'mat("dunkel", color=(0.12,0.12,0.13), metallic=0.6, roughness=0.4) | smooth(40)'
M_ANZ = 'mat("anzug", color=(0.08,0.08,0.09), roughness=0.8) | smooth(50)'
M_LEU = 'mat("leucht", color=(0.3,0.9,1.0), emissive=(0.3,0.9,1.0))'
M_VIS = 'mat("visier", color=(0.15,0.6,0.75), emissive=(0.1,0.5,0.65), metallic=0.5, roughness=0.15) | smooth(60)'
M_WAF = 'mat("waffe", color=(0.16,0.17,0.18), metallic=0.5, roughness=0.4) | smooth(40)'

def kreis(r, n=16, sy=1.0):
    return '[' + ','.join('(%s,%s)' % (f(r*math.cos(2*math.pi*i/n)), f(r*sy*math.sin(2*math.pi*i/n))) for i in range(n)) + ']'
def pfad(pts): return '[' + ','.join(P(p) for p in pts) + ']'
def rohr(pre, pts, r0, r1, mat, n=16, sy=1.0):
    nm = name(pre)
    emit('%s = sweep(%s, %s, scale_end=%s) | %s' % (nm, kreis(r0, n, sy), pfad(pts), f(r1/r0), mat)); return nm
def kugel(pre, p, r, mat, s=(1, 1, 1), segs=None, rotz=0, rotx=0):
    nm = name(pre)
    sg = ', segs=%d' % segs if segs else ''
    emit('%s = sphere(%s%s) | scale(%s,%s,%s) | rot(%s,0,0) | rot(0,0,%s) | move(%s,%s,%s) | %s' % (nm, f(r), sg, f(s[0]), f(s[1]), f(s[2]), f(rotx), f(rotz), *map(f, p), mat)); return nm
def kiste(pre, p, s, mat, bev=0.015, rotx=0, rotz=0):
    nm = name(pre)
    emit('%s = box(%s,%s,%s) | bevel(all, %s, segs=2) | rot(%s,0,0) | rot(0,0,%s) | move(%s,%s,%s) | %s' % (nm, f(s[0]), f(s[1]), f(s[2]), f(bev), f(rotx), f(rotz), *map(f, p), mat)); return nm
def ell(w, d, cy=0.0, n=20, vorne=1.0):
    """Querschnitt (x, y): Breite w, Tiefe d, vorne (−Y) etwas bauchiger"""
    pts = []
    for i in range(n):
        a = 2*math.pi*i/n
        y = math.sin(a)*d
        if y < 0: y *= vorne
        pts.append('(%s,%s)' % (f(math.cos(a)*w), f(y+cy)))
    return '[' + ','.join(pts) + ']'
def schale(pre, mitte, schnitte, mat, rotz=0):
    """Loft entlang Z: schnitte = [(z, w, d, cy, vorne)], z relativ zu mitte"""
    nm = name(pre)
    emit('%s = loft([%s]) | rot(0,0,%s) | move(%s,%s,%s) | %s' % (nm, ','.join('(%s,%s)' % (f(z), ell(w, d, cy, vorne=v)) for z, w, d, cy, v in schnitte), f(rotz), *map(f, mitte), mat)); return nm

def ellbogen_ik(S, H, a, b, pol):
    """Zwei-Knochen-IK: Schulter S, Hand H, Längen a/b, Richtung pol → Ellbogen"""
    d = sub(H, S); L = min(laenge(d), a+b-0.001); dn = norm(d)
    x = (a*a - b*b + L*L)/(2*L); h = math.sqrt(max(0, a*a - x*x))
    p = norm(sub(pol, mul(dn, dot(pol, dn))))
    return add(add(S, mul(dn, x)), mul(p, h))

# ===================== BEINE =====================
for s, vor in ((1, 0.06), (-1, -0.08)):          # rechtes Bein etwas zurück, linkes vor
    x = 0.17*s; y = vor
    # Stiefel
    kiste('stiefel', (x, y-0.06, 0.03), (0.17, 0.33, 0.06), M_DUN, 0.015)           # Sohle
    kiste('stiefel', (x, y-0.04, 0.1), (0.16, 0.28, 0.12), M_PAN, 0.04)
    kugel('stiefel', (x, y-0.17, 0.09), 0.085, M_PAN, (1.0, 0.9, 0.7))               # Zehenkappe
    kiste('stiefel', (x, y-0.24, 0.07), (0.12, 0.04, 0.06), M_AKZ, 0.012)             # orange Kante
    rohr('knoechel', [(x, y+0.02, 0.12), (x, y+0.02, 0.2)], 0.075, 0.075, M_DUN)
    # Schienbein-Panzer (vorne bauchig)
    schale('schiene', (x, y+0.01, 0.17), [(0, .085, .09, -0.005, 1.1), (0.15, .108, .105, -0.015, 1.25), (0.32, .112, .11, -0.02, 1.2), (0.42, .095, .095, -0.01, 1.1)], M_PAN)
    kiste('schiene', (x, y-0.105, 0.36), (0.05, 0.02, 0.22), M_AKZ, 0.008)            # Streifen vorne
    # Knie
    kugel('knie', (x, y-0.01, 0.64), 0.085, M_DUN)
    kugel('knieschoner', (x, y-0.085, 0.65), 0.085, M_PAN, (1.05, 0.6, 1.15))
    kugel('knieschoner', (x, y-0.13, 0.65), 0.03, M_AKZ, (1, 0.6, 1))
    # Oberschenkel
    rohr('anzug', [(x, y, 0.66), (s*0.16, y*0.5, 1.0)], 0.1, 0.12, M_ANZ)
    schale('schenkel', (x*0.97, y*0.7-0.025, 0.72), [(0, .11, .095, 0, 1.2), (0.14, .13, .11, -0.005, 1.25), (0.26, .135, .11, -0.005, 1.2)], M_PAN)
    kiste('tasche', (s*0.27, y*0.6, 0.86), (0.05, 0.13, 0.15), M_DUN, 0.015)            # Beintasche
    kiste('tasche', (s*0.297, y*0.6, 0.88), (0.01, 0.09, 0.04), M_AKZ, 0.004)

# ===================== HÜFTE / GÜRTEL =====================
schale('huefte', (0, 0, 0.96), [(0, .25, .15, 0, 1), (0.1, .27, .16, 0, 1), (0.16, .25, .15, 0, 1)], M_ANZ)
emit('guertel = torus(0.27, 0.035) | scale(1,0.64,1) | move(0,0,1.08) | %s' % M_DUN)
kiste('schnalle', (0, -0.175, 1.08), (0.1, 0.03, 0.07), M_AKZ, 0.01)
for k, xx in enumerate((-0.2, -0.12, 0.12, 0.2)):
    kiste('gurttasche', (xx, -0.135+0.03*abs(xx)*4, 1.02), (0.065, 0.05, 0.09), M_DUN, 0.012, rotz=-xx*60)
kiste('schurz', (0, -0.15, 0.93), (0.16, 0.04, 0.16), M_PAN, 0.03, rotx=-8)            # Schrittplatte
for s in (1, -1):
    kiste('hueftplatte', (s*0.28, 0, 0.96), (0.05, 0.2, 0.18), M_PAN, 0.03)

# ===================== RUMPF =====================
# Bauch: dunkle Rippen-Segmente
schale('bauch', (0, 0, 1.08), [(0, .22, .14, 0, 1), (0.12, .24, .15, 0, 1), (0.22, .27, .16, 0, 1)], M_ANZ)
for k in range(3):
    emit('%s = torus(%s, 0.018) | scale(1,0.62,1) | move(0,-0.01,%s) | %s' % (name('rippe'), f(0.225+0.015*k), f(1.13+0.055*k), M_DUN))
# Brustpanzer (breit oben)
schale('brust', (0, 0, 1.27), [(0, .26, .16, 0, 1.1), (0.12, .33, .2, -0.01, 1.25), (0.26, .37, .21, -0.01, 1.3), (0.4, .34, .19, 0, 1.2), (0.48, .24, .15, 0.01, 1.0)], M_PAN)
# Brustplatten-Kanten + eigenes Abzeichen (Stern-Pfeil)
schale('brustkante', (0, -0.005, 1.27), [(0, .262, .162, 0, 1.12), (0.035, .275, .17, 0, 1.15)], M_AKZ)
for s in (1, -1):
    kiste('abzeichen', (s*0.05, -0.27, 1.5), (0.11, 0.02, 0.03), M_AKZ, 0.006, rotx=-15, rotz=0)
    emit('%s = box(0.11,0.02,0.03) | bevel(all,0.006) | rot(0,%s,0) | move(%s,-0.268,1.47) | %s' % (name('abzeichen'), f(s*35), f(s*0.04), M_AKZ))
kugel('abzeichen', (0, -0.275, 1.45), 0.025, M_LEU, (1, 0.5, 1))
# Lüftungsschlitze seitlich
for s in (1, -1):
    for k in range(3):
        kiste('schlitz', (s*0.33, -0.05+0.05*k, 1.38), (0.03, 0.03, 0.09), M_DUN, 0.006, rotz=s*-20)
# Kragen
emit('kragen = torus(0.13, 0.04) | scale(1,0.85,1) | move(0,0.01,1.76) | %s' % M_DUN)
rohr('hals', [(0, 0.01, 1.7), (0, 0.0, 1.86)], 0.075, 0.07, M_ANZ)

# ===================== RÜCKENTORNISTER =====================
kiste('tornister', (0, 0.27, 1.47), (0.44, 0.2, 0.46), M_PAN, 0.05)
kiste('tornister', (0, 0.385, 1.5), (0.3, 0.04, 0.32), M_DUN, 0.02)
for s in (1, -1):
    emit('%s = cone(0.075, 0.05, 0.14, z0=0) | rot(180,0,0) | move(%s,0.3,1.24) | %s' % (name('duese'), f(s*0.13), M_DUN))
    emit('%s = cyl(0.045, 0.02, z0=0) | move(%s,0.3,1.095) | %s' % (name('duesenlicht'), f(s*0.13), M_LEU))
    kiste('tornister', (s*0.23, 0.27, 1.5), (0.04, 0.16, 0.36), M_AKZ, 0.015)
    for k in range(3):
        kiste('kuehlrippe', (s*0.1, 0.41, 1.4+0.08*k), (0.14, 0.015, 0.03), M_PAN, 0.005)
rohr('antenne', [(-0.18, 0.33, 1.68), (-0.19, 0.36, 2.15)], 0.009, 0.005, M_DUN)
kugel('antenne', (-0.19, 0.36, 2.16), 0.014, M_LEU)
# Schläuche vom Tornister zum Helm
for s in (1, -1):
    rohr('schlauch', [(s*0.1, 0.2, 1.68), (s*0.11, 0.12, 1.76), (s*0.1, 0.06, 1.82)], 0.018, 0.018, M_DUN)

# ===================== HELM =====================
HK = (0, -0.01, 1.99)
kugel('helm', HK, 0.165, M_PAN, (1.0, 1.1, 1.05))
# Visier: breites, umlaufendes Band vorne (leuchtet türkis)
emit('visier = sphere(0.171) | scale(1.0,1.1,1.05) | move(%s,%s,%s) | intersect(box(0.4,0.22,0.075, at=(0,-0.13,2.005))) | %s' % (*map(f, HK), M_VIS))
emit('visierrahmen = sphere(0.168) | scale(1.0,1.1,1.05) | move(%s,%s,%s) | intersect(box(0.42,0.2,0.11, at=(0,-0.12,2.005))) | %s' % (*map(f, HK), M_DUN))
# Kinnschutz
kiste('kinn', (0, -0.135, 1.88), (0.16, 0.09, 0.08), M_PAN, 0.035, rotx=-15)
for k in range(3):
    kiste('kinnschlitz', (0, -0.182, 1.865+0.022*k), (0.08-0.01*k, 0.01, 0.009), M_DUN, 0.003, rotx=-15)
# Ohrscheiben + oranger Ring
for s in (1, -1):
    emit('%s = cyl(0.06, 0.04, axis=x) | move(%s,%s,%s) | %s' % (name('ohr'), f(s*0.17), f(HK[1]+0.01), f(HK[2]), M_DUN))
    emit('%s = torus(0.055, 0.009) | rot(0,90,0) | move(%s,%s,%s) | %s' % (name('ohrring'), f(s*0.192), f(HK[1]+0.01), f(HK[2]), M_AKZ))
    emit('%s = cyl(0.02, 0.012, axis=x) | move(%s,%s,%s) | %s' % (name('ohrlicht'), f(s*0.195), f(HK[1]+0.01), f(HK[2]), M_LEU))
# Mittelkamm über den Helm (orange)
kamm = [(0, HK[1]+1.1*0.17*math.cos(a), HK[2]+1.05*0.17*math.sin(a)) for a in [math.radians(d) for d in range(40, 181, 14)]]
kamm = [(0, -p[1]+2*HK[1], p[2]) for p in kamm]   # von vorne nach hinten
rohr('kamm', kamm, 0.022, 0.022, M_AKZ, n=10, sy=0.5)
rohr('helmantenne', [(0.19, HK[1]+0.03, HK[2]+0.03), (0.2, HK[1]+0.1, HK[2]+0.25)], 0.006, 0.004, M_DUN)

# ===================== SCHULTERN + ARME =====================
GEWEHR_HINTEN = (0.19, -0.16, 1.36)     # Schaft an der rechten Hüfte/Brust
GEWEHR_VORNE = (-0.16, -0.94, 1.12)     # Mündung (schräg nach vorne unten links)
gd = norm(sub(GEWEHR_VORNE, GEWEHR_HINTEN))
def gp(t): return add(GEWEHR_HINTEN, mul(gd, t))
HAND = {1: add(gp(0.28), (0.0, 0.0, -0.06)), -1: add(gp(0.62), (0.0, 0.0, -0.05))}
for s in (1, -1):
    SCH = (s*0.36, 0.02, 1.66)
    # Schulterpanzer: 3 überlappende Lagen + oranger Rand
    kugel('schulter', add(SCH, (s*0.04, 0, 0.04)), 0.17, M_PAN, (1.05, 1.15, 0.75), rotz=0)
    kugel('schulter', add(SCH, (s*0.08, 0, -0.04)), 0.15, M_PAN, (1.0, 1.1, 0.6))
    kugel('schulter', add(SCH, (s*0.11, 0, -0.1)), 0.13, M_PAN, (0.95, 1.05, 0.5))
    emit('%s = torus(0.155, 0.012) | scale(1.05,1.15,1) | move(%s,%s,%s) | %s' % (name('schulterrand'), *map(f, add(SCH, (s*0.06, 0, -0.005))), M_AKZ))
    kiste('schulterbox', add(SCH, (s*0.19, 0, -0.03)), (0.02, 0.1, 0.05), M_AKZ, 0.006)
    # Arm per IK zum Gewehr
    H = HAND[s]
    pol = (s*0.6, 0.3, -0.7)
    EL = ellbogen_ik(SCH, H, 0.32, 0.31, pol)
    rohr('oberarm', [SCH, EL], 0.075, 0.07, M_ANZ)
    kugel('bizeps', lerp(SCH, EL, 0.55), 0.085, M_PAN, (1, 1, 1.4))
    kugel('ellbogen', EL, 0.07, M_DUN)
    kugel('ellbogenschutz', add(EL, mul(norm(sub(EL, lerp(SCH, H, 0.5))), 0.04)), 0.06, M_PAN, (1, 1, 1))
    rohr('unterarm', [EL, H], 0.068, 0.052, M_ANZ)
    # Panzerhandschuh (Unterarm-Schiene)
    ua = norm(sub(H, EL))
    rohr('handschuh', [lerp(EL, H, 0.2), lerp(EL, H, 0.85)], 0.083, 0.072, M_PAN)
    rohr('handschuhrand', [lerp(EL, H, 0.83), lerp(EL, H, 0.88)], 0.076, 0.074, M_AKZ)
    if s == -1:   # kleiner Bildschirm am linken Unterarm
        oben = norm(cross(ua, (1, 0, 0)))
        if oben[2] < 0: oben = mul(oben, -1)
        kugel('armdisplay', add(lerp(EL, H, 0.5), mul(oben, 0.08)), 0.035, M_LEU, (1, 1, 0.3))
    # Faust (um den Griff)
    kugel('hand', H, 0.055, M_DUN, (1.1, 1.1, 1.0))
    for k in range(4):
        kugel('finger', add(H, (s*-0.01+0.0, -0.045+0.0, 0.03-0.02*k)), 0.022, M_DUN, (1.3, 1, 0.9))
    kugel('daumen', add(H, (-s*0.03, -0.03, 0.04)), 0.02, M_DUN, (1, 1.4, 1))

# ===================== GEWEHR (eigenes Plasma-Gewehr) =====================
p = math.degrees(math.atan2(-gd[2], math.hypot(gd[0], gd[1])))
q = math.degrees(math.atan2(gd[0], -gd[1]))
def gteil(pre, form, mat):
    """Teil in Gewehr-Koordinaten (vorne = -Y, Ursprung = Schaftende) → gedreht + verschoben"""
    emit('%s = %s | rot(%s,0,0) | rot(0,0,%s) | move(%s,%s,%s) | %s' % (name(pre), form, f(p), f(q), *map(f, GEWEHR_HINTEN), mat))
gteil('schaft', 'box(0.05,0.2,0.1, at=(0,-0.1,0)) | bevel(all,0.012)', M_WAF)
gteil('schaft', 'box(0.055,0.06,0.12, at=(0,-0.03,0)) | bevel(all,0.01)', M_DUN)
gteil('koerper', 'box(0.085,0.42,0.13, at=(0,-0.4,0.02)) | bevel(all,0.02,segs=2)', M_WAF)
gteil('koerper', 'box(0.088,0.3,0.03, at=(0,-0.42,0.07)) | bevel(all,0.008)', M_AKZ)
gteil('griff', 'box(0.04,0.05,0.12, at=(0,-0.27,-0.09)) | rot(-15,0,0) | bevel(all,0.01)', M_DUN)
gteil('magazin', 'box(0.05,0.08,0.15, at=(0,-0.44,-0.11)) | bevel(all,0.01)', M_DUN)
gteil('magazinlicht', 'box(0.052,0.02,0.08, at=(0,-0.44,-0.1))', M_LEU)
gteil('vordergriff', 'box(0.04,0.04,0.09, at=(0,-0.62,-0.07)) | bevel(all,0.008)', M_DUN)
gteil('lauf', 'cyl(0.03,0.36,axis=y, at=(0,-0.78,0.02))', M_DUN)
gteil('mantel', 'box(0.075,0.18,0.08, at=(0,-0.68,0.02)) | bevel(all,0.015)', M_WAF)
for k in range(3):
    gteil('spule', 'cyl(0.04,0.018,axis=y, at=(0,%s,0.02))' % f(-0.8-0.045*k), M_LEU)
gteil('muendung', 'cyl(0.038,0.05,axis=y, at=(0,-0.97,0.02))', M_WAF)
gteil('muendung', 'cyl(0.02,0.052,axis=y, at=(0,-0.97,0.02))', M_LEU)
gteil('visierung', 'cyl(0.022,0.16,axis=y, at=(0,-0.38,0.12))', M_DUN)
gteil('visierung', 'cyl(0.018,0.01,axis=y, at=(0,-0.462,0.12))', M_LEU)
gteil('visierung', 'box(0.02,0.03,0.04, at=(0,-0.38,0.09))', M_DUN)

print('\n'.join(out))
