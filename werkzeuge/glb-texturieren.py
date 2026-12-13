"""Aufruf-Format je Material: name=pfad/praefix:massstab[:r,g,b[:metall[:rauheit]]]  oder  name=bild.png:aufkleber
Klebt Kachel-Texturen (Box-Projektion) auf Materialien einer GLB-Datei und bettet die Bilder ein.
Aufruf: python3 texturieren.py ein.glb aus.glb material=ordner/praefix:massstab[:drehen] ...
"""
import json, struct, sys, math

ein, aus = sys.argv[1], sys.argv[2]
regeln = {}
for a in sys.argv[3:]:
    name, rest = a.split('=', 1)
    teile = rest.split(':')
    if teile[1] == 'aufkleber':  # Bild genau einmal über die ganze Fläche (PNG mit Transparenz)
        regeln[name] = {'praefix': teile[0], 'aufkleber': True, 'mass': 1}
    else:
        regeln[name] = {'praefix': teile[0], 'mass': float(teile[1])}
    if len(teile) > 2: regeln[name]['farbe'] = [float(x) for x in teile[2].split(',')]
    if len(teile) > 3: regeln[name]['metall'] = float(teile[3])
    if len(teile) > 4: regeln[name]['rau'] = float(teile[4])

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

def anhaengen(daten, ziel=None):
    while len(bin_) % 4: bin_.append(0)
    off = len(bin_); bin_.extend(daten)
    bv = {'buffer': 0, 'byteOffset': off, 'byteLength': len(daten)}
    if ziel: bv['target'] = ziel
    j['bufferViews'].append(bv)
    return len(j['bufferViews']) - 1

def accessor(werte, typ):
    flach = [x for v in werte for x in v]
    bv = anhaengen(struct.pack('<%df' % len(flach), *flach), 34962)
    n = GR[typ]
    acc = {'bufferView': bv, 'componentType': 5126, 'count': len(werte), 'type': typ}
    if typ == 'VEC3':
        acc['min'] = [min(v[k] for v in werte) for k in range(n)]
        acc['max'] = [max(v[k] for v in werte) for k in range(n)]
    j['accessors'].append(acc)
    return len(j['accessors']) - 1

# Bilder einbetten
j.setdefault('images', []); j.setdefault('textures', []); j.setdefault('samplers', [])
j['samplers'].append({'magFilter': 9729, 'minFilter': 9987, 'wrapS': 10497, 'wrapT': 10497})
SAMPLER = len(j['samplers']) - 1
_tcache = {}
def textur(pfad):
    if pfad in _tcache: return _tcache[pfad]
    bv = anhaengen(open(pfad, 'rb').read())
    mime = 'image/png' if pfad.lower().endswith('.png') else 'image/jpeg'
    j['images'].append({'bufferView': bv, 'mimeType': mime, 'name': pfad.split('/')[-1]})
    j['textures'].append({'sampler': SAMPLER, 'source': len(j['images']) - 1})
    _tcache[pfad] = len(j['textures']) - 1
    return _tcache[pfad]

for mi, m in enumerate(j['materials']):
    r = regeln.get(m.get('name'))
    if not r: continue
    if 'farbe' in r: m.setdefault('pbrMetallicRoughness', {})['baseColorFactor'] = r['farbe'] + [1.0]
    if 'metall' in r: m['pbrMetallicRoughness']['metallicFactor'] = r['metall']
    if 'rau' in r: m['pbrMetallicRoughness']['roughnessFactor'] = r['rau']
    p = r['praefix']
    pbr = m.setdefault('pbrMetallicRoughness', {})
    if r.get('aufkleber'):
        pbr['baseColorTexture'] = {'index': textur(p)}
        pbr['metallicFactor'] = 0.0; pbr['roughnessFactor'] = 0.9
        m['alphaMode'] = 'BLEND'
        r.setdefault('indizes', []).append(mi)
        continue
    pbr['baseColorTexture'] = {'index': textur(p + '_diff_1k.jpg')}
    import os
    if os.path.exists(p + '_nor_gl_1k.jpg'): m['normalTexture'] = {'index': textur(p + '_nor_gl_1k.jpg')}
    if pbr.get('metallicFactor', 0) == 0:
        pbr['metallicRoughnessTexture'] = {'index': textur(p + '_rough_1k.jpg')}
        pbr['roughnessFactor'] = r.get('rau', 1.0)
    r.setdefault('indizes', []).append(mi)

namen = {mi: r for r in regeln.values() for mi in r.get('indizes', [])}
geaendert = 0
for mesh in j['meshes']:
    for prim in mesh['primitives']:
        r = namen.get(prim.get('material'))
        if not r: continue
        pos = lesen(prim['attributes']['POSITION'])
        nor = lesen(prim['attributes']['NORMAL']) if 'NORMAL' in prim['attributes'] else None
        idx = [i[0] for i in lesen(prim['indices'])] if 'indices' in prim else list(range(len(pos)))
        s = r['mass']
        P, N, U = [], [], []
        if r.get('aufkleber'):
            mn = [min(v[k] for v in pos) for k in range(3)]; mx = [max(v[k] for v in pos) for k in range(3)]
            gr = [mx[k] - mn[k] or 1 for k in range(3)]
        for t in range(0, len(idx), 3):
            a, b, c = (pos[idx[t + k]] for k in range(3))
            e1 = [b[k] - a[k] for k in range(3)]; e2 = [c[k] - a[k] for k in range(3)]
            fn = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]]
            ax = max(range(3), key=lambda k: abs(fn[k]))
            for k in range(3):
                v = pos[idx[t + k]]
                x, y, z = v
                # Maserung läuft entlang der Bretter (X), an den Seiten entlang Z
                if r.get('aufkleber'):
                    # Fläche schaut nach vorne (+Z): u nach rechts (X), v nach unten (Y)
                    uv = ((x - mn[0]) / gr[0], 1 - (y - mn[1]) / gr[1])
                elif ax == 0: uv = (y * s, z * s)
                elif ax == 1: uv = (z * s, x * s)
                else: uv = (y * s, x * s)
                P.append(v); U.append(uv)
                if nor: N.append(nor[idx[t + k]])
                else:
                    l = math.sqrt(sum(q * q for q in fn)) or 1; N.append(tuple(q / l for q in fn))
        prim['attributes'] = {'POSITION': accessor(P, 'VEC3'), 'NORMAL': accessor(N, 'VEC3'), 'TEXCOORD_0': accessor(U, 'VEC2')}
        prim.pop('indices', None)
        geaendert += 1

benutzt = sorted({a['bufferView'] for a in j['accessors'] if 'bufferView' in a} | {i['bufferView'] for i in j['images']})
acc_benutzt = sorted({v for m in j['meshes'] for p in m['primitives'] for v in list(p['attributes'].values()) + ([p['indices']] if 'indices' in p else [])})
neu_acc = {alt: n for n, alt in enumerate(acc_benutzt)}
j['accessors'] = [j['accessors'][a] for a in acc_benutzt]
for m in j['meshes']:
    for p in m['primitives']:
        p['attributes'] = {k: neu_acc[v] for k, v in p['attributes'].items()}
        if 'indices' in p: p['indices'] = neu_acc[p['indices']]
benutzt = sorted({a['bufferView'] for a in j['accessors']} | {i['bufferView'] for i in j['images']})
neu_bv, nb, alte = {}, bytearray(), j['bufferViews']
j['bufferViews'] = []
for alt in benutzt:
    bv = dict(alte[alt]); daten = bin_[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]
    while len(nb) % 4: nb.append(0)
    bv['byteOffset'] = len(nb); nb.extend(daten)
    neu_bv[alt] = len(j['bufferViews']); j['bufferViews'].append(bv)
for a in j['accessors']: a['bufferView'] = neu_bv[a['bufferView']]
for i in j['images']: i['bufferView'] = neu_bv[i['bufferView']]
bin_ = nb
while len(bin_) % 4: bin_.append(0)
j['buffers'][0]['byteLength'] = len(bin_)
js = json.dumps(j, separators=(',', ':')).encode()
while len(js) % 4: js += b' '
gesamt = 12 + 8 + len(js) + 8 + len(bin_)
out = struct.pack('<III', 0x46546C67, 2, gesamt) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(bin_), 0x004E4942) + bin_
open(aus, 'wb').write(out)
print('Primitive texturiert:', geaendert, '| Größe:', round(gesamt / 1024), 'KB')
