# The illustrated Map

The three design studies are [Compass](compass.webp), [Catalogue](catalogue.webp) and [Theatre](theatre.webp). The first study guided the Map and the second informed the chapter ornaments. Type in a study is illustrative. The published guide uses the text in the editorial files.

Each WebP has a text file with its generation prompt and the paths of the references. The studies used screenshots from the previous edition at `aff4ddc`. To make the screenshots again, export that commit’s `edition` folder locally and run the following command from the current repository.

```sh
node scripts/qa/screens.cjs reports/round4/before path/to/previous/edition/index.html
```

## Films

Each of the 33 numbered poster sheets and five Map sheets contains sixteen complete drawings in reading order. [The sequence list](../../../scripts/motion/impressions.cjs) selects the opening image, turn and return. The selected first drawing also supplies the still. For example, run `node scripts/motion/render.cjs p8 p21 map3` to render News as a sample, Narrative bias and the coin boat.

The sixth Map print uses a [3D die](../../../scripts/motion/map-die.cjs) to keep the pips attached to the same faces throughout the tumble. The interactive die in the guide has its own set of rolls.

## Ornaments

The Map uses the eye, clouds and seascape. The iris is drawn on the page so it can track the pointer. The ship, balloon and lighthouse introduce All, Posters and Examples. The [published ornaments](../../../edition/art/ornaments) are sized for the browser. The large sheets here stay out of the page download.
