// A quiz uses the scenes in the current collection. Each pair of alternatives
// is chosen for that scene so two overlapping ideas needn't compete for credit.
;(() => {
  const clues = {
    confirmation: ['social-proof', 'cognitive-dissonance', 'You trust the one tenant who tells you what you hoped to hear. Does her bedroom face the bar?'],
    'sunk-cost': ['scarcity', 'effort-justification', 'The $300 is gone either way. Paying $180 to fix the bike costs $40 more than buying a better one.'],
    'social-proof': ['groupthink', 'false-consensus', 'Six people in line look like six votes for this stand. They all followed one random choice.'],
    anchoring: ['winners-curse', 'endowment-effect', 'Compared with $800, $650 feels cheap. Compared with what three other buyers paid, it’s $170 extra.'],
    planning: ['procrastination', 'strategic-misrepresentation', 'Twenty minutes per wall covers painting. Your estimate leaves out buying supplies and getting the room ready.'],
    gambler: ['illusion-of-control', 'house-money-effect', 'On each fair roll, all six faces are equally likely. Even after ten misses, the chance of rolling a six is one in six.'],

    'contrast-effect': ['framing', 'halo-effect', 'The first studio sets your standard for “spacious.” The length of your sofa would tell you more.'],
    framing: ['cherry-picking', 'misleading-averages', 'If five parcels in a hundred arrive late, 95 arrive on time. Hearing the same rate in terms of delays makes you hesitate.'],
    'first-and-last-impressions': ['halo-effect', 'decision-fatigue', 'The first and last applicants stand out in memory. The one who caught the mistake gets lost in the middle.'],
    salience: ['social-proof', 'sampling-bias', 'The angry video gets a meeting because it stands out. The quieter complaints about double charges go unread.'],
    'inattentional-blindness': ['missing-signals', 'unfinished-tasks', 'Counting turns took enough attention for you to miss a dog walking right across the stage.'],
    'missing-signals': ['framing', 'false-consensus', 'Even happy customers ask about deliveries. When those questions vanish too, you have a reason to test the form.'],
    'availability-heuristic': ['news-as-a-sample', 'clusters-and-coincidences', 'You can picture one friend’s bedbugs so easily that you start to think infested rooms are common.'],
    'the-identifiable-victim': ['reciprocity', 'in-group-favoritism', 'Seeing the boy in his coat makes his need feel more urgent. The other children may need coats just as badly.'],
    'news-as-a-sample': ['small-samples', 'the-identifiable-victim', 'The cancellations made headlines and cost you an hour. The delays that never made the news cost you over three.'],
    novelty: ['information-bias', 'choice-overload', 'The first thrill of sending weights to your phone wears off. By cake number three, the flour bag works just fine.'],
    'affect-heuristic': ['probability-neglect', 'endowment-effect', 'You’d have worried about the same crack elsewhere. Your delight in the orchard makes the whole house seem safer.'],
    'the-professional-lens': ['authority-bias', 'decision-fatigue', 'You design signs, so you think of drawing a better arrow before checking whether anyone can see the old one.'],
    'when-to-slow-down': ['information-bias', 'decision-fatigue', 'You usually play the chord without thinking. Trying to direct each finger can get in the way.'],
    'decision-fatigue': ['scarcity', 'keeping-options-open', 'After so many choices, it’s tempting to take the suggested oven and skip a quick check of the dimensions.'],
    'change-blindness': ['novelty', 'missing-signals', 'The cut to the butler interrupts your view. That makes the switch from red to blue easy to miss.'],

    'survivorship-bias': ['luck-and-skill', 'selection-into-a-program', 'All four closed bakeries sold sourdough too. You’d miss that clue if you studied only the shops still open.'],
    'selection-into-a-program': ['expectations', 'switching-groups-in-a-trial', 'The children could paint portraits before camp. Compare their first and last portraits to see how much they improved.'],
    'sampling-bias': ['survivorship-bias', 'false-consensus', 'A lunchtime survey misses people who can only come after work, the very people who might want later hours.'],
    'switching-groups-in-a-trial': ['selection-into-a-program', 'the-will-rogers-phenomenon', 'Slower runners left the hill group. Compare the groups as drawn to see the effect of assigning runners to hills.'],
    'cherry-picking': ['misleading-averages', 'forecast-quality', 'Starting the chart when the door was blocked makes a return to normal sales look like a boom.'],
    'untestable-promises': ['forecast-quality', 'the-forer-effect', 'Replies count as success and so does silence. What result would the coach accept as a sign the ad failed?'],
    'causal-shortcuts': ['regression-to-the-mean', 'expectations', 'Heat could explain both the new tables and the extra sales. Even the café without tables sold twice as much.'],
    'narrative-bias': ['conjunction-fallacy', 'the-forer-effect', 'Rain makes a good opening to the story. The email shows you’d already started the novel before that weekend.'],
    'associations-and-contagion': ['endowment-effect', 'in-group-favoritism', 'The desk still fits perfectly. Your dislike of its former owner has rubbed off on the desk itself.'],
    'the-forer-effect': ['false-consensus', 'untestable-promises', 'The report feels personal because you can think of evenings that fit. So can your roommate.'],
    'the-limits-of-introspection': ['self-serving-bias', 'false-consensus', 'You may love the soup and still overlook another reason for going. Your visits also depend on getting the window seat.'],
    'fluent-explanations': ['empty-reasons', 'authority-bias', 'The guide made each step seem obvious. Reading the tide table alone means figuring out which step comes next.'],
    'empty-reasons': ['authority-bias', 'untestable-promises', '“Too small” just repeats “we need more room.” A count of people left standing would give you a reason to move.'],
    'transfer-of-learning': ['the-professional-lens', 'decision-fatigue', 'The quiz told you to look for a fake. The parcel text gave you no such reminder to check the link.'],
    'information-bias': ['choice-overload', 'default-effect', 'Only one ferry arrives in time. Comparing menus can’t change which boat you need, but it can cost you the seat.'],

    'base-rate-neglect': ['conjunction-fallacy', 'small-samples', 'A violin case suggests she plays. Before guessing her job, ask what share of violinists play professionally.'],
    'probability-neglect': ['ambiguity-aversion', 'base-rate-neglect', 'The risk falls to a thousandth of your first estimate. You’re still picturing the same broken vase and offering $20.'],
    'conjunction-fallacy': ['base-rate-neglect', 'false-consensus', 'Every seaside cottage is a cottage. If buying one by the sea is 60% likely, buying any cottage is at least 60% likely.'],
    'small-samples': ['selection-into-a-program', 'misleading-averages', 'If the next kick goes in, she’ll have saved two out of three. One goal takes her from 100% to about 67%.'],
    'misleading-averages': ['the-will-rogers-phenomenon', 'small-samples', 'The $910 gift pulls the average up to $100. Nine of the ten households gave just $10 each.'],
    'the-will-rogers-phenomenon': ['regression-to-the-mean', 'misaligned-incentives', 'The racers lose their slowest runner. The beginners gain their fastest. Both averages rise without anyone speeding up.'],
    'clusters-and-coincidences': ['narrative-bias', 'illusion-of-control', 'Any shared birthday would have caught your eye. With 200 guests, more than a million different trios could match.'],
    'regression-to-the-mean': ['gambler', 'illusion-of-control', 'After an exceptionally slow Saturday, sales might have returned to normal even if you’d left the door alone.'],
    'luck-and-skill': ['status-and-envy', 'illusion-of-control', 'With 40 people making picks, someone could get all five right by chance. How often does he do it again?'],
    'illusion-of-control': ['gambler', 'house-money-effect', 'You can choose where your ticket comes from. In a fair draw, that gives you no control over which ticket wins.'],
    'outcome-bias': ['hindsight-bias', 'planning', 'The photos survived, so skipping the check seems safe. What if that card had held the only copies?'],
    'ambiguity-aversion': ['probability-neglect', 'information-bias', 'You give up a chance at the trip because only the hamper raffle lists the odds. The trip might be easier to win.'],
    'rare-shocks': ['misleading-averages', 'limits-of-induction', 'One burst pipe can wipe out years of rent savings because the band stores every instrument in the same place.'],
    'denominator-neglect': ['ambiguity-aversion', 'small-samples', 'Seven reds look better than one. Count all the beans and the bigger bowl gives you a 7% chance against 10%.'],
    'simpsons-paradox': ['the-will-rogers-phenomenon', 'regression-to-the-mean', 'Jo does better on both types of route. Ray comes out ahead overall because he gets far more of the easier flat trips.'],

    groupthink: ['social-loafing', 'false-consensus', 'The actors want to avoid disagreement. Keeping quiet makes the outdoor plan look more popular than it is.'],
    'false-consensus': ['social-proof', 'in-group-favoritism', 'You enjoy an early start, so you assume the rest of the family will too. Half of them want a later bus.'],
    'authority-bias': ['social-proof', 'the-sleeper-effect', 'Her physics prize impresses you. It tells you little about how well she can judge French courses.'],
    'halo-effect': ['reciprocity', 'authority-bias', 'A beautifully designed menu tells you someone cares about presentation. Can they also get dinner there on time?'],
    liking: ['reciprocity', 'social-proof', 'Swapping dog stories makes you like the salesman. You’re ready to say yes before you even hear the price.'],
    reciprocity: ['liking', 'rewards-and-motivation', 'The free slice makes you feel you owe the vendor a purchase. Would you have bought twelve peaches without it?'],
    'in-group-favoritism': ['attribution-error', 'groupthink', 'Both proposals came in a day late. Only your own team gets a second chance.'],
    'status-and-envy': ['social-loafing', 'authority-bias', 'The new singer could take your solos. Suddenly the number of tenors bothers you.'],
    'attribution-error': ['in-group-favoritism', 'social-loafing', 'Her short answer seems rude until you see the queue. She may simply have very little time per reader.'],
    'self-serving-bias': ['confirmation', 'luck-and-skill', 'You credit your recipe when the pies sell and blame the rain when they don’t. It rained both weeks.'],
    'social-loafing': ['misaligned-incentives', 'groupthink', 'With everyone responsible for the kitchen, it’s easy to wash two spoons and leave twelve pans to someone else.'],
    'misaligned-incentives': ['strategic-misrepresentation', 'social-loafing', 'Staff earn credit for closing requests quickly. Keeping the printer from jamming again earns no extra credit.'],
    'rewards-and-motivation': ['effort-justification', 'reciprocity', 'Paying by the book can make reading feel like a job. Once the money stops, she may enjoy reading less than before.'],
    'strategic-misrepresentation': ['planning', 'untestable-promises', 'The builder knows the windows take eight weeks. He promises six anyway because it helps him win the job.'],
    'the-sleeper-effect': ['authority-bias', 'hindsight-bias', 'You remember what the article promised but forget who paid for it. The claim sounds more convincing months later.'],

    'effort-justification': ['sunk-cost', 'the-professional-lens', 'After a day of folding and rolling dough, it feels good to think the work made your croissants taste better.'],
    'cognitive-dissonance': ['effort-justification', 'hedonic-adaptation', 'You wanted quiet and signed a lease above a bar. Telling yourself you like the noise helps you live with that choice.'],
    'endowment-effect': ['scarcity', 'house-money-effect', 'You wouldn’t pay more than $20 for the ticket. Now that it’s yours, you won’t even sell it for $40.'],
    'loss-aversion': ['framing', 'house-money-effect', 'Finding $20 made you smile. Losing the same amount hurt more, even though you’re back where you started.'],
    scarcity: ['social-proof', 'novelty', 'The sleeves are still too short. Hearing it’s the last jacket in your size makes it more appealing.'],
    'winners-curse': ['scarcity', 'strategic-misrepresentation', 'A dealer who overestimates the copper can easily outbid the others. Winning may mean paying more than it’s worth.'],
    'house-money-effect': ['gambler', 'endowment-effect', 'Once you win the $60, it’s yours to keep. Calling it prize money makes it feel easier to risk.'],
    'opportunity-cost': ['sunk-cost', 'reciprocity', 'The bookcase is free. Picking it up costs you the last afternoon you could have spent with your sister.'],
    'keeping-options-open': ['choice-overload', 'scarcity', 'You already have shelter from the rain. You pay another fee just to keep the ballroom available.'],
    'choice-overload': ['default-effect', 'scarcity', 'Forty similar shades give you so many comparisons to make that you end up putting off the choice.'],
    'default-effect': ['anchoring', 'social-proof', 'The box was already checked. Doing nothing meant paying for a printed ticket and postage you never asked for.'],
    'anticipated-regret': ['hindsight-bias', 'keeping-options-open', 'You can picture regretting a missed backstage visit. It’s harder to picture regretting the purchase at dinnertime.'],
    'acting-and-standing-by': ['outcome-bias', 'groupthink', 'You expect more blame for moving the picnic than for leaving it outside, even if both choices could go wrong.'],
    'decoy-effect': ['choice-overload', 'default-effect', 'The $8 medium makes the $8 large look like a bargain. The large still costs twice what you planned to spend.'],
    'zero-price-effect': ['reciprocity', 'decoy-effect', 'The truffle still costs 15¢ more. A penny off both prices changes your choice because one chocolate is now free.'],

    'exponential-growth': ['planning', 'limits-of-induction', 'Your photos fill a quarter of the drive now, half next year and all of it the year after. Each year you add twice as much.'],
    'present-bias': ['opportunity-cost', 'novelty', 'Two days off sounded better when both choices were in the future. One day wins as soon as you can take it now.'],
    procrastination: ['information-bias', 'choice-overload', 'Closing the email brings relief now. By tomorrow you’ll owe an apology for the delay too.'],
    'unfinished-tasks': ['inattentional-blindness', 'keeping-options-open', 'The missing chair keeps pulling your attention back to dinner. A plan to borrow one could help you follow the movie.'],
    overconfidence: ['forecast-quality', 'winners-curse', 'The kitchen alone needs more boxes than you allowed for the whole move. Repeated misses cast doubt on that 90%.'],
    'forecast-quality': ['untestable-promises', 'cherry-picking', 'Last Tuesday’s total was only two buns off. The software missed by ten. Keep score over more Tuesdays to see which wins.'],
    'limits-of-induction': ['exponential-growth', 'gambler', 'You could count on a seat when drivers had the bridge. Past ferry trips tell you less now that it’s closed.'],
    'hedonic-adaptation': ['contrast-effect', 'scarcity', 'The sunset still fills the sky. As you get used to the view, it takes more to tempt you away from your crossword.'],
    expectations: ['confirmation', 'false-consensus', 'You expect the drummer to keep quiet, so you skip her turn. Her silence now seems to prove you right.'],
    'hindsight-bias': ['outcome-bias', 'forecast-quality', 'The winner seems obvious after the final. Your question before kickoff shows how uncertain you were then.'],
    'reconstructed-memory': ['the-sleeper-effect', 'hindsight-bias', 'The red came from your brother’s story. After hearing it often enough, you remember seeing it yourself.'],
    'peak-end-rule': ['novelty', 'hedonic-adaptation', 'The big drop and the fireworks at the exit count for more in your memory of the day than six hours in line.'],
    'rosy-retrospection': ['hindsight-bias', 'hedonic-adaptation', 'Your message from the tent records a miserable night. Looking back, you remember the trip more fondly.'],
    'impact-bias': ['anticipated-regret', 'status-and-envy', 'You were right that losing would hurt. You overestimated how long the disappointment would fill your days.'],
    'projection-bias': ['present-bias', 'false-consensus', 'You imagine wanting the same warmth on an ordinary commute that you want in a blizzard.']
  };

  const eye = `<svg class="ink-mark spot-eye" viewBox="0 0 36 28" aria-hidden="true" focusable="false">
    <path fill="var(--sclera)" d="M1.6 15.8Q18 -2.5 34.4 15.8Q18 33.5 1.6 15.8Z"/>
    <path fill="var(--stamp-ink)" d="M4.7 12Q3.4 10.5 2.1 7.4L6.9 10.2ZM9.6 8.6Q8.7 6.4 8.4 2.8L12.1 7.3ZM16.6 6.4 18 .3 19.4 6.4ZM23.9 7.3 27.6 2.8Q27.3 6.4 26.4 8.6ZM29.1 10.2 33.9 7.4Q32.6 10.5 31.3 12Z"/>
    <path fill="var(--stamp-ink)" opacity=".6" d="M3.2 15.8 7.5 12Q4.9 15.8 7.5 19.6ZM6.5 15.8Q6.5 13.7 9.2 11.8Q7.2 15.8 9.2 19.8Q6.5 17.9 6.5 15.8ZM32.8 15.8 28.5 12Q31.1 15.8 28.5 19.6ZM29.5 15.8Q29.5 13.7 26.8 11.8Q28.8 15.8 26.8 19.8Q29.5 17.9 29.5 15.8Z"/>
    <g class="spot-iris">
      <circle cx="18" cy="15.8" r="8.2" fill="#28150d"/>
      <circle cx="18" cy="15.8" r="7" fill="#db3b18"/>
      <path fill="#92210f" d="M11 15.8a7 7 0 0 1 14 0C23 9.8 13 9.8 11 15.8Z"/>
      <path fill="#ff9d48" d="M11.8 16 13.8 17 12.3 17.1ZM12.5 18 14.8 18.6 13.5 19.4ZM22.2 17 24.2 16 23.7 17.1ZM21.2 18.6 23.5 18 22.5 19.4Z"/>
      <path fill="#fff7df" d="M17.1 17.9C16.6 15.5 19.2 15.2 19.2 13.2C19.2 11.9 17.4 11.6 16.8 12.5A1.36 1.36 0 1 1 14.5 13.6C14.2 10 21.7 9.8 21.7 13.3C21.7 15.8 18.4 15.9 18.4 17.9Z"/>
      <circle cx="17.8" cy="19.9" r="1.35" fill="#fff7df"/>
    </g>
    <path fill="var(--stamp-ink)" fill-rule="evenodd" d="M0 15.8Q18 -5.2 36 15.8Q18 35.2 0 15.8ZM2.9 15.8Q18 -.25 33.1 15.8Q18 32.6 2.9 15.8Z"/>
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
    const label = correct ? icon('check')+' Correct' : icon('close')+' <span><span class="sr">Incorrect. </span>You chose '+picked.name+'</span>';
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
      const entry = readRoute(link.hash).entry;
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
