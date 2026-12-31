# The Sunburst edition

The four catalogues contain the prompts used for the selected drawings, including the three approved trial pieces. Image generation used the OpenAI Images edits API with a reference print and a written brief for each request. For portraits, panoramas and animations the reference paths point to the earlier prints in commit `f675351`. The same paths in the current edition hold the new versions.

- [96 portraits](portraits.json) at 1536 × 2048. The whale for Inattentional blindness lives in `ornaments/whale.webp`. The die for Gambler’s fallacy is the print version of the interactive demonstration.
- [96 panoramas](panoramas.json) at 2304 × 768. Each drawing connects three related ideas in a single landscape. The phone layout shows the three scenes alongside their descriptions.
- [12 sheets of banner art](banners.json) combined with existing lettering into 32 [frontispieces](../../../edition/art/frontispieces/). Eight headings have day and night versions for desktop and phone. These references came from the [harbor studies](../harbour/).
- [306 animations](films.json) with 16 frames each. The square films are 512 × 512 and the six wide ones are 704 × 352. Each frame lasts 160 ms.

The site uses WebP copies. Full PNG and GIF masters stay outside the repository. To check the animations, run `npm run check`. To rebuild the collection poster’s smaller illustrations after changing a portrait, run `node scripts/motion/sheet.cjs`.
