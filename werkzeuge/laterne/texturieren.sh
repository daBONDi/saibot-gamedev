#!/bin/bash
# Aufruf: bash texturieren.sh roh.glb ziel.glb  → schwarz lackiertes Gusseisen + leuchtende Birne + durchsichtiges Glas
set -e
HIER="$(cd "$(dirname "$0")" && pwd)"
T="$HIER/../../tools/3d-vorschau/beispiele/textures"
TMP="$2.tmp.glb"
python3 "$HIER/../glb-texturieren.py" "$1" "$TMP" \
 eisen=$T/blue_metal_plate/blue_metal_plate_grau:2.5:0.09,0.09,0.095:0.55:0.5 \
 fassung=$T/rusty_metal_02/rusty_metal_02:8:0.35,0.32,0.3:0.5:0.6
python3 - "$TMP" "$2" <<'PY'
import json, struct, sys
d = open(sys.argv[1], 'rb').read(); jl = struct.unpack('<I', d[12:16])[0]; j = json.loads(d[20:20+jl]); rest = d[20+jl:]
LEUCHT = {'birne': ([1.0, 0.62, 0.22], 1.6), 'gluehdraht': ([1.0, 0.7, 0.25], 3.0)}
for m in j['materials']:
    if m['name'] in LEUCHT:
        m['emissiveFactor'], st = LEUCHT[m['name']]
        m.setdefault('extensions', {})['KHR_materials_emissive_strength'] = {'emissiveStrength': st}
    if m['name'] in ('glas', 'birne'):
        m['alphaMode'] = 'BLEND'; m['doubleSided'] = True
ext = j.setdefault('extensionsUsed', [])
if 'KHR_materials_emissive_strength' not in ext: ext.append('KHR_materials_emissive_strength')
js = json.dumps(j, separators=(',', ':')).encode(); js += b' ' * ((4 - len(js) % 4) % 4)
open(sys.argv[2], 'wb').write(struct.pack('<III', 0x46546C67, 2, 20+len(js)+len(rest)) + struct.pack('<II', len(js), 0x4E4F534A) + js + rest)
PY
rm "$TMP"
