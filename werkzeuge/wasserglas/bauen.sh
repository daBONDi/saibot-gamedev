#!/bin/bash
# Aufruf: bash bauen.sh ziel.glb  → baut das Wasserglas und macht Glas + Wasser durchsichtig
set -e
HIER="$(cd "$(dirname "$0")" && pwd)"; ZIEL="$(realpath -m "$1")"; TMP=$(mktemp -d)
python3 -I "$HIER/wasserglas.py" > "$TMP/glas.sculta"
sculta eval --no-strict --scene --out "$TMP/roh.glb" "$TMP/glas.sculta" > "$TMP/log" || { tail -20 "$TMP/log"; exit 1; }
python3 -I "$HIER/material.py" "$TMP/roh.glb" "$ZIEL"
rm -r "$TMP"
