# Moving prints

This is the private animation review room for Second Look. On the Mac with the local art archive, run `scripts/film-review/start.sh` or open [the gallery](http://127.0.0.1:4307/) if it's already running. The service binds to the loopback address. The public site build doesn't include this directory, the original artwork or the votes.

## Reviewing

- **1** keeps a take, **2** asks for another rendering of the same concept and **3** asks for a different idea. The next unreviewed print opens automatically. When caught up, leave the tab open for arrivals.
- **N** focuses the notes field. Press **Escape** to leave it. Typing saves a note without forcing a decision. **Undo** reverses the most recent decision in this session and **Clear vote** keeps the note.
- Use **←** and **→** to browse. **Inspect** opens frame one. Drag the slider or use **,** and **.** to step through the 16 frames. **Play** restores the native GIF. **Compare** shows the previous edition where available.
- The [poster wall](http://127.0.0.1:4307/#wall) uses the collection's captions and paper colors. Hover for movement and select a print for review. [Flagged prints](http://127.0.0.1:4307/?flags) start a focused review. A specific print can be opened with `?print=sunk-cost-fallacy`.
- The default collection shows the newest take for each idea. Earlier takes stay available in the take selector and the collection filter. Progress counts the newest versions only. A new take never inherits another take's vote.

## Storage

Reviews do not call a generative service, change the site or replace files. The server keeps the latest state in `~/Library/Application Support/Second Look/Reviews/moving-prints.json` and a history in `moving-prints.ndjson`. The history is the source of truth on restart. **Export** downloads the decisions and audit together, without the raw prompts, local paths or media. Back up both the review directory and the private art archive.

The server needs Node and Sharp from the project's dependencies. Run `node scripts/film-review/server.cjs` to serve without opening a browser. `REVIEW_ART`, `REVIEW_DIR` and `REVIEW_PORT` override the archive, vote directory and port for isolated testing.

The local producer writes into `output/Design/Moving-Prints/`. Each version has an immutable key made from a slug and the first 12 hexadecimal characters of the SHA-256 of its GIF. Write the following files before atomically replacing `queue.json`.

| File | Contents |
| --- | --- |
| `films/<key>.gif` | Original looping animation, 16 frames at 576 × 768 |
| `stills/<key>.webp` | Small thumbnail of the first frame |
| `proofs/<key>.jpg` | One-page contact sheet in playback order |
| `queue.json` | Object with the target idea count in `total` and an arrival-ordered array in `works`. Each take supplies `number`, `key`, `slug`, `id`, `name`, `family`, `stock`, `thought` and `line`. |
| `audit.json` | Optional object keyed by take. Each record has a `status` of `pass`, `flag` or `redo` and a `note`. |

The optional comparison originals live in `output/Design/Native-Portraits/originals/<slug>.gif`. The local producer can keep adding takes while the server is running. The gallery reloads metadata without interrupting playback.
