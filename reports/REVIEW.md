# Second Look · editorial review

The collection contains 96 illustrated entries, 192 fictional situations and 123 citations pointing to 121 distinct research links. Each of the six families fills a four-by-four grid on the full poster. The six questions are an editorial way to find a story. Several effects belong under more than one question. Public pages use the new order and original prose.

## Run another pass

Run `node scripts/polish.cjs --quick` for a short pass and `node scripts/polish.cjs` for the complete pass. The full command serves the edition on a temporary loopback port, checks every story, runs Chrome and WebKit, tests the single-file edition, and renders the A1 poster. A failed check returns a nonzero exit status. Each run writes a dated record in reviews. No service, account, telemetry or automatic publishing is involved.

The scripts use a recent Node.js, Sharp, Playwright, its WebKit browser, and installed Chrome. The local dependencies take precedence over the optional runtime cache. The assembled site itself requires only a browser. During editing, run `python3 -m http.server 4179 --bind 127.0.0.1 --directory edition` to get a local preview if the existing one is closed.

## How to improve a spread

1. Read the one-line captions for the whole family in one sitting. Flag repeated rhythms and claims that turn a tendency into a rule. Then hide the story and check whether the illustration and caption together carry the idea.
2. Open the spread. In each scene identify the decision, the mistake and what it costs. Test the exception against the same decision. Keep the most useful action a reader can take today. Read the research note against its source, including limits and counterevidence. Automated checks validate reference presence and URL syntax. They cannot verify the finding or guarantee a working third-party site.
3. Inspect full-size plates and the export proofs. Check anatomy, mechanical connections, impossible markings, object counts, seams, small-screen framing and agreement between the illustration, description and actual story. The replacement list is in `editorial/repairs.json`. Compare the original proof sheets with the final exported prints.
4. Compare screenshots at small-phone, tablet and large-monitor widths. Exercise the family links, index, search with no results, return position, story paging, reduced motion, the interactive exercises and the die. Look for awkward breaks even when dimensions pass. Check the large print proof at reading size.
5. Fix the source, rerun the command and compare against the last dated result. Keep the stronger version after checking that the fix helped in other families and at other widths.

## Night and motion proofs

- Check the system setting, both saved choices, direct previews and the shared control inside a story. Hold the sky or a single print off the network to catch the wrong paper color, flashes and layout shifts.
- Compare the eye, moon and six star links across phone, tablet and landscape screens. Use reduced motion and verify the stationary version, including print and the offline map.
- Enter from a gallery, poster, example, search suggestion or related story. Check that the artwork dissolves in place without a seam, turn a page in each direction, and go back to the same place. Repeat with a late or missing portrait and interrupt a turn with the Back button.
- The full review and Pages build include `clouds.cjs`, `nocturne.cjs`, `night-sky.cjs`, `night-reader.cjs` and `turn.cjs` under `scripts/qa`.

## Changes from the review

- Artwork review identified false gutter detections at the edges of a matchstick, tree, door and crate. The export script now limits automatic adjustments and uses measured seams on four uneven sheets. Six replacements cover a broken chain, shoe colors, an unbalanced pair of identical coins, a forecast dial, a wolf in sheep’s clothing and an endless set of doors.
- The text now matches the clock, six pizza slices, marble colors, gumball, poker set and wilted flower. A trophy story now establishes when the cup broke. A runner example uses speed consistently. Two headline passes varied the rhythm across the gallery and checked the strength of the claims.
- At 390 pixels a long heading crossed the gutter. Three tablet configurations exposed a search-bar sizing error. Those are now covered by layout checks. Narrow stories keep text beside illustrations in one column. The headline on the poster has more space between words.
- Navigation keeps a reading session in one browser-history step. A phone swipe and the arrow keys turn pages. Exercises have an early jump link. The die respects reduced motion.
- Final reports are content, Chrome, WebKit and standalone HTML. These are browser simulations. Physical devices, print color, page bleed and publisher rights clearance remain outside this pass.

## Motion review

Run `node scripts/motion/verify.cjs` and then `node scripts/motion/proof.cjs`. The first checks decoded frames, transitions, timing and the return to the resting print. The second makes contact sheets including `reports/animation/quiet.jpg`, which pairs the least active prints with their biggest pose changes. A small action such as a car taking a hairpin bend can be clear even when the area that changes is small.

Watch a full loop at the size a reader sees. Can you tell what the subject did and how that relates to the idea? Check how moving parts attach, what appears behind them, and where they come to rest. Look for holes in the scenery, doubled edges, clipping and sudden changes in ink texture. Compare the moving and resting frames. Check that scrolling, hovering or opening a story stops any previous movement. Test reduced motion after a reload.

The article die chooses an outcome for each roll. Its GIF on the map is a choreographed preview. Both use the original rendered geometry. Keep the approved illustrations unchanged. The new motion uses [complete frame drawings](../art/edition/film) or [individually drawn geometry](../scripts/motion/plates.cjs). Compare the opening frame with the resting WebP. In particular, watch the boundaries between cells, the shape of moving hands or animal legs and the moment each sequence repeats.

## Reading edition

Keep the advice intelligible when read before either scene. Compare each short example in [walls.js](../edition/walls.js) with the first scene in its story. Try the numbered example control at desktop width and inspect both scenes on a phone. Check every [portrait](../art/edition/folio) against its own description. The large artwork and the animated study have different compositions.

## Source files

- Six map stories live in [ideas.js](../edition/ideas.js). The other 90 use the four content files under [editorial](../editorial). The order and search questions live in [outline.js](../edition/outline.js). Rebuild [stories.js](../edition/stories.js) with `node scripts/assemble.cjs`.
- [Plate assignments](../editorial/plates.json), the three art description files and [replacements](../editorial/repairs.json) determine what each spread shows. Render changed animations first, then refresh the proof sheets with `node scripts/prints.cjs`. The [built-in image generation prompts](../art/edition/prompts) include source references. The [rolling die](../art/atlas/die/NOTES.md) uses geometry and rendered frames.

## Map and gallery proofs

Run `node scripts/qa/screens.cjs` for the overview, phone and tablet screens, six family galleries, every poster and example sheet, and both the opening and expanded views of all 96 articles. The default output is `reports/screens/complete/`. An optional output folder and local index file allow comparison with an earlier edition.

For [the new artwork](../art/edition/impressions), inspect the setup, point of greatest movement and return. Run `node scripts/motion/continuity.cjs --proof` to compare the resting print and the first, middle and final transitions. Large changes can be deliberate. Check the poses visually before adjusting the sequence. The browser tests exercise repeat hovers, interruption, resize, keyboard replay and motion preferences.

## Connections, motion and sharing

- Read each [related caption](../edition/connections.js) alongside both ideas. The graph check requires three distinct destinations per article, a route out of the family and a path to every story from every starting point. The browser pass follows recommendations from filtered walls and checks the return position, scene and open research notes.
- The search check looks up 96 idea titles, 192 scene titles and six family names. Also try a short prefix, accented words, a hyphenated phrase and a search that should find nothing. Check the mobile keyboard, arrow selection and closing the menu before clearing the field.
- Inspect the map with motion on and reduced. The reflection should stay inside the water under the sun, the clouds should move behind the prints, and both eyes should track and blink. For the sinking boat, watch the near edge of the sea as the coins fall. The hull should settle behind the crest.
- Use `npm run build:pages` and `node scripts/qa/sharing.cjs` to inspect the metadata, pictures and share controls. The test supplies local responses for the public addresses and simulates the clipboard and share sheet. It sends nothing. On the published site check the actual HTML and image before relying on a platform's cached preview.
