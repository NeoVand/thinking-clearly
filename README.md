# Second Look

An illustrated field guide to 87 ways we fool ourselves. Six questions lead to families of thinking traps. Every entry has two everyday scenes, an exception, a practical check and research notes.

## Explore the guide

Open `edition/index.html` directly in a browser, or run the local preview from this directory.

```sh
python3 -m http.server 4179 --bind 127.0.0.1 --directory edition
```

[Map](http://127.0.0.1:4179/#map) · [All 87](http://127.0.0.1:4179/#all) · [Posters](http://127.0.0.1:4179/#posters) · [Examples](http://127.0.0.1:4179/#life)

Search with **/**. Use arrow keys or swipe to turn pages. Press **Escape** to return. Each family's first article offers an interactive experiment.

## Build and review

The browser edition includes all its fonts, pictures and scripts. The optional build tools use Node.js 22.12 or newer. Install Chrome locally and install the development dependencies for browser tests.

```sh
npm install
npx playwright install webkit
npm run check
npm run review
```

- `npm run check` assembles the stories and validates the illustrations, copy and citation structure.
- `npm run quick` checks three representative screens in Chrome.
- `npm run review` runs Chrome and WebKit at 17 viewport sizes, checks the standalone copy, and renders a single A1 poster. It writes tests and screenshots to `reports/` and deliverables to `output/`.
- `npm run offline` produces `output/Second-Look-Complete.html`. Research links need a connection.

See the [review process](reports/REVIEW.md), [editorial sources](editorial), [art prompts](art/edition/prompts) and [rolling die renderer](art/atlas/die/NOTES.md). Keep private reading materials and generated proofs outside version control.

## Typography

DM Sans and Fraunces are included under the SIL Open Font License. See the [DM Sans](edition/fonts/dm-sans-LICENSE.txt) and [Fraunces](edition/fonts/fraunces-LICENSE.txt) notices.
