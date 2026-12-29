"""Viereckiges Wasserglas mit Stiel, Wasser, Eis, Zitrone und Strohhalm (Kind-Wunsch 2026-12-29).
Aufruf: python3 wasserglas.py > glas.sculta   (bauen.sh macht alles)
Maßstab: 1 Einheit = 1 m, Z oben, vorne = -Y. Gebaut wird in Zentimetern.
Alle Glasmaße sind "halbe Breite" von Seite zu Seite; die Ecke liegt √2 weiter draußen."""
import math

W2 = math.sqrt(2)
out = []
nr = [0]
def f(v): return '%.5f' % (v / 100)
def P(p): return '(%s,%s,%s)' % (f(p[0]), f(p[1]), f(p[2]))
def add(pre, expr, mat):
    nr[0] += 1
    out.append('%s_%d = %s | %s' % (pre, nr[0], expr, mat))

def M(name, c, rau, extra=''):
    return 'mat("%s", color=(%s,%s,%s), roughness=%s%s)' % ((name,) + c + (rau, extra))
M_GLAS = M('glas', (0.82, 0.92, 0.96), 0.02) + ' | flat()'
M_KANTE = M('kante', (0.9, 0.97, 1.0), 0.02) + ' | smooth(40)'
M_WASSER = M('wasser', (0.72, 0.9, 1.0), 0.02) + ' | flat()'
M_EIS = M('eis', (0.86, 0.95, 1.0), 0.08) + ' | smooth(50)'
M_SCHALE = M('schale', (1.0, 0.72, 0.0), 0.45) + ' | smooth(40)'
M_WEISS = M('weiss', (1.0, 0.95, 0.75), 0.55) + ' | smooth(40)'
M_FRUCHT = M('frucht', (1.0, 0.82, 0.08), 0.25) + ' | smooth(40)'
M_ROT = M('halm_rot', (0.9, 0.05, 0.12), 0.3) + ' | smooth(50)'
M_HELL = M('halm_weiss', (0.95, 0.95, 0.95), 0.3) + ' | smooth(50)'

def quader(profil):
    """Viereckige Form aus Scheiben übereinander (revolve kann keine 4 Ecken). profil = [(halbe_breite, hoehe)], Höhe steigend"""
    teile = []
    for a, z in profil:
        ecken = ','.join('(%s,%s)' % (f(x * a), f(y * a)) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1)))
        teile.append('(%s,[%s])' % (f(z), ecken))
    return 'loft([%s])' % ','.join(teile)

# ---------- Glas: Fuß, Stiel, Kelch in einem Stück ----------
AUSSEN = [(3.6, 0), (3.6, 0.3), (1.4, 0.8), (0.6, 1.8), (0.45, 3.0), (0.45, 7.8), (0.7, 8.6),
          (2.0, 9.4), (3.0, 10.2), (3.4, 11.5), (4.0, 19.9), (3.95, 20.1)]
INNEN = [(2.2, 10.35), (2.75, 10.7), (3.18, 11.5), (3.77, 19.9), (3.84, 20.6)]
add('glas', '%s | cut(%s)' % (quader(AUSSEN), quader(INNEN)), M_GLAS)

# Helle Kanten, damit man das Glas gut sieht
def kante(punkte, r):
    for sx, sy in ((1, 1), (-1, 1), (-1, -1), (1, -1)):
        add('kante', 'tube([%s], r=%s)' % (','.join(P((sx * a, sy * a, z)) for a, z in punkte), f(r)), M_KANTE)
kante([(3.0, 10.2), (3.4, 11.5), (4.0, 19.9)], 0.055)
kante([(3.6, 0.3), (1.4, 0.8), (0.6, 1.8), (0.45, 3.0), (0.45, 7.8), (0.7, 8.6), (2.0, 9.4), (3.0, 10.2)], 0.045)
ecken = [(1, 1), (-1, 1), (-1, -1), (1, -1), (1, 1)]
for a, z, r in ((3.9, 20.1, 0.1), (3.6, 0.15, 0.06)):
    for (x0, y0), (x1, y1) in zip(ecken, ecken[1:]):
        add('kante', 'tube([%s,%s], r=%s)' % (P((x0 * a, y0 * a, z)), P((x1 * a, y1 * a, z)), f(r)), M_KANTE)

# ---------- Wasser: knapp innerhalb der Wand ----------
add('wasser', quader([(2.15, 10.4), (2.68, 10.74), (3.11, 11.52), (3.53, 17.4)]), M_WASSER)

# ---------- Eiswürfel ----------
for pos, dreh, s in (((1.6, -1.4, 17.35), (14, -10, 25), 2.0), ((-1.4, -1.5, 17.15), (-12, 16, 62), 1.9),
                     ((1.3, 1.6, 17.0), (20, 8, -20), 1.85), ((1.1, -0.5, 14.9), (30, 25, 40), 1.8)):
    add('eis', 'box(%s,%s,%s) | bevel(all,%s,segs=3) | rot(%d,%d,%d) | move%s' % ((f(s),) * 3 + (f(0.35),) + dreh + (P(pos),)), M_EIS)

# ---------- Zitronenscheibe auf der rechten Seite ----------
ZX, ZZ = 3.95, 20.5
def zitrone(expr, mat):
    # flach in XY gebaut, dann aufgestellt (XZ) und auf den Rand gesteckt, unten mit Schlitz
    schlitz = 'box(%s,%s,%s) | move%s' % (f(0.42), f(1.2), f(4.0), P((3.89, 0, 18.15)))
    add('zitrone', '(%s | rot(90,0,0) | move%s) | cut(%s)' % (expr, P((ZX, 0, ZZ)), schlitz), mat)
zitrone('pipe(%s,%s,%s)' % (f(2.2), f(1.9), f(0.55)), M_SCHALE)
zitrone('pipe(%s,%s,%s)' % (f(1.93), f(1.65), f(0.5)), M_WEISS)
zitrone('cyl(%s,%s,segs=40)' % (f(1.68), f(0.4)), M_FRUCHT)
zitrone('cyl(%s,%s,segs=16)' % (f(0.22), f(0.56)), M_WEISS)
for k in range(8):
    zitrone('box(%s,%s,%s) | move(%s,0,0) | rot(0,0,%.1f)' % (f(1.6), f(0.13), f(0.48), f(0.88), 45 * k + 22.5), M_WEISS)

# ---------- Strohhalm: gestreift, mit Knick, lehnt in der Ecke hinten links ----------
def strecke(a, b, n, start):
    for i in range(n):
        p = [a[k] + (b[k] - a[k]) * i / n for k in range(3)]
        q = [a[k] + (b[k] - a[k]) * (i + 1) / n for k in range(3)]
        add('halm', 'tube([%s,%s], r=%s)' % (P(p), P(q), f(0.3)), M_ROT if (i + start) % 2 == 0 else M_HELL)
UNTEN, KNICK, ENDE = (1.0, -1.0, 10.8), (-3.9, 3.9, 21.6), (-6.1, 5.0, 22.7)
strecke(UNTEN, KNICK, 16, 0)
strecke(KNICK, ENDE, 4, 0)
add('halm', 'sphere(%s) | move%s' % (f(0.33), P(KNICK)), M_ROT)

print('\n'.join(out))
