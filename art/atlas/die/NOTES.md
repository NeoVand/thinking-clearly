# The rolling die

Run `sh make.sh` from this directory. The original C++17 program casts perspective rays against a cube with cylindrical edge fillets and spherical corners. A carved ink shader adds face-local gouges, paper grain and a projected ground shadow. No external images are used. The shell scripts expect Clang, libpng in /opt/homebrew, WebP tools, FFmpeg, Gifsicle and Node 18+.

- `roll.webp` and `roll-small.webp` are 640 × 640 loops. They play for 2.56 seconds at 50 and 25 fps, respectively. `roll.gif` runs at 25 fps. Each format compresses held frames.
- The upwards face starts on five, changes to two at 720 ms, one at 1480 ms and five at 2200 ms. This is a choreographed sequence of three tosses with decreasing height.
- `faces/1.png` through `faces/6.png` show a fixed camera and six orientations, named for the top face. The die uses (1,6) on local X, (5,2) on Y and (3,4) on Z.
- `still.png` and `still.webp` are 960 × 960. The 1920 × 960 banner files widen the camera view while keeping the die at the same size.

The rebuild uses `relief.cpp`, `compile.sh`, `render.sh`, `encode.sh`, `loop.cjs`, and `make.sh`. The C++ renderer takes an optional tick, width, height, supersampling factor and destination PNG. Nonnegative ticks refer to frames at 50 fps. Use negative one through negative six to select a static face.

## Interactive outcomes

Run `sh hops.sh` to create 36 individual WebP files, one for every combination of starting and ending face. Each animation lasts 800 ms. The local renderer applies the previous orientation on launch so repeated rolls stay visually continuous. The last frame holds the selected face. The exported WebP files are named with the two faces separated by a hyphen, such as `4-2.webp`. The map plays one pass of the short loop. The article picks an independent result on each press. When reduced motion is enabled, the article switches directly to the resulting still.
