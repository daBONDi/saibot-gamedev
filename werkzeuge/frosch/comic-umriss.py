"""Comic-Umrisse per "Inverted Hull" für eine Sculta-GLB.
Aufruf: python3 comic-umriss.py ein.glb aus.glb [dicke_m=0.0009] [material,material,...]
Für jedes Teil mit einem der genannten Materialien wird eine leicht aufgeblasene Kopie gebaut
(Punkte entlang der Normalen nach außen geschoben, Dreiecke umgedreht). Mit doubleSided=false sieht
man von dieser Kopie nur die Innenseite hinter dem Teil → schwarzer Rand wie im Comic.
Alle Kopien landen zusammen in EINEM Mesh "umriss" (Material unlit, schwarz).
Außerdem: alle Materialien einseitig + matt (Comic-Look), Glanzpunkte unlit-weiß."""
import json, struct, sys, math

ein, aus = sys.argv[1], sys.argv[2]
DICKE = float(sys.argv[3]) if len(sys.argv) > 3 else 0.0009
MATS = set((sys.argv[4] if len(sys.argv) > 4 else 'gruen,bauch,augweiss').split(','))

d = open(ein, 'rb').read()
jl = struct.unpack('<I', d[12:16])[0]
j = json.loads(d[20:20 + jl])
o = 20 + jl
bl = struct.unpack('<I', d[o:o + 4])[0]
bin_ = bytearray(d[o + 8:o + 8 + bl])
FMT = {5126: ('f', 4), 5125: ('I', 4), 5123: ('H', 2), 5121: ('B', 1)}
GR = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}

def lesen(ai):
    a = j['accessors'][ai]; bv = j['bufferViews'][a['bufferView']]
    f, s = FMT[a['componentType']]; n = GR[a['type']]
    start = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
    schritt = bv.get('byteStride', s * n)
    return [struct.unpack_from('<' + f * n, bin_, start + i * schritt) for i in range(a['count'])]

def anhaengen(daten, ziel):
    while len(bin_) % 4: bin_.append(0)
    off = len(bin_); bin_.extend(daten)
    j['bufferViews'].append({'buffer': 0, 'byteOffset': off, 'byteLength': len(daten), 'target': ziel})
    return len(j['bufferViews']) - 1

# --- Knoten-Transformation (T * R * S) als Funktion ---
def quat_mat(q):
    x, y, z, w = q
    return [[1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w)],
            [2*(x*y+z*w), 1-2*(x*x+z*z), 2*(y*z-x*w)],
            [2*(x*z-y*w), 2*(y*z+x*w), 1-2*(x*x+y*y)]]
def mv(m, v): return tuple(m[r][0]*v[0] + m[r][1]*v[1] + m[r][2]*v[2] for r in range(3))
def norm(v):
    l = math.sqrt(v[0]**2 + v[1]**2 + v[2]**2) or 1; return (v[0]/l, v[1]/l, v[2]/l)

mat_name = {i: m.get('name') for i, m in enumerate(j['materials'])}
pos_all, idx_all = [], []
teile = 0
for node in j['nodes']:
    if 'mesh' not in node: continue
    assert 'matrix' not in node and 'children' not in node, 'nur flache Szenen mit TRS'
    R = quat_mat(node.get('rotation', [0, 0, 0, 1]))
    S = node.get('scale', [1, 1, 1]); T = node.get('translation', [0, 0, 0])
    for prim in j['meshes'][node['mesh']]['primitives']:
        if mat_name.get(prim.get('material')) not in MATS: continue
        P = lesen(prim['attributes']['POSITION']); N = lesen(prim['attributes']['NORMAL'])
        I = [i[0] for i in lesen(prim['indices'])]
        welt = [tuple(a + b for a, b in zip(mv(R, (p[0]*S[0], p[1]*S[1], p[2]*S[2])), T)) for p in P]
        wn = [norm(mv(R, (n[0]/S[0], n[1]/S[1], n[2]/S[2]))) for n in N]
        # gleiche Positionen (Nähte) bekommen eine gemeinsame, gemittelte Normale → keine Risse im Umriss
        gruppe = {}
        for k, p in enumerate(welt):
            key = (round(p[0], 6), round(p[1], 6), round(p[2], 6))
            g = gruppe.setdefault(key, [0, 0, 0])
            g[0] += wn[k][0]; g[1] += wn[k][1]; g[2] += wn[k][2]
        basis = len(pos_all)
        for p in welt:
            n = norm(gruppe[(round(p[0], 6), round(p[1], 6), round(p[2], 6))])
            pos_all.append((p[0] + n[0]*DICKE, p[1] + n[1]*DICKE, p[2] + n[2]*DICKE))
        # Wicklung prüfen (Spiegelung im Knoten?) und dann UMDREHEN
        vol = 0
        for t in range(0, len(I), 3):
            a, b, c = welt[I[t]], welt[I[t+1]], welt[I[t+2]]
            vol += (a[0]*(b[1]*c[2]-b[2]*c[1]) - a[1]*(b[0]*c[2]-b[2]*c[0]) + a[2]*(b[0]*c[1]-b[1]*c[0]))
        for t in range(0, len(I), 3):
            if vol > 0: idx_all += [basis+I[t], basis+I[t+2], basis+I[t+1]]
            else: idx_all += [basis+I[t], basis+I[t+1], basis+I[t+2]]
        teile += 1

# --- Umriss-Mesh anhängen ---
flach = [x for p in pos_all for x in p]
bv_p = anhaengen(struct.pack('<%df' % len(flach), *flach), 34962)
j['accessors'].append({'bufferView': bv_p, 'componentType': 5126, 'count': len(pos_all), 'type': 'VEC3',
                       'min': [min(p[k] for p in pos_all) for k in range(3)], 'max': [max(p[k] for p in pos_all) for k in range(3)]})
acc_p = len(j['accessors']) - 1
bv_i = anhaengen(struct.pack('<%dI' % len(idx_all), *idx_all), 34963)
j['accessors'].append({'bufferView': bv_i, 'componentType': 5125, 'count': len(idx_all), 'type': 'SCALAR'})
acc_i = len(j['accessors']) - 1
j['materials'].append({'name': 'umriss', 'doubleSided': False,
                       'pbrMetallicRoughness': {'baseColorFactor': [0.01, 0.01, 0.01, 1], 'metallicFactor': 0, 'roughnessFactor': 1},
                       'extensions': {'KHR_materials_unlit': {}}})
j['meshes'].append({'name': 'umriss', 'primitives': [{'attributes': {'POSITION': acc_p}, 'indices': acc_i, 'material': len(j['materials']) - 1, 'mode': 4}]})
j['nodes'].append({'name': 'umriss', 'mesh': len(j['meshes']) - 1})
j['scenes'][j.get('scene', 0)]['nodes'].append(len(j['nodes']) - 1)

# --- Comic-Materialien: einseitig, matt; Glanzpunkt rein weiß (unlit) ---
for m in j['materials']:
    m['doubleSided'] = False
    if m['name'] == 'glanz':
        m.pop('emissiveFactor', None)
        m['pbrMetallicRoughness'] = {'baseColorFactor': [1, 1, 1, 1], 'metallicFactor': 0, 'roughnessFactor': 1}
        m['extensions'] = {'KHR_materials_unlit': {}}
ext = j.setdefault('extensionsUsed', [])
if 'KHR_materials_unlit' not in ext: ext.append('KHR_materials_unlit')

j['buffers'][0]['byteLength'] = len(bin_)
while len(bin_) % 4: bin_.append(0)
js = json.dumps(j, separators=(',', ':')).encode(); js += b' ' * ((4 - len(js) % 4) % 4)
open(aus, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(bin_)) +
                      struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(bin_), 0x004E4942) + bin_)
print('Umriss: %d Teile, %d Punkte, %d Dreiecke, Dicke %.1f mm → %s' % (teile, len(pos_all), len(idx_all)//3, DICKE*1000, aus))
