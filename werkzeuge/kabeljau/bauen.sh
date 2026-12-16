#!/bin/bash
# 🐟 Baut alle Kabeljau-Modelle für Klecks-Krieg → spiele/klecks/assets/models/
#   *_v1 = glatter Cartoon-Look, *_v2 = mit Fischschuppen-Textur
#   + <name>.gelenke.json (Drehpunkte für die Animation im Spiel)
set -e
cd "$(dirname "$0")"
Z=/workspace/spiele/klecks/assets/models
T=/workspace/spiele/klecks/assets/textures/fischschuppen/fischschuppen
mkdir -p arbeit "$Z"
for teil in "kabeljau:" "knirps:--auge 1.3" "dicker:--dick 1.3"; do
  n=${teil%%:*}; a=${teil#*:}
  python3 kabeljau.py $a > arbeit/$n.sculta
  python3 kabeljau.py $a --gelenke > "$Z/$n.gelenke.json"
  sculta eval --no-strict --scene --out arbeit/$n.glb --render arbeit/$n.png --view iso --size 512 arbeit/$n.sculta > /dev/null
  cp arbeit/$n.glb "$Z/${n}_v1.glb"; cp arbeit/$n.png "$Z/${n}_v1.png"
  python3 /workspace/werkzeuge/glb-texturieren.py arbeit/$n.glb "$Z/${n}_v2.glb" \
    haut=$T:0.1:0.42,0.55,0.40:0:0.45 bauch=$T:0.1:0.91,0.92,0.84:0:0.55 > /dev/null
  cp arbeit/$n.png "$Z/${n}_v2.png"
  echo "✅ $n"
done
ls -la "$Z"
