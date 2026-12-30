# Second Look

[**Open Second Look**](https://neovand.github.io/thinking-clearly/) · [All 87 ideas](https://neovand.github.io/thinking-clearly/#all) · [Posters](https://neovand.github.io/thinking-clearly/#posters) · [Examples](https://neovand.github.io/thinking-clearly/#life)

[![The map, the octopus gallery, a reading spread and the harborside Examples page](docs/reading-edition.webp)](https://neovand.github.io/thinking-clearly/#all)

An illustrated field guide to 87 ways we fool ourselves. Six illustrations lead to families of thinking traps. On the Map, each family shows one familiar example and its share of the 87 ideas. Each entry opens with a plain-language definition, followed by two everyday scenes, an exception, a practical check and research notes.

## After dark

[![The moonlit map, sailing ship, breaching whale and poster wall](docs/night.webp)](https://neovand.github.io/thinking-clearly/?theme=dark#posters)

Open [the night map](https://neovand.github.io/thinking-clearly/?theme=dark#map) or [the daylight gallery](https://neovand.github.io/thinking-clearly/?theme=light#all). A first visit follows the device setting. Use the moon or sun beside the navigation to save a choice on this device. Preview links leave that choice alone.

The map, lettering, horizons, six chapter headings and reading ornaments have a second set of illustrations. All 87 ideas keep their original prints and animated films. The [landscapes](edition/art/nocturne/) and [generation prompts](art/edition/nocturne/) are included here.

The six [night map illustrations and prompts](art/edition/twilight/) use gold, vermilion and turquoise on black. Evidence, Influence and Value follow the [daylight drawings](art/edition/impressions/) pose by pose, from the upward glance to the red goose’s honk and the sinking of the paper boat. The two editions share [timing and frame order](scripts/motion/impressions.cjs). The [night renderer](scripts/motion/twilight.cjs) animates the swinging anchor, climbing car and spinning die.

## Explore the guide

- [**All 87 ideas**](https://neovand.github.io/thinking-clearly/#all) opens a gallery of illustrated ideas. Switch to **Index** to browse by question and family.
- [**Posters**](https://neovand.github.io/thinking-clearly/#posters) shows all 87 prints in one scroll. Each pairs an idea with a line you might catch yourself saying. The poster opens its article. **View print** opens a full-size preview. Swipe or use the arrow keys to browse the whole set or a single family. **Download PNG** saves the current design at 1800 × 2700 pixels, using the existing illustration and freshly typeset lettering. Opening the source HTML directly from disk offers printing instead.
- [**Examples**](https://neovand.github.io/thinking-clearly/#life) shows all 87 situations on a single page. Try **Guess the bias** for three choices per scene, a short explanation and a running score. Your answers and reading position survive switches between the quiz and the examples. Use **Next unanswered** at the end to pick up a skipped question.

[![Evidence, Influence, Attention, Value, Time and Chance in daylight and at night](docs/chapters.webp)](https://neovand.github.io/thinking-clearly/#evidence)

Follow any family from the map, search or gallery. On either wall, focus a card and use the left and right arrow keys to move between neighbors. Each chapter opens with a question, an illustrated title and the number of ideas in that family. Switch between **Gallery** and **Index** to see full prints or a compact illustrated list. The numbers in each chapter match the full index. The links at the bottom take you to adjacent chapters or to posters and examples from that family.

Press **/** to search by idea, family or situation. Try “camera” or “second opinion”. Pick an illustrated result with the arrow keys and Enter. Escape closes suggestions. In a story, use arrow keys or swipe to turn pages. On a wide screen, use the arrow beside **In real life** to switch between the two stories. Smaller screens show both. Each family's first article offers an interactive experiment.

Below Research notes, **See also** connects each article to three other stories. Follow a link and use your browser’s Back button to return to the same place. **Share** gives each idea a stable public link, such as [Sunk cost fallacy](https://neovand.github.io/thinking-clearly/ideas/sunk-cost/), with a [large illustrated preview](https://neovand.github.io/thinking-clearly/ideas/sunk-cost/card.jpg).

Prints animate one at a time as they come into view. Hover or focus a card to replay its animation. Open an article to see the print and text dissolve in place. While the full portrait loads, a smaller illustration holds its place. The play/pause control remembers your preference. If your device requests reduced motion, the first visit starts with still images.

## Publishing

Each push to `main` runs [Publish Second Look](https://github.com/NeoVand/thinking-clearly/actions/workflows/pages.yml). The workflow assembles the stories, checks the artwork and tests the guide in Chrome at desktop, tablet and phone sizes. The build copies `edition/` into `reports/publish/` and adds 87 article addresses and 88 unique preview images. GitHub Pages publishes that directory once the checks pass. The last step compares the public homepage, a sample article address, cards and core files with the build.

To redeploy without a new commit, select **Run workflow** on the workflow page and choose `main`.

## Build and review

Open `edition/index.html` directly in a browser, or run the [local preview](http://127.0.0.1:4179/) from this directory.

```sh
python3 -m http.server 4179 --bind 127.0.0.1 --directory edition
```

The browser edition includes all its fonts, pictures and scripts. The optional build tools use Node.js 22.12 or newer. Install Chrome locally and install the development dependencies for browser tests.

```sh
npm ci
npx playwright install webkit
npm run check
npm run review
```

- `npm run check` assembles the stories and validates the illustrations, copy and citation structure.
- `npm run quick` checks three representative screens in Chrome.
- `npm run review` runs Chrome and WebKit at 17 viewport sizes, checks the standalone copy, and renders a single A1 poster. It writes tests and screenshots to `reports/` and deliverables to `output/`.
- `npm run build:pages` assembles the public site locally with its 1200 × 630 sharing images. Run `node scripts/qa/sharing.cjs` to verify the cards and sharing menu without posting anything.
- `npm run offline` produces `output/Second-Look-Complete.html`. Research links need a connection.

## Artwork

The six chapters, gallery, Poster Wall and Examples share [36 illustrated headings](edition/art/frontispieces/). Each has a wide and a compact composition in daylight and at night. The [three design studies and image generation prompts](art/edition/frontispieces/) trace the route from screenshots of the earlier site to the original lettering and scenery. The [second set of illustration prompts](art/edition/bestiary/) covers the eight new pairs of characters in both formats.

The [map and reader illustrations](art/edition/atelier) include a hand-lettered title, six chapter scenes, six horizons and a set of small engravings. Each cloud has its own wind speed, vertical drift and response to the pointer. A small WebGL canvas adds reflected light to the water. The complete print remains in place when WebGL is unavailable.

The [reading edition](art/edition/folio) adds 86 portrait illustrations. Each pairs a large still image with a smaller moving print. [Gambler’s fallacy](https://neovand.github.io/thinking-clearly/#chance/gambler) keeps its interactive die. The large eye on the Map follows the pointer, glances at taps and blinks when motion is enabled.

[![Six animated prints from Second Look](docs/second-look.gif)](https://neovand.github.io/thinking-clearly/)

The 279 films include 87 main prints, 174 scene drawings, six wide index banners and twelve Map illustrations split between daylight and night. The [original sheets](art/edition/film) and [new sheets](art/edition/impressions) contain complete sequential drawings made with ImageGen. The [frame selections](scripts/motion/cells.cjs) and [new sequences](scripts/motion/impressions.cjs) set each print’s resting pose and timing. The player keeps the still in place and starts each animation with its own clock, including repeat hovers. The [mechanical](scripts/motion/clockwork.cjs) and [natural](scripts/motion/elements.cjs) scenes redraw the artwork from geometry for every frame. The [Map die](scripts/motion/map-die.cjs) renders a tumbling 3D solid with fixed pips. The [approved originals](scripts/motion/plates.cjs) are preserved when rebuilding.

- Use `npm run animate` with FFmpeg on your PATH to rebuild the revised GIFs and their stills, inspect motion frames and update the README preview.
- Use `node scripts/motion/render.cjs p4 s82` to render just the lighthouse and leaking pipe. Run `node scripts/motion/proof.cjs` for contact sheets in `reports/animation/`.
- To check that each GIF decodes, loops and contains actual movement, use `node scripts/motion/verify.cjs`.
- Run `node scripts/motion/continuity.cjs --proof` to identify large changes between consecutive frames and inspect them in `reports/continuity/`.
- Compare the drawings at specific points in a cycle with `node scripts/motion/study.cjs reports/poses.jpg 220 1 0,.24,.52,.76 0 1 2 3 4`. The arguments select the output path, panel height, column count, times and print IDs.

See the [review process](reports/REVIEW.md), [editorial sources](editorial), [art prompts](art/edition/prompts) and [rolling die renderer](art/atlas/die/NOTES.md). Keep private reading materials and generated proofs outside version control.

## Typography

Newsreader, DM Sans, Fraunces and Alegreya SC are included under the SIL Open Font License. See the [Newsreader](edition/fonts/newsreader-LICENSE.txt), [DM Sans](edition/fonts/dm-sans-LICENSE.txt) [Fraunces](edition/fonts/fraunces-LICENSE.txt) and [Alegreya SC](edition/fonts/alegreya-sc-LICENSE.txt) notices.
