const entries = [
  {
    id: 'confirmation', name: 'Confirmation bias', family: 'Evidence',
    question: 'What would change my mind?',
    idea: 'Once we have a hunch, we give evidence that fits it an easier test than evidence that challenges it.',
    cases: [
      ['The sunny apartment', 'You love the kitchen. Five tenants mention the noise. One says she slept fine. By the time you sign the lease, hers is the only review you can quote.', 'Curtains billow through an open window in the sunshine.'],
      ['A second opinion', '“I love this pitch. What do you think?” Your AI assistant loves it too. You count that as a second vote, even though you supplied the first one in the question.', 'A red speech bubble rises from a laptop. A black one echoes it.']
    ],
    limit: 'If the one quiet review is from your exact unit and the others face a busy road, giving it more weight makes sense.',
    action: 'Before reading reviews, write down one deal-breaker. Then search for it by name.',
    note: 'Research distinguishes the evidence people seek from how they judge it. In separate tests, five AI assistants sometimes echoed a user’s stated views. That makes a leading prompt a shaky way to get an independent assessment.',
    sources: [
      ['Nickerson (1998), review of confirmation bias', 'https://psy.ucsd.edu/~mckenzie/nickersonConfirmationBias.pdf'],
      ['Hart et al. (2009), selective exposure to information', 'https://www.apa.org/pubs/journals/releases/bul1354555.pdf'],
      ['Sharma et al. (2024), sycophancy in language models', 'https://proceedings.iclr.cc/paper_files/paper/2024/hash/0105f7972202c1d4fb817da9f21a9663-Abstract-Conference.html']
    ]
  },
  {
    id: 'sunk-cost', name: 'Sunk cost fallacy', family: 'Value',
    question: 'Would I still choose this today?',
    idea: 'Time or money we can’t get back can persuade us to spend even more, long after the next step has stopped being worthwhile.',
    cases: [
      ['One more repair', 'A shop quotes $180 to fix your old bike. A similar bike in better shape costs $140. You approve the repair because you’ve already spent $300 on this one.', 'A wrench turns a nut on the front wheel of a red bicycle.'],
      ['The wrong size', 'Twelve evenings into a sweater, you try it on. It’s too small. You keep knitting the second sleeve because unraveling the first feels unbearable.', 'Two knitting needles pop out of a ball of red yarn.']
    ],
    limit: 'If a $25 repair buys another year of riding, keeping the bike may be the better deal. That year is still ahead of you.',
    action: 'Cover up the old receipts. Compare what each choice costs from today and what you’ll get in return.',
    note: 'Past spending can influence both how much we use a purchase and whether we invest more. The size of the effect varies with the decision.',
    sources: [['Roth, Robbert & Straus (2015), review of the sunk cost effect', 'https://link.springer.com/content/pdf/10.1007/s40685-014-0014-8.pdf']]
  },
  {
    id: 'social-proof', name: 'Social proof', family: 'Influence',
    question: 'Who made up their own mind?',
    idea: 'We take other people’s choices as clues. When everyone copies the same person, a crowd can look like dozens of independent opinions.',
    cases: [
      ['The long line', 'Two ice cream stands open. A family of six picks one at random. You join the longer line for the better ice cream. Now the next person sees seven votes.', 'A striped awning unfurls over an ice cream stand.'],
      ['The first sticker', 'Your team votes on three posters. Poster A picks up the first few stars. You liked C, but now you wonder what you missed. You put your star on A too.', 'Gold stars pile up on the first of three posters.']
    ],
    limit: 'If six friends try both flavors separately and all pick the pistachio, you’ve learned something about the ice cream.',
    action: 'Have everyone write down a choice in private. Reveal the votes together, then compare reasons.',
    note: 'In a randomized experiment on a social news site, an initial positive rating increased later ratings on average. Responses differed across topics, and negative ratings had a different effect.',
    sources: [['Muchnik, Aral & Taylor (2013), a randomized experiment on social influence', 'https://pubmed.ncbi.nlm.nih.gov/23929980/']]
  },
  {
    id: 'anchoring', name: 'Anchoring', family: 'Attention',
    question: 'Who picked the first number?',
    idea: 'The first number we see can pull our estimate toward it, even when that number tells us very little.',
    cases: [
      ['The used camera', 'The seller asks $800. You talk her down to $650 and leave pleased. That evening you find three recent sales of the same model in similar condition for $480.', 'A camera with a red price tag extends its bellows and flashes.'],
      ['The tasting', 'The baker shows you a $900 wedding cake, then asks what a simpler one might cost. You guess $600. The price on the next page is $325.', 'A wedding cake grows taller as tiers and red roses appear.']
    ],
    limit: 'A recent sale of the same camera with the same lens is a useful starting point. Its value comes from how closely it matches.',
    action: 'Write down a fair range before opening the quote. Find two independent comparisons to support it.',
    note: 'In a multi-site replication, changing the comparison number shifted estimates across four questions. In bargaining studies, focusing on your own target could weaken the effect of a first offer.',
    sources: [
      ['Klein et al. (2014), Many Labs replication project', 'https://www.research.unipd.it/bitstream/11577/2688304/1/ManyLabs.2014.SP.fulltext.pdf#page=7'],
      ['Galinsky & Mussweiler (2001), first offers in negotiations', 'https://pubmed.ncbi.nlm.nih.gov/11642352/']
    ]
  },
  {
    id: 'planning', name: 'Planning fallacy', family: 'Time',
    question: 'How long did it take last time?',
    idea: 'We picture the steps going smoothly and predict an early finish, even when similar jobs have always taken longer.',
    cases: [
      ['One coat by lunch', 'You can roll a bedroom wall in twenty minutes. You promise the room by noon. At eleven, you’re still scraping tape off the trim from the last paint job.', 'A roller paints a broad red stripe across a wall.'],
      ['The half-hour show', 'The interview runs thirty minutes. You allow an hour to edit it. The last three episodes each took a day once you included fact-checks and guest approvals.', 'A studio microphone swings into view on its cord.']
    ],
    limit: 'An earlier deadline can be reasonable if this guest has already approved the transcript. Count the time that step usually takes.',
    action: 'Start with the actual finish times of three similar jobs. Change your estimate only for differences you can name.',
    note: 'In a series of studies, people’s predictions for their own tasks tended to be optimistic. In one study, linking the current task to relevant past experience improved predictions.',
    sources: [['Buehler, Griffin & Ross (1994), predictions of task completion', 'https://web.mit.edu/curhan/www/docs/Articles/biases/67_J_Personality_and_Social_Psychology_366%2C_1994.pdf']]
  },
  {
    id: 'gambler', name: 'Gambler’s fallacy', family: 'Chance',
    question: 'Can the next roll remember?',
    idea: 'After a streak, it feels as if the opposite result is due. If the game stays the same and each turn is independent, the streak changes nothing.',
    cases: [
      ['Waiting for six', 'You need a six to get your last piece home. Ten rolls without one feel like good news. On a fair die, your next roll still gives you one chance in six.', 'A red game piece hops across a checkered board.'],
      ['The prize bowl', 'Every visitor draws a ball, puts it back and mixes the bowl. A dozen people have missed the red one. You hurry over before someone takes “your” win.', 'A red ball drops into a bowl full of blue balls.']
    ],
    limit: 'If players keep the blue balls they draw, the red ball makes up more of what remains. Now a miss really does improve your odds.',
    action: 'Ask what changed between turns. Check whether anything was removed, added or altered.',
    note: 'In Maryland lottery data, betting on a number dropped just after it was drawn. The pattern fits the fallacy. The data alone cannot tell us each player’s motive.',
    sources: [['Clotfelter & Cook (1991), lottery play after a winning draw', 'https://www.nber.org/papers/w3769']]
  }
];

const pictures = {
  confirmation: {
    line: 'We favor evidence that fits what we already believe.',
    thought: '“See? I knew it.”',
    example: 'You love the apartment. Five reviews mention noise. You trust the one that says it’s quiet.',
    art: 'A red bird stands out among black birds inside a red spectacle lens.'
  },
  'social-proof': {
    line: 'A whole crowd can be copying one person’s guess.',
    thought: '“They must know.”',
    example: 'You pick the ice cream stand with the longest line. So did everyone else.',
    art: 'One red goose faces us as the entire flock looks the same way.'
  },
  anchoring: {
    line: 'The first price you hear can pull your estimate toward it.',
    thought: '“Down from $800!”',
    example: 'At $650, down from $800, the camera feels cheap. It’s $480 next door.',
    art: 'An iron anchor holds a hot-air balloon down.'
  },
  'sunk-cost': {
    line: 'We keep spending because we’ve already spent so much.',
    thought: '“We’ve come this far.”',
    example: 'You pay $180 to fix a $140 bike because you’ve already spent $300 on it.',
    art: 'A man pours more coins into his own sinking paper boat.'
  },
  planning: {
    line: 'We picture a smooth run and forget the usual delays.',
    thought: '“Done by lunch.”',
    example: 'You budget an hour to paint the room. It takes an hour just to tape the windows.',
    art: 'A short straight ladder stands beside a long winding mountain road.'
  },
  gambler: {
    line: 'Ten misses don’t make a six more likely on the next roll.',
    thought: '“I’m due a six.”',
    example: 'After ten misses you feel due for a six. A fair die still gives you one chance in six.',
    art: 'An ivory die rests on vermilion paper.'
  }
};
const sequence = Object.keys(pictures).map(id => {
  const n = entries.findIndex(e=>e.id===id);
  return { ...entries[n], ...pictures[id], plate:n, spots:[6+2*n,7+2*n] };
});
