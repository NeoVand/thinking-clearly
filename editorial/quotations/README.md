# Quotation portraits

Second Look uses one original illustration per idea. The images are AI interpretations. For ancient and legendary figures, they are imagined likenesses. The byline credits a speaker, writer or a documented teller. A tap opens the work, translator or coauthors where applicable, and a link to the source.

The 12 sets correspond to **0.json** through **11.json**. Each row holds the idea ID, name, excerpt, source credit, URL and, where necessary, a short cue for the reader. Some excerpts begin or end mid-sentence. The reader normalizes initial capitals and final punctuation. For a joint work the credit includes the collaborators. The portraits illustrate the passages and do not imply endorsement of the chapter.

Run `node scripts/assemble.cjs` to rebuild the browser data. The final 352 × 352 transparent WebP engravings live under [edition/art/authors](../../edition/art/authors). Only the current chapter’s portrait needs to load. The small print and expanded view use the same file.

## Art direction and prompts

Created with the built-in OpenAI image generation tool, with transparent background enabled. Each generated sheet is read in row order. For export, separate the eight images along the clear gutters nearest each quarter-width and half-height. Preserve the alpha channel and use contain sizing on a transparent square.

Each prompt consists of this common paragraph followed by its corresponding cast below.

Create a single wide landscape 2:1 sprite sheet for the illustrated encyclopedia Second Look. A precise register of EIGHT small independent hand engraved portrait busts, four equal columns and two equal rows. The sheet is a production sprite for CSS. No printed grid. Each bust centered in its own equally sized square cell with at least 10 percent clear padding around all sides, heads equally sized, each individual wholly separate, no touching. HEADS ONLY down to the collar, face is large, each gazes slightly to our right. Exact historical likenesses with iconic recognizable hair and features, individual period costumes. Style of meticulous old banknote wood engraving, sharply drawn black ink strokes, dramatic large black shadow shapes, cream ivory light on cheeks, very tiny vermilion and antique ochre accent on clothing, bold and legible at a tiny size. Unframed, graceful tapering hatch marks terminating organically at the shoulders, silhouette cut away to fully transparent alpha outside bodies and hair. No backdrops, badges or borders. No letters, text, labels, signatures or captions anywhere. Precisely these eight sitters in this reading order, left to right.

### Sheet 0

TOP ROW: Julius Caesar, Roman with laurel wreath; Sir Francis Bacon, Jacobean ruff and dark hat; Nassim Nicholas Taleb, greying goatee bald; Darrell Huff, American author How to Lie with Statistics. BOTTOM ROW: Sir Austin Bradford Hill, British epidemiologist in tweed with moustache; Richard Feynman physicist smiling; Sir Karl Popper, elderly with glasses; David Hume, red turban.

### Sheet 1

TOP ROW: Joan Didion in middle age, bob haircut; Sir James George Frazer, Scottish anthropologist; Bertram R. Forer, mid-century American psychologist; Blaise Pascal. BOTTOM ROW: Aristotle; John Stuart Mill; Alfred North Whitehead; Herbert A. Simon, Nobel economist.

### Sheet 2

TOP ROW: Oscar Wilde; Hans Christian Andersen; Jane Austen; John Locke. BOTTOM ROW: Charles Dickens; William Shakespeare; Seneca the Younger; George Orwell.

### Sheet 3

TOP ROW: Bertrand Russell; Harper Lee novelist; John F. Kennedy; Aristotle. BOTTOM ROW: Upton Sinclair; Mark Twain; Samuel Johnson, English lexicographer; Carl Hovland, Yale social psychologist 1950s.

### Sheet 4

TOP ROW: Amos Tversky Israeli psychologist; Herman Melville in long beard; George Orwell British writer; Quintilian, ancient Roman orator. BOTTOM ROW: Daniel Kahneman in middle age, receding dark hair; William James, bearded American psychologist; Sir Arthur Conan Doyle; Daniel Kahneman elderly white haired with glasses and slight smile.

### Sheet 5

TOP ROW: Thomas Schelling, Nobel economist; Hans Rosling; Samuel Johnson, English writer 18th century; Jane Austen. BOTTOM ROW: Abraham Maslow; Alfred North Whitehead; Barack Obama; Daniel Simons, American cognitive psychologist known for The Invisible Gorilla.

### Sheet 6

TOP ROW: Warren Buffett, elderly smiling wire rim glasses; Thomas Paine author US revolution in 18th century jacket; Aesop, ancient Greek fable teller, curly beard; David Hume red turban in profile. BOTTOM ROW: Adam Smith Scottish economist profile medallion white hair; Mark Twain, walrus moustache; King Pyrrhus of Epirus in ancient Greek helmet; Richard Thaler Nobel economist, grey hair and glasses.

### Sheet 7

TOP ROW: Henry David Thoreau; Sylvia Plath, 1950s American poet, headband; Barry Schwartz, psychologist, grey close beard, bald glasses; Richard Thaler, economics professor glasses. BOTTOM ROW: Søren Kierkegaard; John Stuart Mill; Dan Ariely, Israeli behavioral scientist, asymmetric half beard; Chris Anderson of Wired magazine, bald crown glasses and goatee.

### Sheet 8

TOP ROW: Douglas Hofstadter, glasses, curly hair and grey beard; Benjamin Franklin with spectacles; Benjamin Franklin in fur hat young in Paris facing right, without glasses; Charles Dickens. BOTTOM ROW: David Allen modern author of Getting Things Done glasses; Charles Darwin; Philip Tetlock, Canadian psychologist; Bertrand Russell.

### Sheet 9

TOP ROW: William Shakespeare; George Bernard Shaw; Thomas Henry Huxley, Victorian biologist large sideburns; Elizabeth Loftus, American psychologist. BOTTOM ROW: Daniel Kahneman; Jane Austen, ringlets and cap; Seneca the Younger; Daniel Gilbert, Harvard psychologist bald with round glasses.

### Sheet 10

TOP ROW: Pierre-Simon Laplace, French mathematician; Grant Sanderson of 3Blue1Brown, young math educator; Cass Sunstein; Daniel Kahneman. BOTTOM ROW: Aristotle; Stephen Jay Gould, mustache; Dewey F. Bartlett, Oklahoma governor in 1969; Persi Diaconis, Stanford mathematician.

### Sheet 11

TOP ROW: Michael Mauboussin, financial writer; Warren Buffett; Epictetus, Greek stoic; Annie Duke writer and poker player. BOTTOM ROW: William Shakespeare; Bertrand Russell; Hans Rosling; Judea Pearl, professor of computer science.

### Individual replacement for Rare shocks

For this chapter, a passage from the Challenger investigation replaced the original Russell selection. The corresponding portrait replaces the sixth image on sheet 11. Full prompt, with transparent background enabled:

One square hand-engraved cameo portrait of physicist Richard Feynman, aged 67 during the 1986 Challenger investigation, characteristic wavy swept-back greying hair, clean shaven, intent, thoughtful with furrowed brow, wearing an open-collar shirt and a dark jacket. Very recognizable face, three quarter view gazing to the right of the page. The face fills the image, head through collar, no hands. Style of meticulous old banknote wood engraving, sharply drawn black ink strokes, dramatic large black shadow shapes, cream ivory light on cheeks, a tiny vermilion and antique ochre accent on clothing, bold and legible at a tiny size. Unframed, graceful tapering hatch marks terminating organically at the shoulders, silhouette cut away to fully transparent alpha outside body and hair. No backdrop, badges, lettering or borders. Keep five percent clear margin around all of the art.
