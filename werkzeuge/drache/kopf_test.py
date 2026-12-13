import math
def ell(w,h,c,n=16,flat=0.0):
    pts=[]
    for i in range(n):
        a=2*math.pi*i/n
        y=math.sin(a)*h
        if y>0: y*= (1-flat)
        pts.append((round(math.cos(a)*w,3), round(y+c,3)))
    return pts
S=[(-0.6,.30,.30,.05),(-0.35,.34,.30,.08),(-0.05,.27,.24,.03),(0.3,.2,.17,-0.0),(0.6,.14,.12,-0.02),(0.82,.07,.07,-0.02)]
print('kopf = loft([' + ','.join('(%s,%s)'%(z,ell(w,h,c,flat=0.25)) for z,w,h,c in S) + ']) | rot(90,0,0) | mat("schuppe", color=(0.2,0.2,0.24))')
J=[(-0.45,.24,.1,-0.12),(-0.1,.21,.09,-0.16),(0.3,.15,.07,-0.15),(0.7,.08,.05,-0.12)]
print('kiefer = loft([' + ','.join('(%s,%s)'%(z,ell(w,h,c)) for z,w,h,c in J) + ']) | rot(90,0,0) | mat("schuppe", color=(0.2,0.2,0.24))')
