# Second Look

![Six animated prints from Second Look](docs/second-look.gif)

An illustrated field guide to 87 ways we fool ourselves. Six questions lead to families of thinking traps. Every entry has two everyday scenes, an exception, a practical check and research notes.

## Explore the guide

Open `edition/index.html` directly in a browser, or run the local preview from this directory.

```sh
python3 -m http.server 4179 --bind 127.0.0.1 --directory edition
```

[Map](http://127.0.0.1:4179/#map) · [All 87](http://127.0.0.1:4179/#all) · [Posters](http://127.0.0.1:4179/#posters) · [Examples](http://127.0.0.1:4179/#life)

Search with **/**. Use arrow keys or swipe to turn pages. Press **Escape** to return. Each family's first article offers an interactive experiment.

Prints animate one at a time as they come into view. Hover or focus a card to replay its animation. The play/pause control remembers your preference. If your device requests reduced motion, the first visit starts with still images.

## Build and review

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
- `npm run offline` produces `output/Second-Look-Complete.html`. Research links need a connection.

## Animated artwork

The edition includes 87 main prints, 174 scene drawings and six wide index banners as looping GIFs. The [motion scores](scripts/motion) place the drawn marks in each scene. The hand-built die uses a separate 3D renderer.

- Use `npm run animate` with FFmpeg on your PATH to regenerate the GIFs, inspect motion frames and update the README preview.
- Use `node scripts/motion/render.cjs p4 s82` to render just the lighthouse and leaking pipe. Run `node scripts/motion/proof.cjs` for contact sheets in `reports/animation/`.
- To check that each GIF decodes, loops and contains actual movement, use `node scripts/motion/verify.cjs`.

See the [review process](reports/REVIEW.md), [editorial sources](editorial), [art prompts](art/edition/prompts) and [rolling die renderer](art/atlas/die/NOTES.md). Keep private reading materials and generated proofs outside version control.

## Typography

DM Sans and Fraunces are included under the SIL Open Font License. See the [DM Sans](edition/fonts/dm-sans-LICENSE.txt) and [Fraunces](edition/fonts/fraunces-LICENSE.txt) notices.
