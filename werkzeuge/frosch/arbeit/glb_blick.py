# Mini-Software-Renderer zum Selbstprüfen einer GLB (mit Backface-Culling wie im Browser). Nur Prüf-Werkzeug.
# Aufruf: python3 glb_blick.py datei.glb bild.png [azimut_grad] [hoehe_grad] [px]
import json, struct, sys, math, zlib
ein, aus = sys.argv[1], sys.argv[2]
AZ = math.radians(float(sys.argv[3]) if len(sys.argv) > 3 else -35)
EL = math.radians(float(sys.argv[4]) if len(sys.argv) > 4 else 25)
W = H = int(sys.argv[5]) if len(sys.argv) > 5 else 400
d = open(ein, 'rb').read(); jl = struct.unpack('<I', d[12:16])[0]; j = json.loads(d[20:20+jl]); o = 20+jl
b = d[o+8:o+8+struct.unpack('<I', d[o:o+4])[0]]
FMT = {5126: ('f', 4), 5125: ('I', 4), 5123: ('H', 2)}; GR = {'SCALAR': 1, 'VEC3': 3}
def lesen(ai):
    a = j['accessors'][ai]; bv = j['bufferViews'][a['bufferView']]; f, s = FMT[a['componentType']]; n = GR[a['type']]
    st = bv.get('byteOffset', 0)+a.get('byteOffset', 0)
    return [struct.unpack_from('<'+f*n, b, st+i*s*n) for i in range(a['count'])]
def qm(q):
    x, y, z, w = q
    return [[1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w)], [2*(x*y+z*w), 1-2*(x*x+z*z), 2*(y*z-x*w)], [2*(x*z-y*w), 2*(y*z+x*w), 1-2*(x*x+y*y)]]
def mv(m, v): return [m[r][0]*v[0]+m[r][1]*v[1]+m[r][2]*v[2] for r in range(3)]
tris = []
import os
FILT = os.environ.get('NUR')
for nd in j['nodes']:
    if FILT and not nd['name'].startswith(tuple(FILT.split(','))): continue
    R = qm(nd.get('rotation', [0, 0, 0, 1])); S = nd.get('scale', [1, 1, 1]); T = nd.get('translation', [0, 0, 0])
    det = S[0]*S[1]*S[2]
    for pr in j['meshes'][nd['mesh']]['primitives']:
        m = j['materials'][pr['material']]; col = m['pbrMetallicRoughness']['baseColorFactor'][:3]
        unlit = 'KHR_materials_unlit' in m.get('extensions', {}) or m.get('emissiveFactor')
        P = [[a+t for a, t in zip(mv(R, [p[0]*S[0], p[1]*S[1], p[2]*S[2]]), T)] for p in lesen(pr['attributes']['POSITION'])]
        P = [[q[0], -q[2], q[1]] for q in P]   # glTF Y-oben → Z-oben
        I = [i[0] for i in lesen(pr['indices'])]
        for t in range(0, len(I), 3):
            a, bb, c = P[I[t]], P[I[t+1]], P[I[t+2]]
            if det < 0: bb, c = c, bb
            tris.append((a, bb, c, col, unlit))
# Kamera: orthografisch, blickt aus Richtung (az, el)
fw = (math.sin(AZ)*math.cos(EL), -math.cos(AZ)*math.cos(EL), math.sin(EL))   # vom Ziel zur Kamera
rt = (math.cos(AZ), math.sin(AZ), 0); up = (-fw[1]*rt[2]+fw[2]*rt[1]*0 - 0, 0, 0)
up = (fw[1]*rt[2]-fw[2]*rt[1], fw[2]*rt[0]-fw[0]*rt[2], fw[0]*rt[1]-fw[1]*rt[0])
up = tuple(-u for u in up) if up[2] < 0 else up
def proj(p): return (p[0]*rt[0]+p[1]*rt[1]+p[2]*rt[2], p[0]*up[0]+p[1]*up[1]+p[2]*up[2], p[0]*fw[0]+p[1]*fw[1]+p[2]*fw[2])
pts = [proj(p) for t in tris for p in t[:3]]
x0, x1 = min(p[0] for p in pts), max(p[0] for p in pts); y0, y1 = min(p[1] for p in pts), max(p[1] for p in pts)
sk = 0.9*min(W/(x1-x0), H/(y1-y0)); cx, cy = (x0+x1)/2, (y0+y1)/2
zb = [-1e9]*(W*H); img = bytearray([238, 240, 245]*(W*H))
L = (0.4, -0.5, 0.75); ll = math.sqrt(sum(x*x for x in L)); L = tuple(x/ll for x in L)
for a, bb, c, col, unlit in tris:
    n = [(bb[1]-a[1])*(c[2]-a[2])-(bb[2]-a[2])*(c[1]-a[1]), (bb[2]-a[2])*(c[0]-a[0])-(bb[0]-a[0])*(c[2]-a[2]), (bb[0]-a[0])*(c[1]-a[1])-(bb[1]-a[1])*(c[0]-a[0])]
    if n[0]*fw[0]+n[1]*fw[1]+n[2]*fw[2] <= 0: continue      # Rückseite → weg (Culling)
    nl = math.sqrt(sum(x*x for x in n)) or 1
    hell = 1 if unlit else 0.45+0.55*max(0, sum(n[k]*L[k] for k in range(3))/nl)
    rgb = [int(255*min(1, (c_*hell))**(1/2.2)) for c_ in col]
    A, B, Cc = [proj(p) for p in (a, bb, c)]
    sx = [(q[0]-cx)*sk+W/2 for q in (A, B, Cc)]; sy = [H/2-(q[1]-cy)*sk for q in (A, B, Cc)]; sz = [q[2] for q in (A, B, Cc)]
    den = (sy[1]-sy[2])*(sx[0]-sx[2])+(sx[2]-sx[1])*(sy[0]-sy[2])
    if abs(den) < 1e-12: continue
    for yy in range(max(0, int(min(sy))), min(H, int(max(sy))+1)):
        for xx in range(max(0, int(min(sx))), min(W, int(max(sx))+1)):
            px, py = xx+0.5, yy+0.5
            w0 = ((sy[1]-sy[2])*(px-sx[2])+(sx[2]-sx[1])*(py-sy[2]))/den
            w1 = ((sy[2]-sy[0])*(px-sx[2])+(sx[0]-sx[2])*(py-sy[2]))/den
            w2 = 1-w0-w1
            if w0 < 0 or w1 < 0 or w2 < 0: continue
            z = w0*sz[0]+w1*sz[1]+w2*sz[2]; k = yy*W+xx
            if z > zb[k]: zb[k] = z; img[3*k:3*k+3] = bytes(rgb)
raw = b''.join(b'\x00'+bytes(img[3*W*y:3*W*(y+1)]) for y in range(H))
def ch(t, dd): return struct.pack('>I', len(dd))+t+dd+struct.pack('>I', zlib.crc32(t+dd) & 0xffffffff)
open(aus, 'wb').write(b'\x89PNG\r\n\x1a\n'+ch(b'IHDR', struct.pack('>IIBBBBB', W, H, 8, 2, 0, 0, 0))+ch(b'IDAT', zlib.compress(raw, 6))+ch(b'IEND', b''))
print(len(tris), 'Dreiecke →', aus)
