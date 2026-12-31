# Reviewing the Sunburst drawings

The private print room compares the original plates, current web files and full-resolution masters. It runs on the Mac that holds the local Sunburst archive. The public site build does not include the review tool or its data.

Run `scripts/print-review/start.sh` on that Mac to open or restart the room. To run without opening a browser, use `node scripts/print-review/build.cjs` followed by `node scripts/print-review/server.cjs`. The local address is [the print room](http://127.0.0.1:4296/Design/Sunburst/press/).

| Shortcut | Decision | Art direction |
| --- | --- | --- |
| 1 | Accept | Keep the new version. |
| 2 | Reject | Prefer the previous version. |
| 3 | Regenerate | Redraw the same subject. |
| 4 | Try a new idea | Explore a different visual metaphor. |
| N | Next unreviewed | Skip works with decisions and move through the collections. |

The arrow keys move through the current selection. While typing in a note, use Command+Enter or Control+Enter to save and move on. Clear decision keeps the note. Each drawing has its own record, so an animation can have different direction from the portrait for the same subject.

**Saved on Mac** means the local service has written your changes. It keeps the latest decisions in `~/Library/Application Support/Second Look/Reviews/sunburst.json` and the edit history in `sunburst.ndjson`. The gallery caches changes in the current browser and retries when the server returns. Export decisions saves a portable JSON copy. A review never calls a generation service or changes the public artwork.
