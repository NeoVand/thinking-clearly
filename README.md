# Second Look

[**Open Second Look**](https://neovand.github.io/thinking-clearly/) · [All 87 ideas](https://neovand.github.io/thinking-clearly/#all) · [Posters](https://neovand.github.io/thinking-clearly/#posters) · [Examples](https://neovand.github.io/thinking-clearly/#life)

[![Six animated prints from Second Look](docs/second-look.gif)](https://neovand.github.io/thinking-clearly/)

An illustrated field guide to 87 ways we fool ourselves. Six questions lead to families of thinking traps. Every entry has two everyday scenes, an exception, a practical check and research notes.

## Explore the guide

Search with **/**. Use arrow keys or swipe to turn pages. Press **Escape** to return. Each family's first article offers an interactive experiment.

Prints animate one at a time as they come into view. Hover or focus a card to replay its animation. The play/pause control remembers your preference. If your device requests reduced motion, the first visit starts with still images.

## Publishing

Each push to `main` runs [Publish Second Look](https://github.com/NeoVand/thinking-clearly/actions/workflows/pages.yml). The workflow assembles the stories, checks the artwork and tests the guide in Chrome at desktop, tablet and phone sizes. When those checks pass, GitHub Pages publishes only `edition/`. The final step verifies that the public homepage and a sample of its assets match the build.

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
- `npm run offline` produces `output/Second-Look-Complete.html`. Research links need a connection.

## Animated artwork

The edition includes 87 main prints, 174 scene drawings and six wide index banners as looping GIFs. The [animation sheets](art/edition/film) contain complete sequential drawings made with ImageGen. The [frame selections](scripts/motion/cells.cjs) set each print’s resting pose and timing. The [mechanical](scripts/motion/clockwork.cjs) and [natural](scripts/motion/elements.cjs) scenes redraw the artwork from geometry for every frame. The hand-built die uses a separate 3D renderer. The [approved originals](scripts/motion/plates.cjs) are preserved when rebuilding.

- Use `npm run animate` with FFmpeg on your PATH to rebuild the revised GIFs and their stills, inspect motion frames and update the README preview.
- Use `node scripts/motion/render.cjs p4 s82` to render just the lighthouse and leaking pipe. Run `node scripts/motion/proof.cjs` for contact sheets in `reports/animation/`.
- To check that each GIF decodes, loops and contains actual movement, use `node scripts/motion/verify.cjs`.
- Compare the drawings at specific points in a cycle with `node scripts/motion/study.cjs reports/poses.jpg 220 1 0,.24,.52,.76 0 1 2 3 4`. The arguments select the output path, panel height, column count, times and print IDs.

See the [review process](reports/REVIEW.md), [editorial sources](editorial), [art prompts](art/edition/prompts) and [rolling die renderer](art/atlas/die/NOTES.md). Keep private reading materials and generated proofs outside version control.

## Typography

DM Sans and Fraunces are included under the SIL Open Font License. See the [DM Sans](edition/fonts/dm-sans-LICENSE.txt) and [Fraunces](edition/fonts/fraunces-LICENSE.txt) notices.
