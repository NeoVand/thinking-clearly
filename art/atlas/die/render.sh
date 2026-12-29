#!/bin/sh
set -eu
cd "$(dirname "$0")"
sh compile.sh
mkdir -p frames faces
for k in 1 2 3 4 5 6; do ./relief "-$k" 640 640 3 "faces/$k.png"; done
./relief 0 960 960 3 still.png
./relief 0 1920 960 3 banner.png
cwebp -quiet -q 92 still.png -o still.webp
cwebp -quiet -q 92 banner.png -o banner.webp
./relief
