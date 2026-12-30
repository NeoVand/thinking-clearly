# Reading prints

The finished images are in [folio](../../../edition/art/folio/) and [ornaments](../../../edition/art/ornaments/). The text files here preserve the ImageGen prompts.

The original design study provided the direction for the mastheads, search surround, shoreline, paper and whale. Their filenames match the ornaments. Page titles, captions, search and navigation are live elements. They can change size and reflow independently of the ink.

For each numbered sheet, the first reference was the whale print. The second reference was a grid of four existing gallery prints. [keys.json](keys.json) lists their IDs in reading order, starting at sheet 0. Numeric IDs refer to `art/press-N.webp` and the remaining IDs to `art/prints/pN.webp` under `edition/`. Only the first quadrant of sheet 21 is in use.

The sheets were divided at the white gutters and the individual portraits exported as WebP. The standing caption for each of these 85 prints is in [artbook.js](../../../edition/artbook.js). The whale has its own description in [spread.js](../../../edition/spread.js). The remaining idea, Gambler’s fallacy, uses the playable die.

To proof all the pages after an edit, run `node scripts/qa/screens.cjs` in the repository root. Compare the story sheet with the full articles and verify that the large print, moving study, two real-life illustrations and their descriptions still agree.
