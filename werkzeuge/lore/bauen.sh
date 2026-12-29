#!/bin/bash
# Aufruf: bash bauen.sh ziel.glb [--ohne-schienen]  → baut die Lore und klebt Rost- und Holzfotos (Poly Haven, CC0) drauf
set -e
HIER="$(cd "$(dirname "$0")" && pwd)"; T="$HIER/../../tools/3d-vorschau/beispiele/textures"
ZIEL="$(realpath -m "$1")"; TMP=$(mktemp -d)
python3 -I "$HIER/lore.py" "${@:2}" > "$TMP/lore.sculta"
sculta eval --no-strict --scene --out "$TMP/roh.glb" "$TMP/lore.sculta" > "$TMP/log" || { tail -20 "$TMP/log"; exit 1; }
R=$(ls $T/rusty_metal_02/*_diff_1k.jpg | head -1); H=$(ls $T/rough_wood/*_diff_1k.jpg | head -1)
python3 -I "$HIER/../glb-texturieren.py" "$TMP/roh.glb" "$ZIEL" blech=${R%_diff_1k.jpg}:1.3:0.34,0.3,0.29:0.55:0.55 holz=${H%_diff_1k.jpg}:1.5:0.8,0.68,0.55:0.05:0.9
rm -r "$TMP"
