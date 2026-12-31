// A quiz uses the scenes in the current collection. Each pair of alternatives
// is chosen for that scene so two overlapping ideas needn't compete for credit.
;(() => {
  const clues = {
    confirmation: ['social-proof', 'cognitive-dissonance', 'You give one review more weight because it supports the decision you already want to make.'],
    'sunk-cost': ['scarcity', 'effort-justification', 'You can’t recover the $300 either way. Letting it decide the repair costs you an extra $40 today.'],
    'social-proof': ['groupthink', 'false-consensus', 'You take the line as evidence of quality. Nobody in it has tasted the ice cream yet.'],
    anchoring: ['winners-curse', 'endowment-effect', 'The $800 asking price makes $650 feel cheap. Recent sales give you a better basis for comparison.'],
    planning: ['procrastination', 'strategic-misrepresentation', 'Your estimate includes the painting but leaves out moving furniture, taping windows and shopping.'],
    gambler: ['illusion-of-control', 'house-money-effect', 'Each roll of a fair die is independent. Your chance of a six is still one in six.'],

    'contrast-effect': ['framing', 'halo-effect', 'The cramped studio makes the second one seem spacious. That feeling can mislead you about how much room you’ll actually have.'],
    framing: ['cherry-picking', 'misleading-averages', 'Both descriptions give the same rate. Hearing about the failures changes how you feel about the service.'],
    'first-and-last-impressions': ['halo-effect', 'decision-fatigue', 'The first and last interviews are easier to remember than the useful detail from one in the middle.'],
    salience: ['social-proof', 'sampling-bias', 'The video grabs attention so quickly that a more widespread billing problem gets overlooked.'],
    'inattentional-blindness': ['missing-signals', 'unfinished-tasks', 'Concentrating on the turns made it possible to miss a dog in plain sight.'],
    'missing-signals': ['framing', 'false-consensus', 'The missing everyday questions are a clue that messages have stopped getting through.'],
    'availability-heuristic': ['news-as-a-sample', 'clusters-and-coincidences', 'One vivid story is easy to recall. That makes the problem seem common even though you know of only one case.'],
    'the-identifiable-victim': ['reciprocity', 'in-group-favoritism', 'Seeing one child’s face makes his need feel more urgent than the other families’ requests.'],
    'news-as-a-sample': ['small-samples', 'the-identifiable-victim', 'The news covers unusual disruptions. Relying on it alone would hide the delays that cost you the most time.'],
    novelty: ['information-bias', 'choice-overload', 'The excitement of trying the new feature made it seem more useful than it proved to be.'],
    'affect-heuristic': ['probability-neglect', 'endowment-effect', 'Your feelings about the orchard influence how seriously you take a possible problem with the house.'],
    'the-professional-lens': ['authority-bias', 'decision-fatigue', 'Your training steers you toward redesigning the sign before you check what blocks the view.'],
    'when-to-slow-down': ['information-bias', 'decision-fatigue', 'Consciously directing every movement can disrupt a skill you’ve practiced until it feels automatic.'],
    'decision-fatigue': ['scarcity', 'keeping-options-open', 'The effort of earlier decisions makes it tempting to accept the easiest option without checking its size.'],
    'change-blindness': ['novelty', 'missing-signals', 'You saw the pot both times. The interruption made it harder to notice the change between shots.'],

    'survivorship-bias': ['luck-and-skill', 'selection-into-a-program', 'If you study only the surviving bakeries, a habit shared by the failed ones can look like the key to success.'],
    'selection-into-a-program': ['expectations', 'switching-groups-in-a-trial', 'The camp selects children who can already paint. You’d need to see their earlier work to judge how much they learned.'],
    'sampling-bias': ['survivorship-bias', 'false-consensus', 'Asking only at lunchtime leaves out many people who might need evening hours most.'],
    'switching-groups-in-a-trial': ['selection-into-a-program', 'the-will-rogers-phenomenon', 'The switches left faster runners in the hill group. Compare the original groups to judge the effect of hill training.'],
    'cherry-picking': ['misleading-averages', 'forecast-quality', 'The owner chose a low starting point to show growth. Earlier records show sales simply returned to normal.'],
    'untestable-promises': ['forecast-quality', 'the-forer-effect', 'If both replies and silence count as success, there’s no result that could prove the coach wrong.'],
    'causal-shortcuts': ['regression-to-the-mean', 'expectations', 'The heat could explain both the new tables and the demand for lemonade. You can’t credit the tables alone.'],
    'narrative-bias': ['conjunction-fallacy', 'the-forer-effect', 'The neat explanation sounds convincing until you compare it with the dates.'],
    'associations-and-contagion': ['endowment-effect', 'in-group-favoritism', 'Learning who owned the desk changes how you feel about it, even though the desk itself is unchanged.'],
    'the-forer-effect': ['false-consensus', 'untestable-promises', 'A description broad enough to fit most people can still feel personal when you recall a time it fit you.'],
    'the-limits-of-introspection': ['self-serving-bias', 'false-consensus', 'Your visits suggest the seat matters more than you realized. A confident explanation can leave out a real influence.'],
    'fluent-explanations': ['empty-reasons', 'authority-bias', 'Following someone’s explanation feels like being able to use the skill without help.'],
    'empty-reasons': ['authority-bias', 'untestable-promises', '“Too small” repeats the claim. A count of people without seats would tell you whether you need more room.'],
    'transfer-of-learning': ['the-professional-lens', 'decision-fatigue', 'You learned to check messages in a quiz. A real text didn’t remind you to use the same skill.'],
    'information-bias': ['choice-overload', 'default-effect', 'The menus can’t change which ferry arrives in time. Gathering extra information cost you the trip.'],

    'base-rate-neglect': ['conjunction-fallacy', 'small-samples', 'The case tells you little about her job. Consider how common students and amateurs are among people carrying violins.'],
    'probability-neglect': ['ambiguity-aversion', 'base-rate-neglect', 'Picturing the broken vase keeps your attention on the damage, even when the odds fall by a factor of a thousand.'],
    'conjunction-fallacy': ['base-rate-neglect', 'false-consensus', 'Every seaside cottage counts as a cottage. Adding a requirement can only keep the odds the same or lower them.'],
    'small-samples': ['selection-into-a-program', 'misleading-averages', 'With so few kicks, one goal would lower her save rate from 100% to about 67%. Two saves tell you little about her usual performance.'],
    'misleading-averages': ['the-will-rogers-phenomenon', 'small-samples', 'One large gift raises the average to ten times what most people gave.'],
    'the-will-rogers-phenomenon': ['regression-to-the-mean', 'misaligned-incentives', 'One group lost its slowest runner and the other gained its fastest. Neither change requires anyone to run faster.'],
    'clusters-and-coincidences': ['narrative-bias', 'illusion-of-control', 'You would have noticed any three guests sharing any date. With 200 guests there are over a million possible trios.'],
    'regression-to-the-mean': ['gambler', 'illusion-of-control', 'An unusually slow day is often followed by a more typical one. Sales might have recovered without the paint.'],
    'luck-and-skill': ['status-and-envy', 'illusion-of-control', 'With 40 people guessing, someone could get all five right by luck. See how often he can repeat it.'],
    'illusion-of-control': ['gambler', 'house-money-effect', 'Choosing the ticket’s position gives you a sense of control. In a fair draw every ticket has the same chance.'],
    'outcome-bias': ['hindsight-bias', 'planning', 'The good result makes the decision look safer than it was. You risked losing photos you couldn’t replace.'],
    'ambiguity-aversion': ['probability-neglect', 'information-bias', 'You settle for a smaller prize to know your chances. Your odds in the second draw might be better.'],
    'rare-shocks': ['misleading-averages', 'limits-of-induction', 'A burst pipe may be unlikely, but storing everything together means one accident can wipe out years of savings.'],
    'denominator-neglect': ['ambiguity-aversion', 'small-samples', 'The bigger bowl has more red beans but a smaller share of reds. Your chance of winning is 7% instead of 10%.'],
    'simpsons-paradox': ['the-will-rogers-phenomenon', 'regression-to-the-mean', 'Ray gets mostly easy flat routes and Jo gets mostly hills. That uneven mix reverses the comparison when you combine their trips.'],

    groupthink: ['social-loafing', 'false-consensus', 'The plan seems unanimous because everyone with doubts keeps quiet to avoid challenging it.'],
    'false-consensus': ['social-proof', 'in-group-favoritism', 'You assumed everyone would share your enthusiasm for an early start without asking them.'],
    'authority-bias': ['social-proof', 'the-sleeper-effect', 'A physics prize gives you little reason to trust her judgment about which language course works fastest.'],
    'halo-effect': ['reciprocity', 'authority-bias', 'An impressive menu leads you to assume the caterer is also punctual. You haven’t checked the delivery record.'],
    liking: ['reciprocity', 'social-proof', 'You like the salesman, so you’re less inclined to question whether the package is worth the money.'],
    reciprocity: ['liking', 'rewards-and-motivation', 'The free sample makes you feel you owe the vendor a purchase, even though you can’t use all the fruit.'],
    'in-group-favoritism': ['attribution-error', 'groupthink', 'The delay is the same. You make an exception for your own team and hold the other team to the deadline.'],
    'status-and-envy': ['social-loafing', 'authority-bias', 'The new singer’s talent threatens your position. That gives you a reason to argue against taking him on.'],
    'attribution-error': ['in-group-favoritism', 'social-loafing', 'You judge her character before considering how little time she has for each person.'],
    'self-serving-bias': ['confirmation', 'luck-and-skill', 'You claim the success and blame circumstances for the failure, even though the recipe and weather stayed the same.'],
    'social-loafing': ['misaligned-incentives', 'groupthink', 'When the whole team shares responsibility, it’s easier to leave most of your share to others.'],
    'misaligned-incentives': ['strategic-misrepresentation', 'social-loafing', 'Staff get credit each time they clear a jam and close a request. Preventing the next jam earns no extra credit.'],
    'rewards-and-motivation': ['effort-justification', 'reciprocity', 'A reward can turn a favorite pastime into work. Without the payment, reading may feel less appealing than before.'],
    'strategic-misrepresentation': ['planning', 'untestable-promises', 'He already knows his estimate is unrealistic and gives it anyway to secure the contract.'],
    'the-sleeper-effect': ['authority-bias', 'hindsight-bias', 'You remember the claim long after forgetting the reason you doubted it. That makes it easier to believe.'],

    'effort-justification': ['sunk-cost', 'the-professional-lens', 'All that work makes it hard to admit you might prefer a croissant someone else made.'],
    'cognitive-dissonance': ['effort-justification', 'hedonic-adaptation', 'Saying you like noise eases the discomfort of making a choice that conflicts with your need for quiet.'],
    'endowment-effect': ['scarcity', 'house-money-effect', 'Once the ticket is yours, even twice what you’d have paid doesn’t feel enough to give it up.'],
    'loss-aversion': ['framing', 'house-money-effect', 'You gained and lost the same amount, but losing it hurt more than finding it pleased you.'],
    scarcity: ['social-proof', 'novelty', 'The jacket fits exactly as it did before. Learning it’s hard to get makes you want it more.'],
    'winners-curse': ['scarcity', 'strategic-misrepresentation', 'Anyone who overestimates the amount of copper has a reason to bid higher. Winning can be a warning that you overpaid.'],
    'house-money-effect': ['gambler', 'endowment-effect', 'The same $60 feels easier to risk because you just won it. You could also keep it and spend it elsewhere.'],
    'opportunity-cost': ['sunk-cost', 'reciprocity', 'The bookcase costs no money, but you give up the chance to spend that afternoon with your sister.'],
    'keeping-options-open': ['choice-overload', 'scarcity', 'Even with shelter from the rain, you pay for a backup because letting the option expire feels uncomfortable.'],
    'choice-overload': ['default-effect', 'scarcity', 'With so many similar shades and no clear way to compare them, it’s easier to postpone the decision.'],
    'default-effect': ['anchoring', 'social-proof', 'A selection was already made for you. Leaving it unchanged means buying something you never planned to order.'],
    'anticipated-regret': ['hindsight-bias', 'keeping-options-open', 'Imagining how you’ll feel if you miss the chance outweighs how you might feel later without money for dinner.'],
    'acting-and-standing-by': ['outcome-bias', 'groupthink', 'Keeping the outdoor plan feels easier to defend, even though doing nothing could leave everyone soaked.'],
    'decoy-effect': ['choice-overload', 'default-effect', 'The medium makes the large look like a bargain even though the price and size of the large haven’t changed.'],
    'zero-price-effect': ['reciprocity', 'decoy-effect', 'The truffle still costs 15¢ more. Your choice changes when the cheaper chocolate becomes free.'],

    'exponential-growth': ['planning', 'limits-of-induction', 'Doubling takes you from a quarter to half in year one. In year two you add a whole half, filling the drive.'],
    'present-bias': ['opportunity-cost', 'novelty', 'The smaller reward becomes more attractive just because you can have it immediately.'],
    procrastination: ['information-bias', 'choice-overload', 'Putting off the apology brings immediate relief even though you know it makes tomorrow’s task harder.'],
    'unfinished-tasks': ['inattentional-blindness', 'keeping-options-open', 'The unresolved seating problem keeps interrupting you. Setting a time to borrow a chair could help you focus.'],
    overconfidence: ['forecast-quality', 'winners-curse', 'Your repeated misses suggest you’re too sure of a narrow estimate. Check past moves before setting a range.'],
    'forecast-quality': ['untestable-promises', 'cherry-picking', 'Last week’s number missed by two buns and the software missed by ten. Compare them over many Tuesdays to see which usually wins.'],
    'limits-of-induction': ['exponential-growth', 'gambler', 'Your past trips were on days when drivers could use the bridge. A change in conditions can break a familiar pattern.'],
    'hedonic-adaptation': ['contrast-effect', 'scarcity', 'You’ve grown used to the view. The sunsets are as beautiful as before, but they bring less excitement.'],
    expectations: ['confirmation', 'false-consensus', 'Your expectation led you to give her fewer chances to speak. That helped produce the silence you predicted.'],
    'hindsight-bias': ['outcome-bias', 'forecast-quality', 'Knowing who won makes the result seem more predictable than it did before the game.'],
    'reconstructed-memory': ['the-sleeper-effect', 'hindsight-bias', 'A detail from your brother’s story became part of what you remember seeing for yourself.'],
    'peak-end-rule': ['novelty', 'hedonic-adaptation', 'The biggest thrill and the ending shape your opinion of the day more than all those hours of waiting.'],
    'rosy-retrospection': ['hindsight-bias', 'hedonic-adaptation', 'Your message records how miserable you were at the time. The trip seems more pleasant in memory.'],
    'impact-bias': ['anticipated-regret', 'status-and-envy', 'You correctly predicted disappointment but overestimated how long it would dominate your day.'],
    'projection-bias': ['present-bias', 'false-consensus', 'You assume the coat you want on an unusually cold day will suit you just as well on an ordinary morning.']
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
