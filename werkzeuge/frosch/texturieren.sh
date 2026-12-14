#!/bin/bash
# Aufruf: bash texturieren.sh roh.glb ziel.glb  → klebt die Froschhaut-Texturen drauf
set -e
T=/workspace/tools/3d-vorschau/beispiele/textures/frosch
python3 /workspace/werkzeuge/glb-texturieren.py "$1" "$2" \
 haut=$T/froschhaut:18:1,1,1:0:0.85 \
 bauch=$T/froschbauch:25:1,1,0.97:0:0.9 \
 bein=$T/froschhaut:22:1.05,0.95,0.6:0:0.85 \
 leiste=$T/froschbauch:25:0.8,0.82,0.45:0:0.85 \
 trommel=$T/froschhaut:30:0.7,0.6,0.4:0:0.7 \
 blatt=$T/froschbauch:6:0.2,0.4,0.13:0:0.55
