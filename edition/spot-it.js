// A quiz uses the scenes in the current collection. Each pair of alternatives
// is chosen for that scene so two overlapping ideas needn't compete for credit.
;(() => {
  const clues = {
    confirmation: ['social-proof', 'cognitive-dissonance', 'One review outweighs five others because it tells you what you want to hear.'],
    'sunk-cost': ['scarcity', 'effort-justification', 'The $300 is gone either way. Would you buy this bike today for $180?'],
    'social-proof': ['groupthink', 'false-consensus', 'The queue looks like six recommendations. It began with one guess.'],
    anchoring: ['winners-curse', 'endowment-effect', 'The seller picked $800. That number is doing most of the bargaining.'],
    planning: ['procrastination', 'strategic-misrepresentation', 'You timed the roller. The clock also runs at the hardware store.'],
    gambler: ['illusion-of-control', 'house-money-effect', 'A fair die still gives you one chance in six, even after ten misses.'],

    'contrast-effect': ['framing', 'halo-effect', 'The last studio shrank the yardstick you used to judge this one.'],
    framing: ['cherry-picking', 'misleading-averages', 'Both promises describe the same deliveries. Only the wording changed.'],
    'first-and-last-impressions': ['halo-effect', 'decision-fatigue', 'The interview’s opening and closing crowded out the useful bit in the middle.'],
    salience: ['social-proof', 'sampling-bias', 'One loud complaint grabs attention before anyone counts the quiet ones.'],
    'inattentional-blindness': ['missing-signals', 'unfinished-tasks', 'The dog was in plain sight. Counting turns used up your attention.'],
    'missing-signals': ['framing', 'false-consensus', 'Complaints can stop because the problems vanished or because the inbox did.'],
    'availability-heuristic': ['news-as-a-sample', 'clusters-and-coincidences', 'One vivid story comes to mind so easily that bedbugs seem common.'],
    'the-identifiable-victim': ['reciprocity', 'in-group-favoritism', 'Putting a face to one child’s need changes how you divide the money.'],
    'news-as-a-sample': ['small-samples', 'the-identifiable-victim', 'A canceled train makes a better headline. That quiet little delay costs you time every day.'],
    novelty: ['information-bias', 'choice-overload', 'The scale still sends numbers. The fun of trying it wore off.'],
    'affect-heuristic': ['probability-neglect', 'endowment-effect', 'The orchard puts you in a generous mood about structural damage.'],
    'the-professional-lens': ['authority-bias', 'decision-fatigue', 'A sign designer spots a chance to make a sign. The hedge gets a free pass.'],
    'when-to-slow-down': ['information-bias', 'decision-fatigue', 'The hands knew the piece. Giving them step-by-step orders got in the way.'],
    'decision-fatigue': ['scarcity', 'keeping-options-open', 'By the time you get to the oven, you’re ready to be done choosing.'],
    'change-blindness': ['novelty', 'missing-signals', 'You saw both teapots. The cut made it easy to miss the switch between them.'],

    'survivorship-bias': ['luck-and-skill', 'selection-into-a-program', 'Count the closed shops too and sourdough loses its reputation for saving bakeries.'],
    'selection-into-a-program': ['expectations', 'switching-groups-in-a-trial', 'The admissions test picked good painters before the first lesson.'],
    'sampling-bias': ['survivorship-bias', 'false-consensus', 'A noon vote leaves out the very people who might need evening hours.'],
    'switching-groups-in-a-trial': ['selection-into-a-program', 'the-will-rogers-phenomenon', 'Compare the original groups. The tired runners’ departure flatters the hill squad.'],
    'cherry-picking': ['misleading-averages', 'forecast-quality', 'Start the chart before the scaffolding went up. The boom turns into a recovery.'],
    'untestable-promises': ['forecast-quality', 'the-forer-effect', 'Full or empty, the inbox proves the campaign worked. What would count as failure?'],
    'causal-shortcuts': ['regression-to-the-mean', 'expectations', 'Hot weather could explain both the extra tables and the thirst.'],
    'narrative-bias': ['conjunction-fallacy', 'the-forer-effect', 'The rain makes a fine origin story. The first three chapters spoil it.'],
    'associations-and-contagion': ['endowment-effect', 'in-group-favoritism', 'Your feelings about a former owner rub off on a perfectly good desk.'],
    'the-forer-effect': ['false-consensus', 'untestable-promises', 'A description that covers both moods will fit most of the class.'],
    'the-limits-of-introspection': ['self-serving-bias', 'false-consensus', 'Your feet may know more than you do about the appeal of that window seat.'],
    'fluent-explanations': ['empty-reasons', 'authority-bias', 'Following a clear explanation can feel like knowing how to read the tide table yourself.'],
    'empty-reasons': ['authority-bias', 'untestable-promises', '“Too small” just repeats the claim. A head count would give you a reason.'],
    'transfer-of-learning': ['the-professional-lens', 'decision-fatigue', 'The scam changed outfits. You learned to spot it in an email.'],
    'information-bias': ['choice-overload', 'default-effect', 'Only one ferry works. The lunch menu can’t change which boat you need.'],

    'base-rate-neglect': ['conjunction-fallacy', 'small-samples', 'Start by counting students and soloists. They both carry violin cases.'],
    'probability-neglect': ['ambiguity-aversion', 'base-rate-neglect', 'The chance of breakage fell a thousandfold. Your offer didn’t budge.'],
    'conjunction-fallacy': ['base-rate-neglect', 'false-consensus', 'Every seaside cottage is already included in “any cottage.”'],
    'small-samples': ['selection-into-a-program', 'misleading-averages', 'One goal on the next penalty would take her save rate from 100% to 67%.'],
    'misleading-averages': ['the-will-rogers-phenomenon', 'small-samples', 'The arithmetic works. The suggested gift is still ten times what most people gave.'],
    'the-will-rogers-phenomenon': ['regression-to-the-mean', 'misaligned-incentives', 'One team lost its slowest runner. The other gained its fastest.'],
    'clusters-and-coincidences': ['narrative-bias', 'illusion-of-control', 'With 200 guests, more than a million different trios could have surprised you.'],
    'regression-to-the-mean': ['gambler', 'illusion-of-control', 'After an extreme low, an ordinary Saturday would look like a triumph for yellow paint.'],
    'luck-and-skill': ['status-and-envy', 'illusion-of-control', 'Forty people had a shot at looking like a genius. Try the winner again next week.'],
    'illusion-of-control': ['gambler', 'house-money-effect', 'Picking the position of a ticket feels like picking its odds.'],
    'outcome-bias': ['hindsight-bias', 'planning', 'Getting the photos back this time makes skipping the check seem safe.'],
    'ambiguity-aversion': ['probability-neglect', 'information-bias', 'You’ll settle for a smaller prize just to know your chances of winning.'],
    'rare-shocks': ['misleading-averages', 'limits-of-induction', 'One flood can wipe out years of savings because every instrument shares a basement.'],
    'denominator-neglect': ['ambiguity-aversion', 'small-samples', 'Seven red beans look generous until you count the white ones. Your chances drop from 10% to 7%.'],
    'simpsons-paradox': ['the-will-rogers-phenomenon', 'regression-to-the-mean', 'Ray gets mostly flat routes. Jo spends four trips in five pedaling uphill.'],

    groupthink: ['social-loafing', 'false-consensus', 'Everyone keeps quiet to preserve agreement. Three private doubts never meet.'],
    'false-consensus': ['social-proof', 'in-group-favoritism', 'You took a poll of one and booked a bus for everyone.'],
    'authority-bias': ['social-proof', 'the-sleeper-effect', 'You trusted a physicist’s opinion about French on the strength of a physics prize.'],
    'halo-effect': ['reciprocity', 'authority-bias', 'A talent for choosing typefaces wins the caterer a reputation for punctuality.'],
    liking: ['reciprocity', 'social-proof', 'Being fond of the seller makes it easier to skip questions about the price.'],
    reciprocity: ['liking', 'rewards-and-motivation', 'A small gift creates a surprisingly large sense of debt.'],
    'in-group-favoritism': ['attribution-error', 'groupthink', 'The delay is identical. Whose team missed the deadline makes all the difference.'],
    'status-and-envy': ['social-loafing', 'authority-bias', 'A brilliant tenor looks less appealing when he might take your solo.'],
    'attribution-error': ['in-group-favoritism', 'social-loafing', 'You judged the librarian’s character before you saw the queue.'],
    'self-serving-bias': ['confirmation', 'luck-and-skill', 'You give yourself the credit for success and the weather the blame for failure.'],
    'social-loafing': ['misaligned-incentives', 'groupthink', 'On a shared chore, a two-spoon contribution can hide behind a dozen clean pans.'],
    'misaligned-incentives': ['strategic-misrepresentation', 'social-loafing', 'The desk earns credit for closing tickets. Fixing the printer would have earned just one.'],
    'rewards-and-motivation': ['effort-justification', 'reciprocity', 'A price on every book can turn a favorite pastime into an unpaid job when the money stops.'],
    'strategic-misrepresentation': ['planning', 'untestable-promises', 'The builder knows six weeks won’t work. That’s a sales pitch dressed as an estimate.'],
    'the-sleeper-effect': ['authority-bias', 'hindsight-bias', 'The claim survives in memory longer than the reason you doubted it.'],

    'effort-justification': ['sunk-cost', 'the-professional-lens', 'A whole Sunday of folding butter makes it harder to admit the pastry is a brick.'],
    'cognitive-dissonance': ['effort-justification', 'hedonic-adaptation', 'Once you’re committed, revising your opinion of the noise is easier than moving.'],
    'endowment-effect': ['scarcity', 'house-money-effect', 'The moment you own the ticket, you ask for more than you’d have paid.'],
    'loss-aversion': ['framing', 'house-money-effect', 'The prospect of losing $20 hurts more than finding it pleased you.'],
    scarcity: ['social-proof', 'novelty', 'The sleeves haven’t grown. The supply has shrunk.'],
    'winners-curse': ['scarcity', 'strategic-misrepresentation', 'Winning an auction can mean you made the biggest overestimate in the room.'],
    'house-money-effect': ['gambler', 'endowment-effect', 'The same $60 feels easier to risk because you just won it.'],
    'opportunity-cost': ['sunk-cost', 'reciprocity', 'The price of the bookcase is an afternoon with your sister.'],
    'keeping-options-open': ['choice-overload', 'scarcity', 'You’re paying for the chance to change a decision you’ve already made.'],
    'choice-overload': ['default-effect', 'scarcity', 'Every extra shade adds comparisons. Eventually it’s easier to leave empty-handed.'],
    'default-effect': ['anchoring', 'social-proof', 'The preselected box turned doing nothing into an order.'],
    'anticipated-regret': ['hindsight-bias', 'keeping-options-open', 'You’re buying relief from the “if only” you imagine feeling tomorrow.'],
    'acting-and-standing-by': ['outcome-bias', 'groupthink', 'Leaving lunch outside is a decision too. It just feels easier to defend.'],
    'decoy-effect': ['choice-overload', 'default-effect', 'Nobody has to buy the $8 medium. Just seeing it makes the $8 large look like a bargain.'],
    'zero-price-effect': ['reciprocity', 'decoy-effect', 'The truffle still costs 15¢ more. Now the plain chocolate has one extra selling point. It’s free.'],

    'exponential-growth': ['planning', 'limits-of-induction', 'A quarter becomes half, then full. The second year eats twice as much space.'],
    'present-bias': ['opportunity-cost', 'novelty', 'The smaller reward gets a lot more tempting when you can take it right now.'],
    procrastination: ['information-bias', 'choice-overload', 'Every time you postpone the apology, you get another dose of instant relief.'],
    'unfinished-tasks': ['inattentional-blindness', 'keeping-options-open', 'That missing chair keeps calling you back to a problem you haven’t settled.'],
    overconfidence: ['forecast-quality', 'winners-curse', 'Nine to eleven sounds precise. How often do your 90% ranges actually fit?'],
    'forecast-quality': ['untestable-promises', 'cherry-picking', 'Last Tuesday makes a useful rival. See which prediction wins over many Tuesdays.'],
    'limits-of-induction': ['exponential-growth', 'gambler', 'Your track record covers mornings when the bridge was open.'],
    'hedonic-adaptation': ['contrast-effect', 'scarcity', 'Even a glorious sunset can become part of the wallpaper.'],
    expectations: ['confirmation', 'false-consensus', 'Skipping her turn helped produce the silence you predicted.'],
    'hindsight-bias': ['outcome-bias', 'forecast-quality', 'Knowing the final score makes the result feel obvious in retrospect.'],
    'reconstructed-memory': ['the-sleeper-effect', 'hindsight-bias', 'Your brother’s story supplied the red paint in a memory that feels like yours.'],
    'peak-end-rule': ['novelty', 'hedonic-adaptation', 'The biggest thrill and the grand finale get more say in your verdict than all that waiting.'],
    'rosy-retrospection': ['hindsight-bias', 'hedonic-adaptation', 'The trip looks much sunnier in your memory than it did in your messages home.'],
    'impact-bias': ['anticipated-regret', 'status-and-envy', 'You knew losing would sting. You overestimated how long it would spoil your mood.'],
    'projection-bias': ['present-bias', 'false-consensus', 'You let the coldest version of yourself choose a coat for a much warmer day.']
  };

  const eye = `<svg class="spot-eye" viewBox="0 0 36 28" aria-hidden="true">
    <path d="M1 16Q18-3 35 16Q18 35 1 16Z" stroke-width="2.5"/>
    <path d="M5 7L3 5M11 4 10 1.8M18 3V.9M25 4 26 1.8M31 7 33 5"/>
    <circle cx="18" cy="16" r="8" fill="var(--red)" stroke-width="1.4"/>
    <path d="M15.5 14a2.6 2.6 0 1 1 4.1 2.1q-1.6.9-1.6 1.9M18 21v.1" stroke="var(--paper)" stroke-width="2.2"/>
  </svg>`;
  const check = `<svg class="ink-mark" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M1 12L4 9.5 9 14.9Q14 7 23 1L23.5 3Q15 12 10 23Z"/>
  </svg>`;
  const button = () => `<button type="button" class="spot-toggle" aria-pressed="false">
    ${eye}<span>Guess the bias</span>
  </button>`;

  function options(entry) {
    const [a,b] = clues[entry.id];
    const choices = [entry, lookup[a], lookup[b]];
    for(let i=2;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [choices[i],choices[j]]=[choices[j],choices[i]];
    }
    return choices;
  }

  function reveal(box,entry,picked,focus) {
    const correct = entry === picked;
    const label = correct ? check+' Correct' : icon('close')+' <span><span class="sr">Incorrect. </span>You chose '+picked.name+'</span>';
    box.className = 'spot-result';
    box.innerHTML = `<span class="spot-mark ${correct?'spot-yes':'spot-no'}" id="mark-${entry.id}">${label}</span>
      <a href="${pathFor(entry)}" aria-describedby="mark-${entry.id} why-${entry.id}">
        ${entry.name} ${icon('next')}
      </a>
      <p id="why-${entry.id}">${clues[entry.id][2]}</p>`;
    if(focus){
      box.querySelector('a').focus({preventScroll:true});
      box.scrollIntoView({block:'nearest'});
    }
  }

  // Answers make every row taller. Keep the
  // first unobscured story heading in place as all the rows above it change.
  function bookmark(deck) {
    const edge = 0;
    if(deck.getBoundingClientRect().top >= edge){
      const y = scrollY;
      return () => window.scrollTo(0,y);
    }
    const titles = deck.querySelectorAll('h2');
    const index = [...titles].findIndex(el=>el.getBoundingClientRect().top >= edge);
    const position = () => index<0 ? deck.getBoundingClientRect().bottom :
      deck.children[index].querySelector('h2').getBoundingClientRect().top;
    const before = position();
    return () => window.scrollBy({top:position()-before,behavior:'instant'});
  }

  // One run per visit. Filters and opening a story keep
  // previous guesses and the order of choices on unanswered scenes intact.
  const runs = new WeakMap();
  function paint(root,content) {
    const toggle = root.querySelector('.spot-toggle');
    const deck = root.querySelector('.deck');
    const on = root.classList.contains('spot-on');
    toggle.onclick = () => {
      const restore = bookmark(deck);
      root.classList.toggle('spot-on');
      paintWall();
      restore();
    };
    toggle.setAttribute('aria-pressed',String(on));
    toggle.querySelector('span').textContent = on ? 'Show answers' : 'Guess the bias';
    root.querySelectorAll('.spot-tally').forEach(bar=>bar.remove());
    if(!on)return;

    if(!runs.has(root))runs.set(root,new Map());
    const round = runs.get(root);
    const current = [];
    const tally = document.createElement('div');
    tally.className = 'spot-tally';
    tally.innerHTML = `<span class="spot-prompt">Which idea fits each scene?</span>
      <progress class="spot-progress" aria-hidden="true" value="0" max="${activeList.length}"></progress>
      <span class="spot-score" role="status" aria-atomic="true"></span>`;
    deck.before(tally);
    const finish = document.createElement('div');
    deck.after(finish);

    function update() {
      const answered = current.filter(q=>q.pick);
      const correct = answered.filter(q=>q.pick===q.entry).length;
      const done = answered.length===current.length;
      tally.querySelector('.spot-progress').value = answered.length;
      tally.querySelector('.spot-score').textContent = done ? correct+' of '+current.length+' correct' :
        answered.length+' of '+current.length+' answered';
      if(!done){
        const remaining = current.length - answered.length;
        finish.className = 'spot-tally spot-continue';
        finish.innerHTML = `<span>${remaining} to go</span><button type="button">
          Next unanswered ${icon('next')}</button>`;
        finish.querySelector('button').onclick = () => {
          const choice = deck.querySelector('.spot-options button');
          choice.focus({preventScroll:true});
          choice.closest('.spot-card').scrollIntoView({block:'center'});
        };
        return;
      }
      finish.className = 'spot-tally spot-finish';
      finish.innerHTML = `<span>${correct} of ${current.length} correct</span><button type="button">
        ${icon('surprise')} Try again</button>`;
      finish.querySelector('button').onclick = () => {
        for(const q of current)round.delete(q.entry);
        paintWall();
        deck.querySelector('button').focus({preventScroll:true});
        deck.scrollIntoView({block:'start'});
      };
    }

    for(const link of content.querySelectorAll('a.vignette')){
      const entry = lookup[link.getAttribute('href').split('/')[1]];
      if(!round.has(entry)) round.set(entry,{entry,choices:options(entry)});
      const q = round.get(entry);
      current.push(q);
      const card = document.createElement('article');
      card.className = 'spot-card vignette';
      card.setAttribute('aria-labelledby','scene-'+entry.id);
      const scene = link.querySelector('.incident');
      scene.dataset.answer = entry.name;
      scene.querySelector('h2').id = 'scene-'+entry.id;
      scene.querySelector('p').id = 'story-'+entry.id;
      scene.querySelector('b').remove();
      const box = document.createElement('div');
      box.setAttribute('role','group');
      box.setAttribute('aria-labelledby','scene-'+entry.id);
      box.setAttribute('aria-describedby','story-'+entry.id);
      card.append(link.querySelector('.example-print'),scene,box);
      link.replaceWith(card);
      if(q.pick){
        reveal(box,entry,q.pick,false);
        continue;
      }
      box.className='spot-options';
      for(const [i,choice] of q.choices.entries()){
        const key = document.createElement('button');
        key.type='button';
        key.innerHTML = `<span aria-hidden="true">${'ABC'[i]}</span>${choice.name}`;
        key.onclick = () => {
          q.pick = choice;
          reveal(box,entry,choice,true);
          update();
        };
        box.append(key);
      }
    }
    update();
  }

  window.spotIt = { button, paint };
})();
