# Second Look · editorial review

The first complete edition contains 87 illustrated entries, 174 fictional situations and 105 citations pointing to 103 distinct research links. The six questions are an editorial way to find a story. Several effects belong under more than one question. Public pages use the new order and original prose.

## Run another pass

Run `node scripts/polish.cjs --quick` for a short pass and `node scripts/polish.cjs` for the complete pass. The full command serves the edition on a temporary loopback port, checks every story, runs Chrome and WebKit, tests the single-file edition, and renders the A1 poster. A failed check returns a nonzero exit status. Each run writes a dated record in reviews. No service, account, telemetry or automatic publishing is involved.

The scripts use a recent Node.js, Sharp, Playwright, its WebKit browser, and installed Chrome. The local dependencies take precedence over the optional runtime cache. The assembled site itself requires only a browser. During editing, run `python3 -m http.server 4179 --bind 127.0.0.1 --directory edition` to get a local preview if the existing one is closed.

## How to improve a spread

1. Read the one-line captions for the whole family in one sitting. Flag repeated rhythms and claims that turn a tendency into a rule. Then hide the story and check whether the illustration and caption together carry the idea.
2. Open the spread. In each scene identify the decision, the mistake and what it costs. Test the exception against the same decision. Keep the most useful action a reader can take today. Read the research note against its source, including limits and counterevidence. Automated checks validate reference presence and URL syntax. They cannot verify the finding or guarantee a working third-party site.
3. Inspect full-size plates and the export proofs. Check anatomy, mechanical connections, impossible markings, object counts, seams, small-screen framing and agreement between the illustration, description and actual story. The replacement list is in `editorial/repairs.json`. Compare the original proof sheets with the final exported prints.
4. Compare screenshots at small-phone, tablet and large-monitor widths. Exercise the family links, index, search with no results, return position, story paging, reduced motion, the five exercises and the die. Look for awkward breaks even when dimensions pass. Check the large print proof at reading size.
5. Fix the source, rerun the command and compare against the last dated result. Keep the stronger version after checking that the fix helped in other families and at other widths.

## Changes from the review

- Artwork review identified false gutter detections at the edges of a matchstick, tree, door and crate. The export script now limits automatic adjustments and uses measured seams on four uneven sheets. Six replacements cover a broken chain, shoe colors, an unbalanced pair of identical coins, a forecast dial, a wolf in sheep’s clothing and an endless set of doors.
- The text now matches the clock, six pizza slices, marble colors, gumball, poker set and wilted flower. A trophy story now establishes when the cup broke. A runner example uses speed consistently. Two headline passes varied the rhythm across the gallery and checked the strength of the claims.
- At 390 pixels a long heading crossed the gutter. Three tablet configurations exposed a search-bar sizing error. Those are now covered by layout checks. Narrow stories keep text beside illustrations in one column. The headline on the poster has more space between words.
- Navigation keeps a reading session in one browser-history step. A phone swipe and the arrow keys turn pages. Exercises have an early jump link. The die respects reduced motion.
- Final reports are content, Chrome, WebKit and standalone HTML. These are browser simulations. Physical devices, print color, page bleed and publisher rights clearance remain outside this pass.

## Motion review

Decode each animated GIF, then compare two frames from each scene against the ink print. The [motion proof script](../scripts/motion/proof.cjs) writes these panels into the local reports folder. Watch for stray marks and off-center effects at the edges. Use the static option to compare the detail in the moving and resting frames. Check that scrolling, hovering or opening a story stops any previous movement. Test the settings again after a reload.

The article die chooses an outcome for each roll. Its GIF on the map is a choreographed preview. Both use the original rendered geometry. The other illustrations keep the ink fixed and draw new, timed movements over it.

## Source files

- Six map stories live in [ideas.js](../edition/ideas.js). The other 81 use the three content files under [editorial](../editorial), with final line edits in [edits.json](../editorial/edits.json). The order and search questions live in [outline.js](../edition/outline.js). Rebuild [stories.js](../edition/stories.js) with `node scripts/assemble.cjs`.
- [Plate assignments](../editorial/plates.json), the three art description files and [replacements](../editorial/repairs.json) determine what each spread shows. Run `node scripts/prints.cjs --all` after changing crop logic. The [built-in image generation prompts](../art/edition/prompts) include source references. The [rolling die](../art/atlas/die/NOTES.md) uses geometry and rendered frames.
