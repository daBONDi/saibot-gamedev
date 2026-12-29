"""Detaillierte Minen-Lore. Aufruf: bash bauen.sh ziel.glb   |   1 Einheit = 1 m, Z oben, vorne = -Y (Länge in Y)."""
import math, random, sys
OHNE = '--ohne-schienen' in sys.argv
random.seed(7)
out, nr = [], [0]
def M(n, c, me=0.0, r=0.8, extra=''): return 'mat("%s", color=(%s,%s,%s), metallic=%s, roughness=%s%s)' % (n, *c, me, r, extra)
BLECH = M('blech', (0.42,0.34,0.3), 0.55, 0.6) + ' | flat()'
EISEN = M('eisen', (0.16,0.16,0.17), 0.7, 0.5) + ' | smooth(35)'
BLANK = M('blank', (0.45,0.46,0.48), 0.9, 0.35) + ' | smooth(35)'
HOLZ = M('holz', (0.5,0.38,0.27), 0.05, 0.9) + ' | flat()'
FELS = M('fels', (0.11,0.095,0.1), 0.0, 1.0) + ' | flat()'
def add(pre, form, mat):
    nr[0] += 1; out.append('%s_%d = %s | %s' % (pre, nr[0], form, mat))
def P(p): return '(%.4f,%.4f,%.4f)' % tuple(p)
def stab(pre, pts, r, mat): add(pre, 'tube([%s], r=%.4f)' % (','.join(map(P, pts)), r), mat)
def kasten(pre, s, p, mat, bev=0.008): add(pre, 'box(%.4f,%.4f,%.4f) | bevel(all,%.4f) | move%s' % (*s, bev, P(p)), mat)
def niete(p, r=0.017): add('niete', 'sphere(%.3f, segs=10) | move%s' % (r, P(p)), BLANK)
def quer(pre, profil, x, y, z, seite, mat, segs=28):   # Drehkörper um die X-Achse, Profil (radius, weg nach außen)
    add(pre, 'revolve([%s], segs=%d) | rot(0,%d,0) | move%s' % (','.join('(%.4f,%.4f)' % q for q in profil), segs, 90*seite, P((x,y,z))), mat)

# ---------- Gleis ----------
if not OHNE:
    for i in range(8):
        y = -0.91 + i*0.26
        kasten('schwelle', (1.02, 0.14, 0.075), (random.uniform(-0.02,0.02), y, 0.0375), HOLZ, 0.012)
        for s in (-1, 1):
            kasten('platte', (0.13, 0.1, 0.014), (s*0.35, y, 0.082), EISEN, 0.003)
            for t in (-1, 1): niete((s*0.35 + t*0.048, y, 0.092), 0.012)
    for s in (-1, 1):
        for b, h, z in ((0.085, 0.022, 0.1), (0.022, 0.06, 0.135), (0.05, 0.035, 0.175)):
            kasten('schiene', (b, 2.05, h), (s*0.35, 0, z), BLANK if z > 0.16 else EISEN, 0.005)

# ---------- Räder, Achsen, Lager ----------
RZ, RY = 0.375, 0.36
for y in (-RY, RY):
    stab('achse', [(-0.47, y, RZ), (0.47, y, RZ)], 0.033, EISEN)
    for s in (-1, 1):
        quer('rad', [(0,-0.04),(0.215,-0.04),(0.215,-0.022),(0.185,-0.016),(0.183,0.045),(0.155,0.045),(0.145,0.02),(0.07,0.018),(0.062,0.055),(0,0.055)], s*0.352, y, RZ, s, EISEN, 36)
        for k in range(6):
            a = k*math.pi/3
            stab('speiche', [(s*0.378, y+0.055*math.cos(a), RZ+0.055*math.sin(a)), (s*0.378, y+0.155*math.cos(a), RZ+0.155*math.sin(a))], 0.018, EISEN)
        quer('nabe', [(0,0),(0.045,0),(0.045,0.035),(0.028,0.05),(0,0.05)], s*0.405, y, RZ, s, BLANK, 8)
        kasten('lager', (0.07, 0.15, 0.1), (s*0.255, y, RZ+0.015), EISEN, 0.014)
        for t in (-1, 1): niete((s*0.292, y+t*0.05, RZ+0.05))

# ---------- Rahmen, Federn, Puffer, Kupplung ----------
for s in (-1, 1):
    kasten('traeger', (0.085, 1.16, 0.095), (s*0.2, 0, 0.485), HOLZ, 0.01)
    for y in (-0.5, -0.17, 0.17, 0.5): niete((s*0.245, y, 0.485))
for y in (-0.56, 0.56):
    kasten('bohle', (0.66, 0.085, 0.12), (0, y, 0.485), HOLZ, 0.012)
    s = 1 if y > 0 else -1
    for x in (-0.23, 0.23):
        stab('pufferstange', [(x, y, 0.485), (x, y+s*0.13, 0.485)], 0.025, BLANK)
        for k in range(4): add('feder', 'torus(0.033,0.009) | rot(90,0,0) | move%s' % P((x, y+s*(0.055+k*0.018), 0.485)), EISEN)
        add('puffer', 'cyl(0.065,0.035,segs=24) | bevel(all,0.008) | rot(90,0,0) | move%s' % P((x, y+s*0.145, 0.485)), EISEN)
    add('oese', 'torus(0.035,0.011) | rot(0,90,0) | move%s' % P((0, y+s*0.075, 0.47)), EISEN)
    add('glied', 'torus(0.035,0.011) | move%s' % P((0, y+s*0.13, 0.455)), EISEN)

# ---------- Wanne ----------
Z0, Z1 = 0.545, 1.12
U, O = (0.29, 0.47), (0.49, 0.68)      # halbe Breite, halbe Länge: unten / oben
def mass(t): return (U[0]+(O[0]-U[0])*t, U[1]+(O[1]-U[1])*t, Z0+(Z1-Z0)*t)
def ecken(w, l): return [(-w,-l),(w,-l),(w,l),(-w,l)]
def schale(z0, a, z1, b): return 'loft([(%.4f,[%s]),(%.4f,[%s])])' % (z0, ','.join('(%.4f,%.4f)' % p for p in ecken(*a)), z1, ','.join('(%.4f,%.4f)' % p for p in ecken(*b)))
out.append('wanne_1 = cut(%s, %s) | %s' % (schale(Z0, U, Z1, O), schale(Z0+0.035, (U[0]-0.02, U[1]-0.02), Z1+0.03, (O[0]-0.022, O[1]-0.022)), BLECH))
def ecke(i, t, d=0.0):
    w, l, z = mass(t); x, y = ecken(w+d, l+d)[i % 4]; return (x, y, z)
for t, r, m in ((1.0, 0.036, EISEN), (0.03, 0.022, EISEN), (0.55, 0.014, EISEN)):
    for i in range(4):
        a, b = ecke(i, t, 0.006), ecke(i+1, t, 0.006)
        stab('rand', [a, b], r, m)
        for k in range(1, 8):
            f = k/8; p = [a[j]+(b[j]-a[j])*f for j in range(3)]
            n = ((0,-1),(1,0),(0,1),(-1,0))[i]
            niete((p[0]+n[0]*r*0.8, p[1]+n[1]*r*0.8, p[2]+(0.012 if t == 1 else 0)))
for i in range(4):
    stab('kante', [ecke(i, 0, 0.006), ecke(i, 1, 0.006)], 0.028, EISEN)
    add('knauf', 'sphere(0.05, segs=16) | move%s' % P(ecke(i, 1, 0.006)), EISEN)
for s in (-1, 1):                       # Verstärkungsbänder an den Längsseiten
    for f in (-0.33, 0.33):
        pts = []
        for t in (0.02, 0.98):
            w, l, z = mass(t); pts.append((s*(w+0.008), f*l/0.57*0.75, z))
        stab('band', pts, 0.022, EISEN)
        for k in range(1, 6):
            t = k/6; w, l, z = mass(t); niete((s*(w+0.03), f*l/0.57*0.75, z))

# ---------- Ladung ----------
# Unterbau: die Wanne ist bis oben voll, darauf ein flacher Berg – so schwebt kein Brocken
def lage(z, f=1.0):
    w, l, _ = mass((min(z, Z1-0.08)-Z0)/(Z1-Z0))
    return '(%.4f,[%s])' % (z, ','.join('(%.4f,%.4f)' % p for p in ecken((w-0.025)*f, (l-0.025)*f)))
out.append('haufen_1 = loft([%s]) | %s' % (','.join([lage(Z0+0.02), lage(1.04), lage(1.08, 0.78), lage(1.12, 0.45)]), FELS))
for k in range(150):
    t = random.uniform(0.6, 0.95); w, l, z = mass(t)
    x, y = random.uniform(-w+0.1, w-0.1), random.uniform(-l+0.1, l-0.1)
    hoch = 0.13*max(0, 1-(x/w)**2)*max(0, 1-(y/l)**2)
    add('brocken', 'sphere(%.3f, segs=%d) | scale(%.2f,%.2f,%.2f) | rot(%d,%d,%d) | move%s' % (random.uniform(0.055,0.11), random.choice((5,6,7)), random.uniform(0.8,1.3), random.uniform(0.8,1.3), random.uniform(0.6,0.95), random.randint(0,360), random.randint(0,360), random.randint(0,360), P((x, y, 1.015+hoch*0.8+random.uniform(-0.02,0.012)))), FELS)
def kristall(farbe, c, x, y, z, r, h):
    mat = M(farbe, c, 0.2, 0.15, ', emissive=(%s,%s,%s)' % tuple(round(v*0.35,3) for v in c)) + ' | flat()'
    for k, (dx, dy, f) in enumerate(((0,0,1.0),(0.8,0.4,0.62),(-0.6,0.7,0.5),(-0.4,-0.8,0.55))):
        add(farbe, 'revolve([(0,0),(%.4f,%.4f),(%.4f,%.4f),(0,%.4f)], segs=6) | rot(%.1f,%.1f,%d) | move%s' % (r*f*0.75, h*f*0.08, r*f, h*f*0.68, h*f, -dy*32+random.uniform(-6,6), dx*32+random.uniform(-6,6), random.randint(0,60), P((x+dx*r*1.5, y+dy*r*1.5, z))), mat)
kristall('lila', (0.55,0.2,0.95), 0.03, 0.05, 1.11, 0.07, 0.3)
kristall('cyan', (0.1,0.7,0.95), -0.2, 0.3, 1.08, 0.055, 0.23)
kristall('gruen', (0.1,0.85,0.35), 0.2, -0.26, 1.08, 0.058, 0.24)
kristall('rot', (0.9,0.07,0.18), 0.17, 0.33, 1.07, 0.045, 0.18)
kristall('gold', (1.0,0.68,0.08), -0.19, -0.27, 1.08, 0.05, 0.19)

# ---------- Laterne vorne und Spitzhacke an der Seite ----------
stab('haken', [(0, -0.69, 1.11), (0, -0.74, 1.24), (0, -0.83, 1.24), (0, -0.85, 1.19)], 0.014, EISEN)
add('laternendach', 'cone(0.085,0.02,0.055,z0=0) | move(0,-0.85,1.13)', EISEN)
add('laternenlicht', 'cyl(0.048,0.11,segs=12,z0=0) | move(0,-0.85,1.02)', M('licht', (1.0,0.82,0.4), 0.0, 0.3, ', emissive=(1.0,0.65,0.2)') + ' | smooth(40)')
for k in range(4):
    a = math.pi/4 + k*math.pi/2; x, y = 0.058*math.cos(a), -0.85+0.058*math.sin(a)
    stab('gitter', [(x, y, 1.015), (x, y, 1.14)], 0.007, EISEN)
add('laternenboden', 'cyl(0.072,0.025,segs=20,z0=0) | move(0,-0.85,0.995)', EISEN)
stab('stiel', [(0.355, 0.115, 0.555), (0.5, 0.22, 0.975)], 0.025, HOLZ)   # gerade, liegt an der Wanne, bis zum Boden
stab('halter', [(0.41, 0.18, 0.925), (0.53, 0.18, 0.925), (0.535, 0.18, 0.965)], 0.014, EISEN)
stab('hacke', [(0.5, 0.0, 0.93), (0.502, 0.1, 0.985), (0.502, 0.22, 0.975), (0.502, 0.34, 0.945), (0.5, 0.43, 0.86)], 0.022, BLANK)
kasten('hackenkopf', (0.07, 0.085, 0.07), (0.5, 0.22, 0.975), EISEN)
if OHNE: out = [z + ' | move(0,0,-0.16)' for z in out]   # Räder stehen auf dem Boden
print('\n'.join(out))
