#!/bin/bash
# Aufruf: bash texturieren.sh roh.glb ziel.glb → Texturen für den Weltraum-Soldaten + Leuchten
set -e
T=/workspace/tools/3d-vorschau/beispiele/textures
TMP="$2.tmp.glb"
python3 /workspace/werkzeuge/glb-texturieren.py "$1" "$TMP" \
 panzer=$T/blue_metal_plate/blue_metal_plate:1.3:1.0,1.0,1.05:0:0.7 \
 akzent=$T/blue_metal_plate/blue_metal_plate_orange:2:1.0,0.85,0.75:0:0.6 \
 dunkel=$T/blue_metal_plate/blue_metal_plate_grau:2.5:0.35,0.35,0.37:0:0.55 \
 waffe=$T/blue_metal_plate/blue_metal_plate_grau:3:0.45,0.45,0.47:0:0.5 \
 anzug=$T/fabric_leather_01/fabric_leather_01_grau:3:0.3,0.3,0.32:0:0.85
python3 - "$TMP" "$2" <<'PY'
import json, struct, sys
d = open(sys.argv[1], 'rb').read(); jl = struct.unpack('<I', d[12:16])[0]; j = json.loads(d[20:20+jl]); rest = d[20+jl:]
LEUCHT = {'leucht': ([0.3, 0.9, 1.0], 1.5), 'visier': ([0.1, 0.55, 0.7], 1.0)}
for m in j['materials']:
    if m['name'] in LEUCHT:
        m['emissiveFactor'], st = LEUCHT[m['name']]
        m.setdefault('extensions', {})['KHR_materials_emissive_strength'] = {'emissiveStrength': st}
ext = j.setdefault('extensionsUsed', [])
if 'KHR_materials_emissive_strength' not in ext: ext.append('KHR_materials_emissive_strength')
js = json.dumps(j, separators=(',', ':')).encode(); js += b' ' * ((4 - len(js) % 4) % 4)
open(sys.argv[2], 'wb').write(struct.pack('<III', 0x46546C67, 2, 20+len(js)+len(rest)) + struct.pack('<II', len(js), 0x4E4F534A) + js + rest)
PY
rm "$TMP"
