"""Setzt im GLB die Durchsicht: Glas und Kanten halb durchsichtig, Wasser mit Lichtbrechung."""
import json, struct, sys
d = open(sys.argv[1], 'rb').read(); jl = struct.unpack('<I', d[12:16])[0]; j = json.loads(d[20:20+jl]); rest = d[20+jl:]
ALPHA = {'glas': 0.16, 'kante': 0.5}
ext = set(j.get('extensionsUsed', []))
for m in j['materials']:
    n = m['name']; pbr = m.setdefault('pbrMetallicRoughness', {}); pbr['metallicFactor'] = 0.0
    if n in ALPHA:
        pbr['baseColorFactor'] = pbr['baseColorFactor'][:3] + [ALPHA[n]]
        m['alphaMode'] = 'BLEND'; m['doubleSided'] = True
    if n == 'wasser':
        m['extensions'] = {'KHR_materials_transmission': {'transmissionFactor': 0.95},
                           'KHR_materials_ior': {'ior': 1.33},
                           'KHR_materials_volume': {'thicknessFactor': 0.025}}
        ext.update(m['extensions'])
if ext: j['extensionsUsed'] = sorted(ext)
js = json.dumps(j, separators=(',', ':')).encode(); js += b' ' * ((4 - len(js) % 4) % 4)
open(sys.argv[2], 'wb').write(struct.pack('<III', 0x46546C67, 2, 20+len(js)+len(rest)) + struct.pack('<II', len(js), 0x4E4F534A) + js + rest)
