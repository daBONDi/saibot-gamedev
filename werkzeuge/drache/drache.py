"""Baut den Sturmdrachen als Sculta-Code (drache.sculta).
Aufruf: python3 drache.py > drache.sculta ; sculta eval --no-strict --scene --out x.glb --render x.png drache.sculta
Maßstab: 1 Einheit = 1 m, Z oben, vorne = -Y. Steht auf einem Felsen (Oberkante G)."""
import math, random, sys

random.seed(42)
MIT_FELS = '--ohne-fels' not in sys.argv     # python3 drache.py --ohne-fels → Drache steht auf dem Boden (für Spiele)
G = 1.8 if MIT_FELS else 0.0   # Höhe der Felsspitze (Drache steht darauf)
out = []
nr = [0]
def emit(s): out.append(s)
def name(p):
    nr[0] += 1; return '%s_%d' % (p, nr[0])
def f(v): return '%.3f' % v
def P(p): return '(%s,%s,%s)' % (f(p[0]), f(p[1]), f(p[2]))
def add(a, b): return (a[0]+b[0], a[1]+b[1], a[2]+b[2])
def sub(a, b): return (a[0]-b[0], a[1]-b[1], a[2]-b[2])
def mul(a, s): return (a[0]*s, a[1]*s, a[2]*s)
def lerp(a, b, t): return add(a, mul(sub(b, a), t))
def norm(a):
    l = math.sqrt(a[0]**2+a[1]**2+a[2]**2) or 1; return mul(a, 1/l)
def cross(a, b): return (a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0])
def dist(a, b): return math.sqrt(sum((x-y)**2 for x, y in zip(a, b)))
def g(p): return (p[0], p[1], p[2]+G)          # Drachen-Koordinate → Welt (auf dem Felsen)
def mx(p): return (-p[0], p[1], p[2])           # spiegeln links/rechts

def catmull(pts, n=60):
    """glatte Kurve durch Punkte, gleichmäßig nach Länge verteilt"""
    pp = [pts[0]] + pts + [pts[-1]]
    dicht = []
    for i in range(1, len(pp)-2):
        p0, p1, p2, p3 = pp[i-1], pp[i], pp[i+1], pp[i+2]
        for k in range(20):
            t = k/20
            dicht.append(tuple(0.5*((2*p1[j]) + (-p0[j]+p2[j])*t + (2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*t*t + (-p0[j]+3*p1[j]-3*p2[j]+p3[j])*t**3) for j in range(3)))
    dicht.append(pts[-1])
    L = [0]
    for i in range(1, len(dicht)): L.append(L[-1]+dist(dicht[i-1], dicht[i]))
    res = []
    for k in range(n):
        s = L[-1]*k/(n-1); i = 1
        while i < len(L)-1 and L[i] < s: i += 1
        t = (s-L[i-1])/((L[i]-L[i-1]) or 1)
        res.append(lerp(dicht[i-1], dicht[i], t))
    return res

def kreis(r, n=14, sy=1.0):
    return '[' + ','.join('(%s,%s)' % (f(r*math.cos(2*math.pi*i/n)), f(r*sy*math.sin(2*math.pi*i/n))) for i in range(n)) + ']'

def pfad(pts): return '[' + ','.join(P(p) for p in pts) + ']'

def rohr(pre, pts, r0, r1, mat, n=14, sy=1.0, kugeln=True):
    """verjüngtes Rohr entlang Punkten (Hals, Schwanz, Knochen)"""
    nm = name(pre)
    emit('%s = sweep(%s, %s, scale_end=%s) | %s | smooth(60)' % (nm, kreis(r0, n, sy), pfad(pts), f(max(r1/r0, 0.01)), mat))
    if kugeln:
        kugel(pre, pts[0], r0*0.98, mat)
        if r1 > 0.04: kugel(pre, pts[-1], r1*0.98, mat)
    return nm

def kugel(pre, p, r, mat, s=(1, 1, 1)):
    nm = name(pre)
    emit('%s = sphere(%s) | scale(%s,%s,%s) | move(%s,%s,%s) | %s | smooth(60)' % (nm, f(r), f(s[0]), f(s[1]), f(s[2]), f(p[0]), f(p[1]), f(p[2]), mat))
    return nm

def ei(pre, p, r, s, rotx, mat):
    nm = name(pre)
    emit('%s = sphere(%s) | scale(%s,%s,%s) | rot(%s,0,0) | move(%s,%s,%s) | %s | smooth(60)' % (nm, f(r), f(s[0]), f(s[1]), f(s[2]), f(rotx), f(p[0]), f(p[1]), f(p[2]), mat))

def stachel(pre, basis, richtung, laenge, r, mat, krumm=(0, 0, 0), n=8):
    """Kegel-Stachel/Kralle/Horn: gebogen, spitz"""
    d = norm(richtung)
    mitte = add(add(basis, mul(d, laenge*0.5)), mul(krumm, laenge*0.5))
    spitze = add(add(basis, mul(d, laenge)), mul(krumm, laenge*1.2))
    pts = catmull([basis, mitte, spitze], 8)
    nm = name(pre)
    emit('%s = sweep(%s, %s, scale_end=0.02) | %s' % (nm, kreis(r, n), pfad(pts), mat))

M_SCH = 'mat("schuppe", color=(0.17,0.17,0.2), roughness=0.55, metallic=0.15)'
M_BAU = 'mat("bauch", color=(0.3,0.28,0.27), roughness=0.6)'
M_HOR = 'mat("horn", color=(0.12,0.11,0.11), roughness=0.45)'
M_KRA = 'mat("kralle", color=(0.55,0.52,0.46), roughness=0.35)'
M_HAU = 'mat("haut", color=(0.13,0.12,0.15), roughness=0.7, double_sided=true)'
M_BLI = 'mat("blitz", color=(0.75,0.7,1.0), emissive=(1.4,1.1,3.2))'
M_AUG = 'mat("auge", color=(0.85,0.8,1.0), emissive=(2.0,1.7,3.5))'
M_FEL = 'mat("fels", color=(0.3,0.3,0.32), roughness=0.9)'

# ---------------- Felsen (spitzer Berggipfel) ----------------
if MIT_FELS:
    emit('berg = cone(3.0, 1.15, %s, segs=9, z0=0) | %s | flat()' % (f(G), M_FEL))
    emit('berg_top = sphere(1.25, segs=8) | scale(1,0.95,0.3) | move(0,0.35,%s) | %s | flat()' % (f(G-0.1), M_FEL))
    for i in range(16):
        a = i/16*2*math.pi + random.uniform(-0.2, 0.2)
        rr = random.uniform(1.3, 2.7)
        zs = max(0, G*(3.0-rr)/1.85) - 0.15
        raus = (math.cos(a), math.sin(a), 0)
        h = random.uniform(0.5, 1.4) * (0.6 if rr < 1.8 else 1)
        stachel('fels', (rr*math.cos(a), rr*math.sin(a), zs), add(mul(raus, random.uniform(0.2, 0.7)), (0, 0, 1)), h, random.uniform(0.25, 0.5), M_FEL + ' | flat()', n=5)
    for i in range(7):   # Geröll am Fuß
        a = random.uniform(0, 2*math.pi); rr = random.uniform(2.4, 2.9)
        nm = name('geroell')
        emit('%s = sphere(%s, segs=6) | scale(1.3,1,0.6) | rot(0,0,%s) | move(%s,%s,0.1) | %s | flat()' % (nm, f(random.uniform(0.25, 0.45)), f(random.uniform(0, 90)), f(rr*math.cos(a)), f(rr*math.sin(a)), M_FEL))

# ---------------- Körper ----------------
ei('koerper', g((0, 0.95, 2.05)), 0.78, (1, 1.05, 0.95), 25, M_SCH)        # Becken
ei('koerper', g((0, 0.35, 2.75)), 0.85, (1, 1.0, 1.15), 35, M_SCH)          # Bauch
ei('koerper', g((0, -0.2, 3.55)), 0.82, (1.05, 0.95, 1.05), 20, M_SCH)      # Brust
ei('koerper', g((0, -0.35, 4.15)), 0.6, (1.1, 0.95, 1.0), 10, M_SCH)        # Schultern

rumpf = catmull([g((0, 1.5, 1.95)), g((0, 0.9, 2.2)), g((0, 0.25, 2.85)), g((0, -0.25, 3.65)), g((0, -0.38, 4.3))], 30)
rohr('rumpf', rumpf, 0.74, 0.5, M_SCH, kugeln=False)
# Bauchplatten vorne (helle Querschilde)
bauchlinie = catmull([g((0, 0.75, 1.6)), g((0, -0.1, 2.3)), g((0, -0.75, 3.3)), g((0, -0.85, 4.1))], 9)
for i, p in enumerate(bauchlinie):
    ei('bauch', p, 0.45-0.01*i, (1.05, 0.28, 0.35), 50-6*i, M_BAU)

# ---------------- Hals (S-Kurve) ----------------
hals = catmull([g((0, -0.4, 4.1)), g((0, -0.85, 4.8)), g((0, -0.75, 5.5)), g((0, -1.05, 6.15)), g((0, -1.45, 6.5))], 30)
rohr('hals', hals, 0.5, 0.3, M_SCH)
# Bauchplatten am Hals
for i in range(1, len(hals)-2, 3):
    p = hals[i]; t = norm(sub(hals[i+1], hals[i-1]))
    vorne = norm(cross(t, (1, 0, 0)))
    if vorne[1] > 0: vorne = mul(vorne, -1)
    r = 0.5 - 0.2*i/len(hals)
    pp = add(p, mul(vorne, r*0.72))
    ang = math.degrees(math.atan2(t[2], -t[1]))
    ei('bauch', pp, r*0.85, (1.0, 0.25, 0.38), ang-90, M_BAU)

# ---------------- Kopf ----------------
def ell(w, h, c, n=16, flach=0.25):
    pts = []
    for i in range(n):
        a = 2*math.pi*i/n; y = math.sin(a)*h
        if y > 0: y *= (1-flach)
        pts.append('(%s,%s)' % (f(math.cos(a)*w), f(y+c)))
    return '[' + ','.join(pts) + ']'
KOPF = g((0, -1.95, 6.75))     # Mitte vom Kopf
KW = 12                         # Kopf nach oben geneigt (Grad)
K = [(-0.6, .30, .30, .05), (-0.35, .34, .30, .08), (-0.05, .27, .24, .03), (0.3, .2, .17, 0.0), (0.6, .14, .12, -0.02), (0.82, .07, .07, -0.02)]
emit('kopf = loft([%s]) | rot(%s,0,0) | move(%s,%s,%s) | %s | smooth(50)' % (','.join('(%s,%s)' % (z, ell(w, h, c)) for z, w, h, c in K), 90+KW, *map(f, KOPF), M_SCH))
J = [(-0.45, .24, .1, -0.14), (-0.1, .2, .085, -0.2), (0.3, .14, .065, -0.2), (0.68, .07, .045, -0.17)]
emit('kiefer = loft([%s]) | rot(%s,0,0) | move(%s,%s,%s) | %s | smooth(50)' % (','.join('(%s,%s)' % (z, ell(w, h, c, flach=0)) for z, w, h, c in J), 90+KW+14, *map(f, KOPF), M_SCH))
def kp(lx, ly, lz, extra=0):
    """Punkt im Kopf-Koordinatensystem (lz vorne, ly oben) → Welt"""
    a = math.radians(90+KW+extra)
    # rot um X: (x, y, z) -> (x, y cos - z sin, y sin + z cos)
    return add(KOPF, (lx, ly*math.cos(a)-lz*math.sin(a), ly*math.sin(a)+lz*math.cos(a)))
def kd(lx, ly, lz, extra=0):
    a = math.radians(90+KW+extra)
    return (lx, ly*math.cos(a)-lz*math.sin(a), ly*math.sin(a)+lz*math.cos(a))
# Augen (leuchtend) + Brauenwülste
for s in (1, -1):
    kugel('auge', kp(s*0.24, 0.14, -0.12), 0.055, M_AUG, (1.0, 1.0, 0.6))
    ei('braue', kp(s*0.22, 0.24, -0.15), 0.12, (0.7, 1.4, 0.45), 90+KW, M_SCH)
    kugel('nuester', kp(s*0.045, 0.04, 0.8), 0.022, M_HOR)
    # Hörner: groß, nach hinten geschwungen
    stachel('horn', kp(s*0.2, 0.22, -0.45), add(kd(0, 0.35, -1), (s*0.25, 0, 0)), 1.25, 0.1, M_HOR, krumm=kd(0, 0.5, 0.2))
    stachel('horn', kp(s*0.27, 0.12, -0.5), add(kd(0, 0.1, -1), (s*0.5, 0, 0)), 0.8, 0.065, M_HOR, krumm=kd(0, 0.45, 0))
    # Kragen-Stacheln an der Wange/Kiefer
    for k in range(4):
        stachel('kragen', kp(s*0.27, -0.05-0.07*k, -0.4+0.05*k), add(kd(0, -0.2-0.2*k, -1), (s*0.55, 0, 0)), 0.55-0.08*k, 0.04, M_HOR, krumm=kd(0, 0.2, 0))
    # Zähne oben und unten
    for k in range(7):
        z = 0.72-0.13*k
        stachel('zahn', kp(s*(0.06+0.022*k), -0.04, z), kd(0, -1, 0.1), 0.07+0.01*(k == 1), 0.016, M_KRA)
        stachel('zahn', kp(s*(0.05+0.02*k), -0.11, z-0.03, 14), kd(0, 1, 0.1, 14), 0.06, 0.014, M_KRA)
# Stacheln oben auf dem Schädel (Mitte)
for k in range(4):
    stachel('kamm', kp(0, 0.24-0.02*k, -0.25-0.15*k), kd(0, 0.6, -1), 0.3+0.06*k, 0.04, M_HOR)

# ---------------- Rückenstacheln (Hals + Rücken) ----------------
for i in range(2, len(hals)-1, 2):
    p = hals[i]; t = norm(sub(hals[i+1], hals[i-1]))
    hinten = norm(cross((1, 0, 0), t))
    if hinten[1] < 0: hinten = mul(hinten, -1)
    r = 0.5-0.2*i/len(hals)
    stachel('ruecken', add(p, mul(hinten, r*0.85)), add(hinten, mul(t, -0.6)), 0.28+0.15*(1-i/len(hals)), 0.05, M_HOR)
ruecken = catmull([g((0, 0.25, 4.5)), g((0, 0.75, 3.6)), g((0, 1.3, 2.8)), g((0, 1.7, 2.15))], 9)
for i, p in enumerate(ruecken):
    stachel('ruecken', p, (0, 1, 0.55), 0.45+0.1*math.sin(i/8*math.pi), 0.07, M_HOR, krumm=(0, 0.3, -0.2))

# ---------------- Hinterbeine ----------------
for s in (1, -1):
    H = g((s*0.6, 1.0, 2.0)); KN = g((s*0.78, 0.15, 1.35)); FE = g((s*0.75, 0.85, 0.45)); FU = g((s*0.72, 0.55, 0.12))
    ei('bein', lerp(H, KN, 0.4), 0.42, (0.85, 1.25, 0.9), -45, M_SCH)   # dicker Oberschenkel
    rohr('bein', [H, lerp(H, KN, 0.5), KN], 0.36, 0.22, M_SCH)
    rohr('bein', [KN, lerp(KN, FE, 0.5), FE], 0.21, 0.13, M_SCH)
    rohr('bein', [FE, FU], 0.13, 0.11, M_SCH)
    stachel('sporn', add(FE, (0, 0.1, 0)), (0, 1, -0.3), 0.25, 0.05, M_HOR)
    for k, w in enumerate((-0.35, 0, 0.35)):
        zeh_end = add(FU, (math.sin(w)*0.45+s*0.03, -math.cos(w)*0.45, -0.03))
        rohr('zeh', [FU, lerp(FU, zeh_end, 0.5), zeh_end], 0.07, 0.05, M_SCH)
        stachel('kralle', zeh_end, (math.sin(w), -math.cos(w), -0.8), 0.2, 0.04, M_KRA, krumm=(0, 0, -0.6))

# ---------------- Vorderbeine (Arme mit Klauen, eins erhoben) ----------------
for s, hoch in ((1, 0.6), (-1, 0.0)):
    SH = g((s*0.55, -0.55, 3.75)); EL = g((s*0.85, -0.75, 2.95+hoch*0.3)); HA = g((s*0.7, -1.3, 3.1+hoch))
    rohr('arm', [SH, lerp(SH, EL, 0.5), EL], 0.22, 0.15, M_SCH)
    rohr('arm', [EL, lerp(EL, HA, 0.5), HA], 0.15, 0.1, M_SCH)
    kugel('hand', HA, 0.13, M_SCH, (1, 1.2, 0.8))
    for k, w in enumerate((-0.5, -0.15, 0.2, 0.55)):
        fin = add(HA, (math.sin(w)*0.3, -0.25, -0.12-0.04*abs(w)))
        rohr('finger', [HA, fin], 0.05, 0.035, M_SCH)
        stachel('kralle', fin, (math.sin(w)*0.4, -0.6, -1), 0.2, 0.035, M_KRA, krumm=(0, 0.4, 0))

# ---------------- Schwanz (hängt vom Felsen und ringelt sich unten herum) ----------------
if not MIT_FELS:   # Schwanz liegt am Boden und ringelt sich um die Füße
    schwanz = catmull([g((0, 1.55, 1.85)), g((0.25, 2.35, 1.2)), (0.7, 3.0, 0.5), (1.6, 3.4, 0.24), (2.7, 2.6, 0.2), (3.1, 0.9, 0.18),
                       (2.7, -0.7, 0.17), (1.5, -1.7, 0.16), (0.1, -2.0, 0.16), (-1.1, -1.6, 0.18), (-1.5, -0.8, 0.3)], 80)
else: schwanz = catmull([g((0, 1.55, 1.85)), g((0.25, 2.35, 1.35)), (1.0, 3.0, 2.3), (2.2, 3.0, 1.2), (3.3, 1.6, 0.45), (3.4, -0.6, 0.32),
                   (2.4, -2.6, 0.28), (0.6, -3.6, 0.26), (-1.2, -3.3, 0.24), (-1.9, -2.2, 0.35), (-1.3, -1.8, 0.5)], 80)
rohr('schwanz', schwanz, 0.42, 0.03, M_SCH, kugeln=False)
kugel('schwanz', schwanz[0], 0.41, M_SCH)
for i in range(1, len(schwanz)-3, 3):
    p = schwanz[i]; t = norm(sub(schwanz[i+1], schwanz[i-1]))
    seite = norm(cross(t, (0, 0, 1)))
    oben = norm(cross(seite, t))
    if oben[2] < 0: oben = mul(oben, -1)
    r = 0.42*(1-0.93*i/len(schwanz))
    stachel('schwanzst', add(p, mul(oben, r*0.85)), add(oben, mul(t, 0.7)), 0.15+1.4*r, 0.12*r+0.012, M_HOR)
    # seitliche Dornen hinten am Schwanz (wie im Bild)
    if i > 40:
        for sd in (1, -1):
            stachel('schwanzst', add(p, mul(seite, sd*r*0.8)), add(mul(seite, sd), mul(t, 0.8)), 0.12+0.9*r, 0.08*r+0.01, M_HOR)
# Schwanzklinge am Ende
e = schwanz[-1]; t = norm(sub(schwanz[-1], schwanz[-4]))
for sd in (1, -1):
    seite = norm(cross(t, (0, 0, 1)))
    stachel('klinge', e, add(mul(t, 1), mul(seite, sd*0.6)), 0.4, 0.05, M_HOR)
stachel('klinge', e, t, 0.45, 0.045, M_HOR)

# ---------------- Flügel ----------------
def fluegel(s):
    S = g((s*0.55, -0.2, 4.25)); EL = g((s*1.7, 0.45, 5.5)); W = g((s*2.8, -0.1, 7.5))
    tips = [g((s*3.4, -0.9, 10.2)), g((s*5.6, 0.0, 9.3)), g((s*7.2, 0.6, 7.1)), g((s*6.9, 1.0, 4.6)), g((s*5.3, 1.25, 2.7))]
    wurzel = g((s*0.55, 1.1, 2.4))       # Hinterkante am Körper
    rohr('arm', [S, lerp(S, EL, 0.5), EL], 0.2, 0.15, M_SCH)
    rohr('arm', [EL, lerp(EL, W, 0.5), W], 0.15, 0.11, M_SCH)
    kugel('gelenk', W, 0.15, M_SCH)
    stachel('daumen', W, add((s*0.1, -1, 0.4), (0, 0, 0)), 0.45, 0.06, M_KRA, krumm=(0, 0, -0.4))
    stachel('ellbogen', EL, (s*0.2, 0.7, -0.5), 0.5, 0.07, M_HOR)
    # Finger (leicht gebogen) + kleine Krallen an den Spitzen
    fingerpfade = []
    for k, T in enumerate(tips):
        m = lerp(W, T, 0.5); m = add(m, (0, 0.25+0.05*k, 0))
        pts = catmull([W, m, T], 14)
        fingerpfade.append(pts)
        rohr('finger', pts, 0.085-0.006*k, 0.022, M_SCH, kugeln=False)
        stachel('fspitze', T, sub(T, m), 0.28, 0.025, M_HOR)
    # Flughäute: zwischen den Fingern + letzter Finger→Körper, Hinterkante bogenförmig eingebuchtet
    def flaeche(A, B, tief, wellen):
        """A, B = Punktlisten (Wurzel→Spitze), Gitter mit eingebuchteter Hinterkante; gibt Gitterfunktion zurück"""
        n = len(A); m = 8
        def punkt(i, j):
            u = j/(m-1); a = A[i]; b = B[i]
            p = lerp(a, b, u)
            v = i/(n-1)
            einb = tief*math.sin(math.pi*u)*(v**1.5)     # Einbuchtung zur Wurzel hin
            p = lerp(p, W, einb)
            beul = 0.25*math.sin(math.pi*u)*math.sin(math.pi*v)  # leicht gebläht nach hinten
            return add(p, (0, beul, 0))
        return punkt, n, m
    paare = [(fingerpfade[k], fingerpfade[k+1], 0.28) for k in range(len(fingerpfade)-1)]
    # vorderes Segel: Schulter→Ellbogen→Handgelenk→erster Finger (Propatagium)
    vorne_A = catmull([S, lerp(S, W, 0.5), W], 14)
    vorne_B = catmull([S, EL, W], 14)
    # hinteres Segel: letzter Finger → Körperseite
    koerperkante = catmull([W, lerp(W, wurzel, 0.4), lerp(W, wurzel, 0.75), wurzel], 14)
    paare.append((fingerpfade[-1], koerperkante, 0.22))
    for A, B, tief in paare:
        punkt, n, m = flaeche(A, B, tief, 0)
        rows = [[punkt(i, j) for j in range(m)] for i in range(n)]
        nm = name('haut')
        emit('%s = sheet([%s], t=0.03) | %s | smooth(70)' % (nm, ','.join(pfad(r) for r in rows), M_HAU))
        # Blitz-Adern auf der Haut (beide Seiten), verzweigt im Zickzack
        for seite in (1, -1):
            ast_start = [(0.25, 0.5, 0.9, 3)]
            while ast_start:
                v0, u0, laenge, tiefe = ast_start.pop()
                pts = []; v, u = v0, u0
                schritte = int(5+laenge*6)
                for k in range(schritte):
                    i = min(n-1, max(0, int(v*(n-1)))); j = min(m-1, max(0, int(round(u*(m-1)))))
                    # genaue Position (bilinear)
                    fi = v*(n-1); fj = u*(m-1); i0 = min(int(fi), n-2); j0 = min(int(fj), m-2)
                    di, dj = fi-i0, fj-j0
                    pa = lerp(rows[i0][j0], rows[i0][j0+1], dj); pb = lerp(rows[i0+1][j0], rows[i0+1][j0+1], dj)
                    p = lerp(pa, pb, di)
                    nrm = norm(cross(sub(rows[i0+1][j0], rows[i0][j0]), sub(rows[i0][j0+1], rows[i0][j0])))
                    pts.append(add(p, mul(nrm, 0.03*seite)))
                    v += laenge/schritte*0.9 + random.uniform(-0.01, 0.02)
                    u += random.uniform(-0.09, 0.09)
                    u = min(0.95, max(0.05, u))
                    if v > 0.97: break
                    if tiefe > 0 and random.random() < 0.22:
                        ast_start.append((v, min(0.9, max(0.1, u+random.choice((-0.15, 0.15)))), laenge*0.45, tiefe-1))
                gef = []
                for q in pts:
                    if not gef or dist(gef[-1], q) > 0.18: gef.append(q)
                pts = gef
                if len(pts) >= 2:
                    nm = name('blitz')
                    emit('%s = tube(%s, r=%s) | %s' % (nm, pfad(pts), f(0.025 if tiefe == 3 else 0.015), M_BLI))
    punkt, n, m = flaeche(vorne_A, vorne_B, 0.0, 0)
    rows = [[punkt(i, j) for j in range(m)] for i in range(n)]
    nm = name('haut')
    emit('%s = sheet([%s], t=0.03) | %s | smooth(70)' % (nm, ','.join(pfad(r) for r in rows), M_HAU))

fluegel(1)
fluegel(-1)
print('\n'.join(out))
