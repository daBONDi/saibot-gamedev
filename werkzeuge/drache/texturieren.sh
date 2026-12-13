#!/bin/bash
# Aufruf: bash texturieren.sh roh.glb ziel.glb  → klebt die Drachen-Texturen drauf und lässt Blitze/Augen leuchten
set -e
T=/workspace/tools/3d-vorschau/beispiele/textures
TMP="$2.tmp.glb"
python3 /workspace/werkzeuge/glb-texturieren.py "$1" "$TMP" \
 schuppe=$T/drachenschuppen/drachenschuppen:1.6:0.14,0.14,0.17:0:0.7 \
 bauch=$T/marble_cliff_03/marble_cliff_03_grau:1.2:0.22,0.21,0.22:0:0.75 \
 horn=$T/marble_cliff_03/marble_cliff_03_grau:2:0.13,0.12,0.13:0:0.55 \
 kralle=$T/marble_cliff_03/marble_cliff_03_grau:3:0.45,0.43,0.4:0:0.45 \
 haut=$T/fabric_leather_01/fabric_leather_01_grau:0.6:0.2,0.18,0.24:0:0.75 \
 fels=$T/cliff_side/cliff_side_grau:0.35:0.32,0.32,0.36:0:1
python3 - "$TMP" "$2" <<'PY'
import json, struct, sys
d = open(sys.argv[1], 'rb').read(); jl = struct.unpack('<I', d[12:16])[0]; j = json.loads(d[20:20+jl]); rest = d[20+jl:]
LEUCHT = {'blitz': ([0.5, 0.3, 1.0], 1.0), 'auge': ([0.65, 0.45, 1.0], 1.2)}
FARBE = {'blitz': [0.45, 0.3, 1.0, 1], 'auge': [0.6, 0.45, 1.0, 1]}
for m in j['materials']:
    if m['name'] in LEUCHT:
        m['emissiveFactor'], st = LEUCHT[m['name']]
        m.setdefault('pbrMetallicRoughness', {})['baseColorFactor'] = FARBE[m['name']]
        m.setdefault('extensions', {})['KHR_materials_emissive_strength'] = {'emissiveStrength': st}
ext = j.setdefault('extensionsUsed', [])
if 'KHR_materials_emissive_strength' not in ext: ext.append('KHR_materials_emissive_strength')
js = json.dumps(j, separators=(',', ':')).encode(); js += b' ' * ((4 - len(js) % 4) % 4)
open(sys.argv[2], 'wb').write(struct.pack('<III', 0x46546C67, 2, 20+len(js)+len(rest)) + struct.pack('<II', len(js), 0x4E4F534A) + js + rest)
PY
rm "$TMP"
