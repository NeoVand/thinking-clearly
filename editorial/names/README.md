# How the name index works

Each family file uses the story ID to connect the text, citations and artwork. Public links and print filenames use the published title. Updating a title changes its URL. Run `node scripts/assemble.cjs` after editing the index.

* **title** sets the published name. Put other established names in **aliases** and useful everyday descriptions in **terms**.
* **aliases** are other names for substantially the same idea. These appear under the title, in the index, in the print edition and in the metadata on shared links. Avoid inventing a second name for symmetry.
* **related** terms sit in the research notes. A mechanism, experiment, opposite effect or special case can help a reader find an entry without being its synonym.
* **terms** capture everyday situations. They are search cues, never printed as formal names.
* **sources** record the editorial references for the topic. They are separate from the numbered citations that support each article’s research notes.

The reading paths are editorial associations for queries, including bibliographic searches and popular expressions. They do not imply that an author coined or endorsed a particular label. A display title or a true alias beats an adjacent term. The [Cognitive Bias Codex](https://commons.wikimedia.org/wiki/File:The_Cognitive_Bias_Codex_-_180%2B_biases,_designed_by_John_Manoogian_III_(jm3).png) and [Your Bias Is](https://www.yourbias.is/) are useful checks on the vocabulary people may encounter elsewhere.

## Field notes

Each short companion essay has its own sharing card and a link under its parent. The build derives the last part of the URL from the note’s title. Use them when folding a concept into an existing label would erase an important distinction. The situations are fictional. The following references help distinguish some easily confused mechanisms.

* [Bar-Eli and colleagues on action bias](https://www.sciencedirect.com/science/article/pii/S0167487006001048) distinguishes the pressure to act from a reluctance to intervene.
* [Hofmann and colleagues on evaluative conditioning](https://pubmed.ncbi.nlm.nih.gov/20438144/) discusses pairing, which need not involve any physical contact.
* [Katz and Allen on outside ideas](https://onlinelibrary.wiley.com/doi/10.1111/j.1467-9310.1982.tb00478.x) examines the not-invented-here syndrome.
* [The Catalogue of Bias on selection](https://catalogofbias.org/biases/selection-bias/) discusses ways the composition of groups affects comparisons.

Search and print checks live in `scripts/qa/finder.cjs`, `scripts/qa/print-room.cjs` and `scripts/qa/sharing.cjs`. Keep book files and private chapter comparisons outside the publication tree.
