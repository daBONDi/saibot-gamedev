"""Klebt Sticker-Bilder auf die zwei langen Seiten der Lore.
Aufruf: python3 sticker.py lore.glb neu.glb seite1.png:u0,u1,v0,v1 seite2.png:u0,u1,v0,v1
(u/v = Ausschnitt im Bild, wo der Sticker ist. Maße der Wanne wie in lore.py, GLB: Y oben, Seiten = ±X)"""
import json, struct, sys
d = open(sys.argv[1], 'rb').read(); jl = struct.unpack('<I', d[12:16])[0]; j = json.loads(d[20:20+jl])
blob = bytearray(d[28+jl:])

def anhaengen(daten, ziel=None):
    while len(blob) % 4: blob.append(0)
    bv = {'buffer': 0, 'byteOffset': len(blob), 'byteLength': len(daten)}
    if ziel: bv['target'] = ziel
    blob.extend(daten); j['bufferViews'].append(bv); return len(j['bufferViews']) - 1
def zahlen(werte, typ, art=5126):
    flach = [x for w in werte for x in (w if isinstance(w, (list, tuple)) else [w])]
    bv = anhaengen(struct.pack('<%d%s' % (len(flach), 'f' if art == 5126 else 'H'), *flach), 34962 if art == 5126 else 34963)
    a = {'bufferView': bv, 'componentType': art, 'count': len(werte), 'type': typ}
    if typ == 'VEC3': a['min'] = [min(w[k] for w in werte) for k in range(3)]; a['max'] = [max(w[k] for w in werte) for k in range(3)]
    j['accessors'].append(a); return len(j['accessors']) - 1

T_UNTEN, T_OBEN, ABSTAND = 0.12, 0.92, 0.05   # Abstand: vor Bändern und Nieten
HOEHE = ((0.575 * (T_OBEN - T_UNTEN)) ** 2 + (0.2 * (T_OBEN - T_UNTEN)) ** 2) ** 0.5
# Wo sitzt die Wanne? (ohne Schienen steht die Lore tiefer)
namen = [m['name'] for m in j['materials']]
boden = min(j['accessors'][p['attributes']['POSITION']]['min'][1] for m in j['meshes'] for p in m['primitives'] if namen[p['material']] == 'blech')
for s, angabe in zip((1, -1), sys.argv[3:5]):
    bild, teil = angabe.rsplit(':', 1); U0, U1, V0, V1 = map(float, teil.split(','))
    breite = HOEHE * (U1 - U0) / (V1 - V0)               # Bild nicht verzerren
    n = (s * 0.575 / 0.610, -0.2 / 0.610, 0.0)           # Wand ist schräg
    pos, nor, uv = [], [], []
    for t, v in ((T_UNTEN, V1), (T_OBEN, V0)):
        x = s * (0.29 + 0.2 * t + ABSTAND); y = boden + 0.575 * t
        for z, u in ((s * breite / 2, U0), (-s * breite / 2, U1)):
            pos.append((x, y, z)); nor.append(n); uv.append((u, v))
    name = 'sticker_%d' % len(j['meshes'])
    j.setdefault('images', []).append({'bufferView': anhaengen(open(bild, 'rb').read()), 'mimeType': 'image/png', 'name': name})
    j.setdefault('textures', []).append({'source': len(j['images']) - 1})
    j['materials'].append({'name': name, 'alphaMode': 'MASK', 'alphaCutoff': 0.5, 'pbrMetallicRoughness': {
        'baseColorTexture': {'index': len(j['textures']) - 1}, 'metallicFactor': 0.0, 'roughnessFactor': 0.7}})
    j['meshes'].append({'name': name, 'primitives': [{'material': len(j['materials']) - 1,
        'attributes': {'POSITION': zahlen(pos, 'VEC3'), 'NORMAL': zahlen(nor, 'VEC3'), 'TEXCOORD_0': zahlen(uv, 'VEC2')},
        'indices': zahlen([0, 1, 3, 0, 3, 2], 'SCALAR', 5123)}]})
    j['nodes'].append({'name': name, 'mesh': len(j['meshes']) - 1})
    j['scenes'][j.get('scene', 0)]['nodes'].append(len(j['nodes']) - 1)
while len(blob) % 4: blob.append(0)
j['buffers'][0]['byteLength'] = len(blob)
js = json.dumps(j, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4)
open(sys.argv[2], 'wb').write(struct.pack('<III', 0x46546C67, 2, 28+len(js)+len(blob)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(blob), 0x004E4942) + bytes(blob))
