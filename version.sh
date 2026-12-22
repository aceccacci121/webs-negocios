#!/bin/sh
# Correr antes de subir cambios: le pone un número nuevo a los CSS y JS para que nadie vea una mezcla de versiones.
V=${1:-$(date +%y%m%d%H%M)}
find . -name '*.html' -not -path './.git/*' -exec sed -i -E "s#(href|src)=\"([^\":]+\.(css|js))(\?v=[0-9]+)?\"#\1=\"\2?v=$V\"#g" {} +
echo "Versión $V"
