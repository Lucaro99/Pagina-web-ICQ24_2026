#!/bin/sh
# Construye los GIF de flujo de las páginas Five9.
# Uso: sh build.sh <Nombre> <carpeta-destino> [preview]
#  - Envuelve frags/<Nombre>.frag.html en <Nombre>.html (cabecera común).
#  - Con "preview": solo genera ../render/preview/<Nombre>.png (estado final, sobre blanco).
#  - Sin "preview": captura la animación y escribe <carpeta-destino>/<Nombre>.gif (800 px).
# Requiere Node, Chrome y sharp (variable SHARP con la ruta al módulo).
set -e
cd "$(dirname "$0")"
NAME="$1"; DEST="$2"
node wrap.js "$NAME"
if [ "$3" = "preview" ]; then
  DIR="$(pwd -W 2>/dev/null || pwd)"
  mkdir -p ../render/preview
  "/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --disable-gpu --hide-scrollbars \
    --force-device-scale-factor=1 --window-size=1400,1100 --virtual-time-budget=8000 \
    --screenshot="$DIR/../render/preview/$NAME.png" "file:///$DIR/$NAME.html?white" 2>/dev/null
  exit 0
fi
TMP="../render/frames/$NAME"; rm -rf "$TMP"
node anim-capturar.js "$NAME" 1400 1100 10 "$TMP"
node anim-gif.js "$SHARP" "$TMP" "$DEST/$NAME.gif" 800 10
rm -rf "$TMP"
