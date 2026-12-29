#!/bin/sh
set -eu
cd "$(dirname "$0")"
# 50 fps WebP with identical opening and closing keyframes.
img2webp -loop 0 -kmin 0 -lossy -q 76 -m 4 -d 20 frames/*.png -o full-temp.webp &
pid=$!
# Compact variant at 25 fps, same timing and pixel dimensions.
img2webp -loop 0 -kmin 0 -lossy -q 68 -m 4 -d 40 frames/*[02468].png -o small-temp.webp &
pid2=$!
ffmpeg -v error -y -framerate 50 -i frames/%03d.png -filter_complex 'select=not(mod(n\,2)),setpts=N/(25*TB),split[x][y];[x]palettegen=max_colors=120:stats_mode=diff[p];[y][p]paletteuse=dither=none:diff_mode=rectangle' -r 25 -loop 0 -f gif - | gifsicle -O3 -o roll.gif
wait "$pid"
wait "$pid2"
node loop.cjs full-temp.webp roll.webp
node loop.cjs small-temp.webp roll-small.webp
