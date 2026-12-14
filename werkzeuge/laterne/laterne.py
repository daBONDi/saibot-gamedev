"""Baut eine klassische schwarze Sechseck-Laterne auf einem Mast (nach Kind-Screenshot 2026-12-14).
Aufruf: python3 laterne.py [--hoehe 3.2] > laterne.sculta ; sculta eval --no-strict --scene --out roh.glb laterne.sculta
Maßstab: 1 Einheit = 1 m, Z oben. Gebaut wird in "Foto-Zentimetern" (Gartenlampe 120 cm hoch),
dann alles mit S = hoehe/1.2 vergrößert. Straßenlaterne: --hoehe 3.2
Sechsecke: Sculta legt bei segs=6 eine Ecke auf Winkel 0° → Ecken bei 0,60,120… Grad."""
import math, sys

H = 1.2
if '--hoehe' in sys.argv: H = float(sys.argv[sys.argv.index('--hoehe') + 1])
S = H / 120.0            # 1 Foto-cm → Meter
out = []
nr = [0]
def emit(s): out.append(s)
def name(p):
    nr[0] += 1; return '%s_%d' % (p, nr[0])
def f(v): return '%.5f' % (v * S)
def P(p): return '(%s,%s,%s)' % (f(p[0]), f(p[1]), f(p[2]))

M_EISEN = 'mat("eisen", color=(0.035,0.035,0.035), metallic=0.6, roughness=0.45) | smooth(40)'
M_EISEN_FLACH = 'mat("eisen", color=(0.035,0.035,0.035), metallic=0.6, roughness=0.45) | flat()'
M_GLAS = 'mat("glas", color=(0.85,0.9,0.92,0.22), alpha=0.22, roughness=0.05, double_sided=true) | flat()'
M_BIRNE = 'mat("birne", color=(1.0,0.82,0.5,0.55), alpha=0.55, roughness=0.1, emissive=(1.0,0.62,0.22), double_sided=true) | smooth(60)'
M_DRAHT = 'mat("gluehdraht", color=(1.0,0.75,0.3), emissive=(1.0,0.7,0.25)) | smooth(60)'
M_FASSUNG = 'mat("fassung", color=(0.12,0.11,0.1), metallic=0.5, roughness=0.5) | smooth(40)'

def rev(pre, profil, mat, segs=6):
    """Drehkörper; segs=6 = Sechseck. profil = [(radius, hoehe), ...] in Foto-cm"""
    nm = name(pre)
    emit('%s = revolve([%s], segs=%d) | %s' % (nm, ','.join('(%s,%s)' % (f(r), f(z)) for r, z in profil), segs, mat)); return nm
def stab(pre, a, b, r, mat):
    nm = name(pre)
    emit('%s = tube([%s,%s], r=%s) | %s' % (nm, P(a), P(b), f(r), mat)); return nm
def kugel(pre, p, r, mat, sz=1.0):
    nm = name(pre)
    emit('%s = sphere(%s) | scale(1,1,%.3f) | move%s | %s' % (nm, f(r), sz, P(p), mat)); return nm
def ecke(r, k, z):
    w = math.radians(60 * k); return (r * math.cos(w), r * math.sin(w), z)

# ===================== SOCKEL (sechseckiger Fuß) =====================
rev('sockel', [(0, 0), (9.6, 0), (9.6, 1.2), (9.0, 1.6), (8.6, 2.0), (6.8, 3.2), (5.6, 4.4),
               (4.6, 6.0), (4.1, 8.0), (3.9, 10.5), (4.4, 11.0), (4.4, 12.0), (3.5, 12.6),
               (3.0, 13.0), (0, 13.0)], M_EISEN_FLACH)
# Rippen an den Ecken des Fußes (wie gegossen)
RIPPE = [(8.7, 1.9), (6.9, 3.1), (5.7, 4.3), (4.7, 5.9), (4.2, 8.0), (4.0, 10.3)]
for k in range(6):
    nm = name('rippe')
    emit('%s = tube([%s], r=%s) | %s' % (nm, ','.join(P(ecke(r, k, z)) for r, z in RIPPE), f(0.4), M_EISEN))
# Schraubenköpfe unten
for k in range(6):
    w = math.radians(60 * k + 30)
    kugel('schraube', (7.2 * math.cos(w), 7.2 * math.sin(w), 1.7), 0.45, M_EISEN, 0.5)

# ===================== MAST =====================
MAST_R = 1.85
emit('%s = cyl(%s, %s, segs=28, z0=%s) | %s' % (name('mast'), f(MAST_R), f(84.0 - 12.6), f(12.6), M_EISEN))
# Ring unten am Mast, Naht in der Mitte (wie auf dem Foto), Kragen oben
rev('ring', [(0, 12.6), (2.5, 12.6), (2.5, 14.2), (2.0, 14.8), (0, 14.8)], M_EISEN, 28)
rev('naht', [(0, 45.6), (2.05, 45.6), (2.05, 46.4), (0, 46.4)], M_EISEN, 28)
rev('kragen', [(0, 82.0), (2.0, 82.0), (2.6, 83.4), (3.2, 84.0), (3.2, 85.0), (0, 85.0)], M_EISEN, 28)

# ===================== LATERNE =====================
Z0 = 85.0        # Unterkante Laterne
rev('boden', [(0, Z0), (3.3, Z0), (4.6, Z0 + 1.2), (5.6, Z0 + 2.2), (5.9, Z0 + 2.6), (5.9, Z0 + 3.5),
              (0, Z0 + 3.5)], M_EISEN_FLACH)
GU, GO = Z0 + 3.5, Z0 + 17.5    # Glas unten / oben
RU, RO = 5.4, 7.6               # Eck-Radius unten / oben (nach oben breiter wie auf dem Foto)
# Glasscheiben: dünner, offener Sechseck-Mantel
rev('glas', [(RU - 0.3, GU), (RU - 0.1, GU), (RO - 0.1, GO), (RO - 0.3, GO)], M_GLAS)
# Eckstangen + Rahmen oben/unten
for k in range(6):
    stab('stange', ecke(RU, k, GU), ecke(RO, k, GO), 0.38, M_EISEN)
    stab('rahmen_u', ecke(RU, k, GU + 0.2), ecke(RU, k + 1, GU + 0.2), 0.3, M_EISEN)
    stab('rahmen_o', ecke(RO, k, GO - 0.2), ecke(RO, k + 1, GO - 0.2), 0.32, M_EISEN)
    kugel('knoten', ecke(RO, k, GO - 0.2), 0.5, M_EISEN)

# Fassung + Glühbirne (Edison-Birne mit leuchtendem Draht)
rev('fassung', [(0, GU), (1.3, GU), (1.3, GU + 2.8), (1.1, GU + 3.2), (0, GU + 3.2)], M_FASSUNG, 20)
BZ = GU + 3.2
rev('birne', [(0, BZ), (1.0, BZ), (1.6, BZ + 1.2), (2.3, BZ + 3.2), (2.4, BZ + 5.0), (2.1, BZ + 6.6),
              (1.4, BZ + 7.7), (0.6, BZ + 8.2), (0, BZ + 8.3)], M_BIRNE, 28)
# Glühdraht: zwei Haltedrähte + leuchtende Zickzack-Schleife
stab('draht', (-0.4, 0, BZ + 0.4), (-0.4, 0, BZ + 3.8), 0.07, M_DRAHT)
stab('draht', (0.4, 0, BZ + 0.4), (0.4, 0, BZ + 3.8), 0.07, M_DRAHT)
zz = [(-0.4 + 0.8 * i / 6, 0, BZ + (3.8 if i % 2 == 0 else 5.6)) for i in range(7)]
for a, b in zip(zz, zz[1:]):
    stab('draht', a, b, 0.09, M_DRAHT)

# ===================== DACH =====================
D = GO
rev('dach', [(0, D - 0.4), (RO + 0.6, D - 0.4), (RO + 1.6, D + 0.2), (RO + 1.7, D + 0.8),   # Krempe
             (RO + 0.4, D + 1.0), (6.0, D + 2.4), (4.2, D + 4.4), (3.0, D + 6.0),           # Schräge
             (2.6, D + 6.4), (2.6, D + 7.2), (0, D + 7.2)], M_EISEN_FLACH)
# Grate auf den Dachkanten
for k in range(6):
    stab('grat', ecke(RO + 1.0, k, D + 1.1), ecke(2.9, k, D + 6.1), 0.28, M_EISEN)
# Haube, Hals, Knauf und Spitze
rev('haube', [(0, D + 7.2), (3.0, D + 7.2), (3.2, D + 7.8), (2.2, D + 8.6), (1.6, D + 9.4),
              (1.2, D + 9.6), (0, D + 9.6)], M_EISEN_FLACH)
rev('hals', [(0, D + 9.6), (0.7, D + 9.6), (0.6, D + 10.6), (0, D + 10.6)], M_EISEN, 20)
kugel('knauf', (0, 0, D + 11.7), 1.3, M_EISEN, 1.1)
rev('spitze', [(0, D + 12.8), (0.55, D + 12.8), (0.15, D + 15.0), (0, D + 15.2)], M_EISEN, 16)

print('\n'.join(out))
