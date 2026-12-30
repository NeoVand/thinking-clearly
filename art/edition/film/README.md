# Animation sheets

The original 86 WebP masters contain complete drawings made with the built-in ImageGen tool. Each has a text file with the source reference path and exact prompt. The reference paths refer to the impressions at commit `4c1c07d`. The files at those paths in the current edition are the new resting poses.

- The 41 numbered poster sheets and `social` use a four-by-four grid. The two social proof formats share the same action.
- The 44 example sheets each contain four independent strips of six drawings. Rows run in reading order from `s0` through `s161`, then from `6` through `17`. The final two rows are unused.
- The five `extra` sheets cover `s162` through `s179` in the same format, starting with the teapot. The artwork references are from `fe6d014`.
- [The sequence editor](../../../scripts/motion/cells.cjs) selects each resting pose and the playback order. [The encoder](../../../scripts/motion/render.cjs) writes the looping GIF and the matching WebP from the same frames. An image model drew the successive poses. FFmpeg encodes them into a GIF.
- The other 31 revised posters use [clockwork](../../../scripts/motion/clockwork.cjs) and [elements](../../../scripts/motion/elements.cjs) to redraw the whole scene each frame. [The print texture](../../../scripts/motion/etch.cjs) stays registered to the canvas throughout.

From the project root, run `node scripts/motion/render.cjs p78 s0` to rebuild the tulips and the sofa. Run `node scripts/motion/verify.cjs` to check the finished files and `node scripts/motion/study.cjs reports/example.jpg 220 1 0,.2,.4,.6,.8 p78 s0` to review frames from those two animations.
