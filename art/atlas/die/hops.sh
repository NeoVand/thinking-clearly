#!/bin/sh
set -eu
cd "$(dirname "$0")"
# Use exactly the same geometry, ray tracer and printing process as the loop.
mkdir -p results shots
for f in $(seq 1 36); do mkdir -p "shots/$f"; done
awk '
 /^ State\(int tick\)/ {print;print "#include \"hop.inc\""; next}
 /^  const int face=tick/ {skip=1}
 /^  light=m.local/ {skip=0}
 /^int main\(/ {print "#include \"hop-main.inc\"";exit}
 !skip {print}
' relief.cpp > shots/hop.cpp
clang++ -O3 -std=c++17 -ffast-math -I. -I/opt/homebrew/include -L/opt/homebrew/lib -lpng -o shots/hop shots/hop.cpp
./shots/hop
for f in $(seq 1 36); do (
  img2webp -loop 1 -kmin 0 -lossy -q 65 -m 3 -d 40 shots/$f/??.png -o shots/$f/hop.webp
  webpmux -set loop 1 shots/$f/hop.webp -o results/$(( (f-1)/6+1 ))-$(( (f-1)%6+1 )).webp
) & if [ $(( f%5 )) -eq 0 ]; then wait; fi; done
wait
