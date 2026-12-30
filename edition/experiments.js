/* Each little exercise is local to the currently open story. */
;(() => {
  const button = (label, attrs = '') => `<button type="button" ${attrs}>${label}</button>`
  const status = text => `<p class="exp-answer" role="status" aria-atomic="true">${text}</p>`
  const press = (control, state) => control.setAttribute('aria-pressed', String(state))

  // Resolve each companion engraving through the same file / offline catalogue
  // as the other night plates. CSS can then swap it without remounting a study.
  function lightSpots(root, id) {
    const spots = ['quill', 'rose', 'quotes', 'scope', 'book']
    for (const mark of root.querySelectorAll('.folio .spot')) {
      const key = mark.matches('.exercise-print') ? id : spots.find(name => mark.classList.contains(name))
      if (key) mark.style.setProperty('--night-spot', `url("${nightPrint('reader-' + key)}")`)
    }
  }

  const studies = new Map([
    ['confirmation', {
      title: 'Can you break the rule?',
      question: 'The numbers <b>2, 4, 6</b> fit a secret rule. Your hunch is “add two.” Which set would you test?',
      controls: `
        <div class="exp-picks" role="group" aria-label="Test a set of numbers">
          ${['4, 6, 8', '1, 4, 9', '9, 7, 5'].map(set => button(set, 'aria-pressed="false"')).join('')}
        </div>
        ${status('Pick a set to see whether it fits.')}`,
      mount(el, answer) {
        const feedback = [
          'Yes. That fits “add two” and “any increasing sequence.” Try a set the two rules disagree on.',
          'Yes! Any increasing sequence fits. Here the jumps are three and five. There goes “add two.”',
          'No. Both “add two” and “any increasing sequence” fail here. Which set could tell them apart?'
        ]
        const choices = el.querySelectorAll('button')
        choices.forEach((choice, i) => choice.addEventListener('click', () => {
          choices.forEach(other => press(other, other === choice))
          answer.textContent = feedback[i]
        }))
      }
    }],
    ['social-proof', {
      title: 'Who tasted the pie?',
      question: 'Six food blogs call the cherry pie “the best in town.” How many independent opinions are you getting?',
      controls: `
        <div class="exp-pair">
          <span class="exp-quotes" aria-hidden="true">${'<i>“</i>'.repeat(6)}</span>
          ${button('Trace the reviews', 'class="exp-switch"')}
        </div>
        ${status('Six glowing write-ups. How many forks?')}`,
      mount(el, answer) {
        const control = el.querySelector('button')
        control.addEventListener('click', () => {
          const traced = el.classList.toggle('exp-traced')
          control.textContent = traced ? 'Show all six' : 'Trace the reviews'
          answer.textContent = traced
            ? 'One writer ate the pie. The other five quoted her. That’s one review in six places.'
            : 'Six glowing write-ups. How many forks?'
        })
      }
    }],
    ['anchoring', {
      title: 'Still a bargain?',
      question: 'You’d pay up to $40 for a desk lamp. The shop has it on sale. Try changing the old price on the tag.',
      controls: `
        <div class="exp-pair">
          <span class="exp-price">
            <span class="sr">Old price</span><s>$240</s>
            <span class="sr">Sale price</span><b>$48</b>
          </span>
          ${button('Change old price', 'class="exp-switch"')}
        </div>
        ${status('Would you buy it at 80% off?')}`,
      mount(el, answer) {
        const old = el.querySelector('s')
        el.querySelector('button').addEventListener('click', () => {
          const lower = old.textContent === '$240'
          old.textContent = lower ? '$60' : '$240'
          answer.textContent = lower
            ? 'Down from $60, it’s 20% off. Less tempting? You’d still pay $48, or $8 over your limit.'
            : 'Down from $240, it’s 80% off. The discount grew. You’d still pay the same $48.'
        })
      }
    }],
    ['sunk-cost', {
      title: 'Does the old bill matter?',
      question: 'Repair your radio for $90 or buy an equally good one for $70. Change what you’ve already spent and compare the totals.',
      controls: `
        <label class="exp-bill">
          <span>Already spent</span>
          <input type="range" min="0" max="500" step="10" value="120" aria-valuetext="$120">
          <b aria-hidden="true">$120</b>
        </label>
        ${status('With repairs you’ll have spent $210 in all. With a replacement, $190. Replacing saves $20.')}`,
      mount(el, answer) {
        const slider = el.querySelector('input')
        const bill = el.querySelector('b')
        slider.addEventListener('input', () => {
          const cost = Number(slider.value)
          bill.textContent = '$' + cost
          slider.setAttribute('aria-valuetext', bill.textContent)
          answer.textContent = `With repairs you’ll have spent $${cost + 90} in all. With a replacement, $${cost + 70}. Replacing saves $20.`
        })
      }
    }],
    ['planning', {
      title: 'Can you finish by noon?',
      question: 'It’s eleven. The birthday cake needs half an hour in the oven. Add the other steps to see when it’ll be ready.',
      controls: `
        <div class="exp-steps" role="group" aria-label="Include steps in the baking plan">
          ${[['Mix', 15], ['Cool', 20], ['Frost', 10]].map(([name, minutes]) =>
            button(`<b>${name}</b> ${minutes} min`, `aria-pressed="false" data-minutes="${minutes}"`)
          ).join('')}
        </div>
        ${status('11:30 am. So far, you’ve counted only the baking time.')}`,
      mount(el, answer) {
        const steps = [...el.querySelectorAll('button')]
        const included = step => step.getAttribute('aria-pressed') === 'true'
        steps.forEach(step => step.addEventListener('click', () => {
          press(step, !included(step))
          const chosen = steps.filter(included)
          const minutes = chosen.reduce((sum, item) => sum + Number(item.dataset.minutes), 30)
          const hour = minutes < 60 ? 11 : 12
          const clock = `${hour}:${String(minutes % 60).padStart(2, '0')} ${hour === 11 ? 'am' : 'pm'}`
          const note = chosen.length === steps.length
            ? 'To finish by noon, start at 10:45.'
            : chosen.length === 0 ? 'You’ve counted only the baking time.' : 'What’s still missing?'
          answer.textContent = `${clock}. ${minutes} minutes in all. ${note}`
        }))
      }
    }]
  ])

  // One new decision for each print. The two answers have their own explanation
  // so readers can compare the consequences of both, in either order.
  const ask = (title, question, best, other, why, alternative) =>
    ({title, question, best, other, why, alternative})
  const decisions = {
    'change-blindness': ask(
      'A second pair of eyes',
      'You’ve lined up two versions of a poster on screen. Which way of switching between them makes a missing flag easier to spot?',
      'Flip instantly from one to the other', 'Flash a blank page between them',
      'The flag seems to blink on and off while the rest of the poster holds still. Your eye gets a tip.',
      'Now the whole poster blinks. That hides the little flicker that would have drawn your eye to the flag.'),
    'decoy-effect': ask(
      'A quiet day at the marina',
      'A sailboat costs $30 for one hour or $50 for two. Which extra offer gives the two-hour rental an easy rival to beat on time and price?',
      'Ninety minutes for $55', 'Thirty minutes for $35',
      'Two hours buys more sailing for less money. The $30 rental is cheaper still, but it can’t beat ninety minutes on time.',
      'Both rentals beat thirty minutes on time. Only the one-hour rental beats it on price. That’s a boost for the short trip.'),
    'zero-price-effect': ask(
      'Next stop, free',
      'Today the fast bus costs $2 and the slow bus is free. Which pair of fares would test the pull of “free” while keeping the cost of saving time the same?',
      '$2.25 fast and 25¢ slow', '$2 fast and 25¢ slow',
      'Both fares rise by a quarter. You’re still paying $2 extra to get there sooner.',
      'The fast bus now costs just $1.75 extra. A switch could mean that’s a price you’re happy to pay.'),
    'peak-end-rule': ask(
      'A tale of two dinners',
      'Both dinners end with the same spectacular dessert, the best part of each. One has a dull first hour, the other an excellent one. Which result suggests the finale got extra weight?',
      'The dinners get equally glowing reviews', 'The dull hour costs the first dinner two stars',
      'The two dinners share a high point and an ending. Matching reviews suggest the first hour counted for very little.',
      'The first hour clearly made a dent in the score, even with that spectacular finish.'),
    'rosy-retrospection': ask(
      'The return trip',
      'A year later, you remember the bicycle tour as two weeks of bliss. Which record could tell you whether you actually felt that way?',
      'Your daily mood ratings from the ride', 'The list of repairs on your bike bill',
      'You can compare today’s recollection with a full set of impressions from the saddle, including the rainy days.',
      'A bill can prove you had four flat tires. Perhaps you loved the excuse to sit in the shade.'),
    'impact-bias': ask(
      'The winner’s diary',
      'On winning the scooter you predict a month of unusually good moods. You’ve kept a daily mood diary for years. How would you check your forecast?',
      'Compare the next month’s entries with a typical month', 'Rate your delight every time you ride',
      'Your prediction covers whole days. Include the ones when the scooter stays in the garage.',
      'You can adore every minute on the scooter and have a perfectly ordinary month. You predicted your overall mood.'),
    'projection-bias': ask(
      'Order for one',
      'You order dinner a day ahead. Which pattern suggests that your appetite while ordering has too much say?',
      'Whenever I order hungry, I can barely finish half', 'When I plan a long hike, I order more and finish it',
      'Hunger today may have led you to overestimate tomorrow’s appetite. Check a few more orders to see if it keeps happening.',
      'You anticipated being hungry after the hike and got the portion right. That sounds like a good forecast.'),
    'denominator-neglect': ask(
      'One ticket, one draw',
      'Every winning ticket pays the same prize. You can pull one ticket at random. Which drum gives you better odds?',
      '3 winners in 50 tickets', '12 winners in 300 tickets',
      'That’s six winners per hundred. The bigger drum offers four per hundred.',
      'The big drum has four times as many winners and six times as many tickets. Its win rate is 4%, against 6% in the small drum.'),
    'simpsons-paradox': ask(
      'Level the playing field',
      'Eve hits 40% of the time one year and 20% the next. Bo hits 30% and then 10%. Give each batter ten turns each year. At those rates, who gets more hits?',
      'Eve', 'Bo',
      'Eve gets four hits plus two. Bo gets three plus one. The same number of turns each year preserves Eve’s lead.',
      'Bo can pull ahead if he gets more of his turns in the good year. With ten turns apiece each year, he trails six hits to four.'),
    'survivorship-bias': ask(
      'The guitar in the attic',
      'Every touring guitarist you ask practiced daily at sixteen. How would you find out what share of the teens who practiced daily went on to tour?',
      'Follow a whole class of young guitarists', 'Interview more touring musicians',
      'Start with everyone who practiced. Now you can count how many made a living from it.',
      'A hundred more stars still leave out the thousands of diligent teenagers who went on to other jobs.'),
    'selection-into-a-program': ask(
      'What did the lessons add?',
      'A dance school has 40 qualified applicants and 20 places. Which comparison would tell you more about its teaching?',
      'Draw lots and follow all 40 dancers', 'Compare graduates with the whole town',
      'A lottery gives equally promising dancers a shot at either group. Compare them a year later, including anyone who quit.',
      'The school can beat the town by holding tough auditions and teaching absolutely nothing.'),
    'sampling-bias': ask(
      'Would a later bus fill up?',
      'You’re considering a midnight route. Where would you ask who needs it?',
      'At workplaces when the late shift ends', 'On the last bus at nine',
      'Now people who clock out after nine get a vote. Ask at several workplaces to cover different shifts.',
      'Anyone still on the job at nine has been very efficiently left out of your survey.'),
    'switching-groups-in-a-trial': ask(
      'The great knitting migration',
      'Beginners draw lots for video or classroom lessons. Many struggling video students move to class. To measure the effect of the original offer, where do you count them?',
      'With the video group', 'With the classroom group',
      'Keep the lottery intact. The offer includes the chance that some students will switch.',
      'Moving the struggling students could make the videos look excellent even if nobody learned a stitch.'),
    'cherry-picking': ask(
      'Three perfect shots',
      'A coach sends three bull’s-eyes as proof of an archer’s accuracy. Which request would help you judge it?',
      'Show the next twenty shots in a row', 'Send another three bull’s-eyes',
      'Set the sample before the arrows fly. Every miss now has a place in the record.',
      'An excellent archer and a very patient editor could both oblige.'),
    'untestable-promises': ask(
      'The miracle fertilizer',
      'Which claim could a gardener actually prove wrong this summer?',
      'Treated trees will bear more fruit by August', 'It works on the fruit or deep in the roots',
      'Compare similar trees with and without treatment. If the treated group bears less fruit, the prediction fails.',
      'A poor harvest can always be credited to marvelous things happening underground. Ask how to measure them.'),
    'causal-shortcuts': ask(
      'Do eggs sell lemonade?',
      'Our hens lay more eggs on days the lemonade stand does brisk business. What would you check first?',
      'Hours of daylight in each season', 'The number of eggs per dollar earned',
      'Long summer days could help both the hens and the stand. Compare days with similar light.',
      'A tidier ratio still leaves summer out of the story. Long days could boost both numbers.'),
    'narrative-bias': ask(
      'Did defeat make a champion?',
      'A film credits a lost final with inspiring a new training routine. Which footage would put the story to the test?',
      'Practice sessions before the loss', 'The locker room after the match',
      'If the routine was already underway, the defeat arrived too late to inspire it.',
      'Tears make good television. They can’t tell you when the new routine began.'),
    'associations-and-contagion': ask(
      'The lucky glove',
      'Two identical new gloves fit equally well. A champion tried one on for a photo. Which should catch more balls on a mechanical test?',
      'Neither has a known advantage', 'The one the champion wore',
      'The photo might raise its auction price. The machine won’t know whose hand was in it.',
      'A player might feel braver in it. A machine is remarkably hard to inspire.'),
    'the-forer-effect': ask(
      '“You hide your doubts well.”',
      'A stranger’s personality reading feels uncannily personal. How could you test whether it singles you out?',
      'Pick yours from five readings before seeing any names', 'List the parts that ring true',
      'Try several rounds. If you keep identifying yours, that tells you more than a high rating for one reading.',
      'A sentence can describe you perfectly and still fit half the neighborhood.'),
    'the-limits-of-introspection': ask(
      'Did the red shoes feel faster?',
      'You picked the red pair and credit the cushioning. Which check would shed more light on the choice?',
      'Try both again with the colors hidden', 'Explain the cushioning in more detail',
      'If your preference disappears when the color does, that’s a clue worth following.',
      'A second explanation may sound more polished without getting you any closer to the cause.'),
    'fluent-explanations': ask(
      'Can you thread the machine?',
      'The demonstration made threading a sewing machine look obvious. You have five minutes before the shop closes. What do you do?',
      'Thread it once with the video off', 'Replay the smoothest part',
      'The first place your hands stop is the question to ask while the shop is open.',
      'Following someone else’s fingers is easier than deciding where yours should go.'),
    'empty-reasons': ask(
      'Why does the loaf cost more?',
      'Which answer gives you a new fact you could check?',
      '“We use twice as much butter.”', '“It’s our premium loaf.”',
      'The baker has named an ingredient and an amount. You can ask what the extra butter costs.',
      '“Premium” gives the higher price a grander name. What actually went into the loaf?'),
    'transfer-of-learning': ask(
      'Does the lesson travel?',
      'A pupil can divide a pizza into thirds. Which question would better test whether she can use fractions somewhere new?',
      'How long is a third of an hour?', 'How would you cut another round pizza?',
      'A clock changes the setting. Twenty minutes demonstrates the idea in a different form.',
      'The same picture can cue the same moves. Try a clock or a length of ribbon.'),
    'information-bias': ask(
      'Flowers by four',
      'Two florists can deliver the same tulips for the same price. The ceremony starts at four. Which detail could change your order?',
      'Their latest guaranteed arrival', 'How many bouquets they sold last year',
      'A florist who promises five o’clock has just made your choice easier.',
      'A busy florist can still arrive in time for the cleanup.'),

    groupthink: ask(
      'Is it safe to launch?',
      'The balloon team’s senior pilot is usually the first to speak. How would you uncover any doubts before takeoff?',
      'Collect private forecasts before discussion', 'Ask for objections by a show of hands',
      'Get independent judgments on paper while a junior pilot can still disagree without an audience.',
      'Raising a hand now means publicly challenging the most experienced person in the basket.'),
    'false-consensus': ask(
      'How hot is too hot?',
      'You love chili oil. Three of your usual pizza companions do too. How would you set the heat for a party of thirty?',
      'Ask everyone who’s coming', 'Use your regular table as a guide',
      'Now the guests who never join you for spicy pizza have a say.',
      'Your pizza companions may be regulars precisely because they share your taste.'),
    'authority-bias': ask(
      'Who should inspect the watch?',
      'A celebrated chef swears by a vintage watch. You want to know if the movement is original. Whose opinion carries more weight?',
      'A repairer who services this model', 'The chef who wore it on television',
      'The repairer can compare the mechanism with others of the same vintage.',
      'The chef can confirm where the watch has been. What’s under the case back takes a different skill.'),
    'halo-effect': ask(
      'Grandmaster or great teacher?',
      'A chess club needs someone to teach beginners. Which audition answers the question more directly?',
      'Teach a child to escape check', 'Beat the strongest club player',
      'Watch what the child can do on a fresh board. That’s a teaching result.',
      'A dazzling win tells you who should play first board. The children are still waiting for a lesson.'),
    liking: ask(
      'The potter knows your name',
      'You’re fond of one potter. How would you test which mug actually feels better in your hand?',
      'Cover the signatures and try both', 'Ask each maker to demonstrate',
      'Hiding the names gives the handles a chance to speak for themselves.',
      'A warm conversation is part of buying a mug. It isn’t part of holding one every morning.'),
    reciprocity: ask(
      'A lift across the harbor',
      'A sailor gives you a free lift, then asks you to sponsor his boat. What would help you choose the amount?',
      'Price the sponsorship before counting the favor', 'Match the sum he suggests as a thank-you',
      'You can value the ride separately. A sincere thank-you needn’t set your advertising budget.',
      'The favor may deserve a return. Why should its price be the figure on a sponsorship form?'),
    'in-group-favoritism': ask(
      'Same tackle, different shirt',
      'Two players commit the same foul. Which replay would better test whether your team colors affect your call?',
      'Show the same play with the jerseys swapped', 'Watch your player in slow motion',
      'If your verdict follows the jersey while the tackle stays identical, the colors made a difference.',
      'A closer view can settle the foul. It leaves your loyalty untouched.'),
    'status-and-envy': ask(
      'One telescope, two proposals',
      'A colleague wants the observing slot you hoped to win. Which test helps separate a weak proposal from a strong rival?',
      'Score it using criteria set before the bids', 'Imagine how winning would affect their career',
      'Decide what makes an observation valuable before you know who gets the credit.',
      'That puts the rival’s success at the center of a decision about the science.'),
    'attribution-error': ask(
      'Another late driver',
      'Your bus arrives twelve minutes late. What would help you judge whether the driver is usually slow?',
      'Compare other drivers on this route at rush hour', 'Ask how irritated the passengers are',
      'If every bus loses twelve minutes at the same junction, the timetable deserves a closer look.',
      'The passengers can tell you the delay was painful. They can’t see through the traffic ahead.'),
    'self-serving-bias': ask(
      'The crooked dartboard',
      'You credit a bull’s-eye to practice and blame a miss on the board. What’s a fairer way to check?',
      'Inspect the board after hits and misses', 'Inspect the board only after a bad round',
      'A tilted board can help a throw as easily as it can hurt one.',
      'If the board only gets inspected when you lose, it can only ever take the blame.'),
    'social-loafing': ask(
      'Who’s pulling?',
      'The rowing coach suspects some crew members ease off in a full boat. Which measure could show it?',
      'Compare each rower’s pull alone and in a group', 'Time one race against another crew',
      'Measure force under comparable conditions. A change in individual effort is what you’re looking for.',
      'A fast crew can carry a passenger. A slow one may simply be rowing into the wind.'),
    'misaligned-incentives': ask(
      'A forest by Friday',
      'A town wants shade in ten years. Which figure would you tie a planting bonus to?',
      'Healthy canopy after several growing seasons', 'Saplings planted by Friday',
      'Living trees need room, water and care. A canopy measure gives the crew reasons to provide all three.',
      'A close-packed row of doomed saplings could earn a handsome bonus.'),
    'rewards-and-motivation': ask(
      'Do they still paint for fun?',
      'A school paid children for each painting. Which observation would best show whether they still enjoy painting on their own?',
      'What they choose in free time once payments end', 'How many pictures they sold during the offer',
      'Compare that choice with what they did before the offer. A drop is possible, never guaranteed.',
      'A pile of paintings tells you the offer worked while it lasted. What happens once the money stops?'),
    'strategic-misrepresentation': ask(
      'The suspiciously short voyage',
      'Two skippers promise a two-hour crossing. Both take four. Which detail points to a deliberate low estimate?',
      'A private four-hour plan written before bidding', 'A log showing the trip took four hours',
      'The earlier plan shows what the skipper expected when making the promise.',
      'The log shows a miss. It can’t tell you what the skipper knew before setting sail.'),
    'the-sleeper-effect': ask(
      'Where did that claim come from?',
      'You remember that a certain candle keeps mosquitoes away. What should travel with the claim in your notes?',
      'Who tested it and how', 'A vivid picture of the candle',
      'If the “study” turns out to be a sales pitch, future you will still have that detail.',
      'A picture makes the candle memorable. Six months later you may still have forgotten who paid for the test.'),

    'contrast-effect': ask(
      'Which tart is sharper?',
      'One judge tries a lemon tart after caramel. Another tries the same tart after grapefruit. How could you tell if the first bite changed the verdict?',
      'Swap the order at a second tasting', 'Give each judge a larger slice',
      'If the ratings follow the first bite when the judges switch, the dessert before the tart matters.',
      'A larger helping changes the portion. Each judge still has a different starting point.'),
    framing: ask(
      'Pick a basket',
      'Two stalls sell 20 peaches for $8. One promises 90% unbruised. The other says two are bruised. Which gives you more good peaches?',
      'Both give you eighteen', 'The stall promising 90% unbruised',
      'Twenty minus two is eighteen. So is 90% of twenty.',
      'The first sign puts the good fruit first. Count the peaches and you’ll find eighteen good ones in either basket.'),
    'first-and-last-impressions': ask(
      'A dozen perfumes',
      'You remember the first scent and the last. Which routine would give the quiet one in the middle a fair hearing?',
      'Rate each scent as you try it', 'Write down favorites after all twelve',
      'A score made at the time gives scent number six a record of its own.',
      'By then you’re testing your memory for the scents as well as your taste in perfume.'),
    salience: ask(
      'The broken teacup',
      'A dramatic spill prompts calls for new cups. What would tell you where a café most often loses crockery?',
      'A week’s tally at every station', 'A replay of the spill from two angles',
      'The dishwasher might be quietly chipping three saucers a day.',
      'Two camera angles still show one cup. Count the quieter breakages too.'),
    'inattentional-blindness': ask(
      'Who saw the cyclist?',
      'Half a class counts passing cars in a film. Half just watches. Which result suggests counting made them miss a cyclist?',
      'Fewer counters report seeing the bike', 'Both groups miss the bike equally often',
      'With the same film and randomly assigned tasks, that gap points to the demands of counting.',
      'The bike might simply have been hard to see. You need a difference between the groups.'),
    'missing-signals': ask(
      'The bird that stayed in',
      'Your cuckoo clock is silent. Before you conclude it’s too early for the bird to appear, what matters?',
      'Whether the chime is switched on', 'How long you’ve owned it',
      'A muted clock can stay silent at noon. Silence only helps if the bird had a chance to call.',
      'An old clock might be unreliable. Even a new one can be set to silent.'),
    'availability-heuristic': ask(
      'How often do chains snap?',
      'A friend’s chain broke halfway down a hill. You’re choosing between two makes. Which figure helps?',
      'Breaks per thousand miles for each make', 'The number of breakdown stories you remember',
      'Distance gives each chain a fair chance to fail. One frightening descent counts once.',
      'A good story is easy to retrieve. A thousand uneventful rides rarely get told.'),
    'the-identifiable-victim': ask(
      'One puppy gets a portrait',
      'Two shelters face the same shortage. One sends a puppy’s photo. Which comparison best tests the effect of showing a face?',
      'Send the same appeal with and without the photo', 'Compare the two shelters’ annual donations',
      'Randomly split one mailing list. Keep the words and the request identical.',
      'The shelters may have different donors, budgets and reputations. The puppy is only one difference.'),
    'news-as-a-sample': ask(
      'Are storms getting worse?',
      'You find twice as many front pages showing storm damage this year. What would settle whether more storms hit the harbor?',
      'Compare weather records using one threshold', 'Count storm photos on the inside pages too',
      'Use the same wind speed and the same recording stations in both years.',
      'More photos might mean the paper hired a photographer. You still need an independent count of storms.'),
    novelty: ask(
      'Will the fern survive?',
      'You watered your first houseplant every morning for a week. When would you decide whether to buy ten more?',
      'After the routine has had time to get boring', 'At the end of that first perfect week',
      'A month of ordinary Tuesdays tells you more about the future of those ten ferns.',
      'The first week tells you how you look after a new plant. Soon it’ll just be a plant.'),
    'affect-heuristic': ask(
      'The parachute film',
      'One skydiving film has a triumphant score. Another shows the same jump in silence. What new evidence does the music give you about the equipment?',
      'None', 'A small reason to trust it more',
      'Your pulse may have changed. The parachute, packing and inspection record are identical.',
      'The score was added after the landing. The equipment never heard a note.'),
    'the-professional-lens': ask(
      'The violin nobody can hear',
      'A violin maker recommends a brighter instrument. Before spending the money, what would test another explanation?',
      'Try the same violin in another hall', 'Ask the maker for a brighter model',
      'A different room can expose an acoustic problem. Keep the player and piece the same.',
      'That tests the proposed remedy before you’ve ruled out the hall.'),
    'when-to-slow-down': ask(
      'A quick comparison',
      'A 500 ml bottle costs $9. A 750 ml bottle costs $14. Which is cheaper per liter?',
      'The smaller bottle', 'The larger bottle',
      'The small one costs $18 per liter. The large one comes to about $18.67.',
      'Bigger often means better value. Here the extra 250 ml costs $5, a little more per drop.'),
    'decision-fatigue': ask(
      'Last pair of boots',
      'After picking a whole winter wardrobe you grab the first boots you see. How could you tell if you really prefer them?',
      'Try the shortlist first thing tomorrow', 'Visit three more shops tonight',
      'Put the same boots first on a fresh day. If the choice holds, you’ve learned something.',
      'More options at the end of the same tiring day may just make the nearest exit more attractive.'),

    'effort-justification': ask(
      'Worth the climb?',
      'A summit can be reached by cable car or on foot. How would you test whether a six-hour climb makes the view seem grander?',
      'Compare ratings from visitors who took each route', 'Ask the hikers how steep the path was',
      'Everyone sees the same valley. For a stronger test, get volunteers to draw lots for their route.',
      'A steeper climb might make the hikers even more invested in a spectacular verdict.'),
    'cognitive-dissonance': ask(
      'The coffee conversion',
      'You rated the coffee bitter. After buying a year’s pass, you call it “bold.” Which detail makes a change of heart most interesting?',
      'You changed your rating before taking another sip', 'The café switched to a different roast',
      'The new information was your commitment. Praising the coffee can make the purchase easier to live with.',
      'A new roast could taste better. The coffee itself has changed.'),
    'endowment-effect': ask(
      'The five-minute cactus',
      'A coin toss decides who gets a cactus and who can buy one. Which result points to ownership changing the price?',
      'Owners ask more than nonowners offer', 'Both groups name the same price',
      'Random assignment makes the gap revealing. Five minutes of ownership can be enough to change a valuation.',
      'Here the cactus has the same price on both sides of the counter.'),
    'loss-aversion': ask(
      'One point each way',
      'A player wins a point by a lucky bounce, then loses one the same way. Which reaction fits the pattern?',
      'Losing hurts more than winning felt good', 'The two bounces cancel out emotionally',
      'The score is level again. The player may still be arguing with the net.',
      'Equal feelings would match the arithmetic. Look for a loss that carries extra weight.'),
    scarcity: ask(
      'The last doughnut',
      'A lone doughnut looks irresistible. Then the baker brings out another dozen. What would suggest the shortage was part of the appeal?',
      'Your craving fades as the tray fills', 'You still want exactly the same doughnut',
      'The icing stayed put. The disappearing urgency is a clue to what made it special.',
      'You might simply like sprinkles. The new supply seems to have made little difference.'),
    'winners-curse': ask(
      'You won the cabin',
      'Ten bidders estimated what a leaky cabin could resell for. All had similar information. Your bid was highest by a mile. Which estimate deserves another look?',
      'Your estimate of the resale price', 'Only the lowest bidder’s estimate',
      'Winning selects the most optimistic bid. Check your assumptions about repairs and resale.',
      'The low estimate could be off too. But the highest bidder is the one about to pay for an error.'),
    'house-money-effect': ask(
      'Two piles of chips',
      'You’ve cashed out $50 in winnings and have $50 from wages. Does risking the winnings reduce the amount you stand to lose?',
      'No, either loss costs $50', 'Yes, only wages count as money lost',
      'Either $50 can pay for groceries. The cashier won’t ask which pile it came from.',
      'Once you can walk away with the money, losing it leaves you $50 poorer.'),
    'opportunity-cost': ask(
      'The trumpet lesson',
      'A free lesson clashes with a $60 shift and a $40 gig. You can only take one, and you’d pick the shift otherwise. What income does the lesson cost?',
      '$60', '$100',
      'The shift is the best alternative you give up. The gig was already off the table.',
      'You can’t earn both fees in the same hour. Count only the shift you would have taken.'),
    'keeping-options-open': ask(
      'One place left in the orchestra',
      'Keeping a violin seat costs $25 this month. Your football fixtures rule out every rehearsal, and seats are available next month. What does the fee buy?',
      'No rehearsal you can attend', 'A place you’d otherwise lose next month',
      'The fee protects an option that expires before you can use it.',
      'Next month’s place is available either way. A real waiting list would change the calculation.'),
    'choice-overload': ask(
      'Still choosing a record?',
      'You have twenty minutes before guests arrive. Every record on the shelf suits the occasion. Which approach cuts the number of comparisons?',
      'Take the first three and pick a favorite', 'Rank every record before playing one',
      'Three choices leave time to hear the music. You’ve already met the important requirement.',
      'A complete ranking answers a much larger question than what to play first.'),
    'default-effect': ask(
      'Do customers want gift wrap?',
      'The shop unticks the free gift-wrap box and orders for wrapping fall by half. What would best measure an active preference?',
      'Require a choice between yes and no', 'Count everyone who left the original tick',
      'Give both answers equal prominence and leave neither preselected.',
      'Leaving the tick could mean enthusiasm, indifference or a rush to catch the train.'),
    'anticipated-regret': ask(
      'A second watermelon',
      'You already have enough fruit. Which thought makes the extra melon a purchase of peace of mind?',
      '“I’d kick myself if anyone went without.”', '“I’ll make sorbet with the extra one.”',
      'You’re picturing a future version of yourself wishing you’d bought it today.',
      'Sorbet gives the extra fruit a job. Listen for the imagined ache of having chosen differently.'),
    'acting-and-standing-by': ask(
      'The doomed geranium',
      'One gardener puts a geranium outside. Another leaves one out. Both know the frost will kill it. Which judgment goes easier on inaction?',
      'Blaming the first gardener more', 'Holding both gardeners equally responsible',
      'The gardener who stood still gets a break even though both knew what would happen.',
      'You’ve given equal weight to two choices with the same known result.'),

    'exponential-growth': ask(
      'A pond with a deadline',
      'The lily pads double every four days. A quarter of the pond is covered this morning. How long until they cover it all?',
      'Eight days', 'Twelve days',
      'Four days gets you to half. Four more gets you to the whole pond.',
      'That would work if you added a quarter each time. In the second stretch the pads add a whole half.'),
    'present-bias': ask(
      'The traveling truffle',
      'On Monday you choose two truffles on Friday over one on Thursday. Which change on Thursday gives the present extra weight?',
      'You switch to one truffle right now', 'You keep waiting for two on Friday',
      'The gap is still a day. The tempting difference is that one truffle is now within reach.',
      'Waiting follows your original plan. Look for a reversal once “Thursday” becomes “today.”'),
    procrastination: ask(
      'The run before breakfast',
      'You put off running because the first few minutes feel awful. What would test whether starting is the sticking point?',
      'Commit to five minutes and allow yourself to stop', 'Plan a longer run for next weekend',
      'Notice how you feel once you’re moving. You may find that five minutes is the whole hurdle.',
      'A longer run makes a lovely plan while next weekend is safely in the future.'),
    'unfinished-tasks': ask(
      'Still packing in your head?',
      'You can’t fetch your passport until morning. Which note gives the unfinished job a definite next step?',
      '“At breakfast, put the passport in my red bag.”', '“Finish packing before the flight.”',
      'A time, an action and a place give you a plan you can leave alone until breakfast.',
      'The reminder leaves you to work out what’s missing all over again.'),
    overconfidence: ask(
      'How many jelly beans?',
      'You give a 90% range for each of 100 jars. Only 62 actual counts land inside. What would you try on the next batch?',
      'Wider ranges', 'Narrower ranges',
      'You wanted roughly ninety hits and got sixty-two. Check for a systematic counting error too.',
      'A narrower interval would have caught even fewer of the counts you missed.'),
    'forecast-quality': ask(
      'Excellent weather service?',
      'It rained on six of thirty days. A forecaster got 23 days right. How did a rival who always predicted dry weather do?',
      'One day better', 'One day worse',
      'Thirty minus six leaves twenty-four dry days. The rival wins without looking out the window.',
      'The rival got all twenty-four dry days right, enough to beat the forecaster by one.'),
    'limits-of-induction': ask(
      'A suspiciously dry lawn',
      'The lawn sprinkler has started at six every morning for a year. Which new fact most changes your prediction for tomorrow?',
      'The water supply will be off until noon', 'It also started at six the year before',
      'The schedule can stay perfectly reliable while the pipes run dry.',
      'Another year supports the pattern under familiar conditions. A shutoff changes those conditions.'),
    'hedonic-adaptation': ask(
      'Has the bike slowed down?',
      'Three months later your new bicycle feels ordinary. Which observation points to getting used to the speed?',
      'Your trip still takes ten fewer minutes', 'The tires have gone soft and the trip takes longer',
      'The time saving is still there. It’s the thrill that’s worn off.',
      'A slower ride could explain the change all by itself. Pump up the tires before blaming familiarity.'),
    expectations: ask(
      'Which dog can learn?',
      'A trainer gives the “promising” dog twice as many practice turns. Which comparison could test whether that extra help made a difference?',
      'Give both dogs equal turns on a new trick', 'Count how often each dog succeeds today',
      'A fresh task with equal practice helps separate the original prediction from the opportunities it created.',
      'The favorite has twice as many chances to succeed and twice as many chances to learn.'),
    'hindsight-bias': ask(
      '“That branch was bound to fall.”',
      'A tree loses a branch in a storm. What best establishes whether the danger looked obvious last week?',
      'The inspection report dated before the storm', 'The inspector’s recollection after seeing the damage',
      'The report preserves what the inspector knew before the branch landed.',
      'The broken branch is now hard to unsee. Memory can make the earlier warning signs seem clearer.'),
    'reconstructed-memory': ask(
      'A bicycle built for two stories',
      'Two witnesses discuss the color of a bicycle before writing statements. What would have kept their accounts more independent?',
      'Write separately before comparing notes', 'Agree on a color, then write separately',
      'Two early accounts let you see which details each person supplied independently.',
      'Separate sheets of paper can still carry the same borrowed detail.'),

    gambler: ask(
      'What if the ball stays out?',
      'A bowl holds one red ball and five blue. You draw a blue ball at random and leave it on the table. What’s the chance of drawing red next?',
      'One in five', 'One in six',
      'Five balls remain, one red. Put the blue ball back and you’re back at one in six, just like rolling the die again.',
      'That works if the blue ball goes back in. Leaving it out changes the mix in a way previous rolls can’t change a die.'),
    'base-rate-neglect': ask(
      'A spot on the apple',
      'Of 100 apples, 5 have worms. All 5 have spots. Another 20 apples have spots but no worms. You pick a spotted apple at random. How likely is a worm?',
      'One in five', 'Certain',
      'Five of the twenty-five spotted apples have worms. The other twenty are false alarms.',
      'Every worm came with a spot, but most spots came without a worm.'),
    'probability-neglect': ask(
      'The dented convertible',
      'The same $1,000 repair is possible on two roads. The odds are one in ten on one road and one in a thousand on the other. How do the average repair costs compare?',
      'A hundred times higher on the first road', 'The same on both roads',
      'Across many trips you’d expect $100 per trip on the first road and $1 on the second.',
      'The dent costs the same when it happens. On the second road it happens a hundredth as often.'),
    'conjunction-fallacy': ask(
      'A very specific downpour',
      'You win if your forecast comes true. Which bet covers at least as many outcomes?',
      'It rains tomorrow', 'It rains tomorrow and the wind breaks my umbrella',
      'Every rainy day with a broken umbrella also pays out on the first bet. A gentle drizzle does too.',
      'The second bet has an extra way to lose. Your umbrella could survive.'),
    'small-samples': ask(
      'A perfect garden',
      'Two seeds out of two sprout from one packet. From another, 90 out of 100 sprout. Which rate changes more after one more failed seed?',
      'The first packet’s rate', 'The second packet’s rate',
      'Two out of three is about 67%, down 33 percentage points. The larger sample loses less than one point.',
      'The second rate moves from 90% to about 89%. The perfect record drops all the way to two in three.'),
    'misleading-averages': ask(
      'Price of a ride',
      'Five rides cost $8, $8, $9, $10 and $65. Which figure better represents what the middle passenger paid after sorting the fares?',
      '$9', '$20',
      'The third fare is $9. Two passengers paid less and two paid more.',
      'That’s the mean. The $65 trip pulls it above what four of the five passengers paid.'),
    'the-will-rogers-phenomenon': ask(
      'Pumpkins on the move',
      'One crate has 2 kg and 4 kg pumpkins. Another has 5 kg and 9 kg pumpkins. Move the 5 kg pumpkin into the first crate. Which average rises?',
      'Both averages', 'Only the first crate’s',
      'The first average goes from 3 to about 3.7 kg. The second rises from 7 to 9 kg. Nothing grew.',
      'The second crate loses its lightest pumpkin. That leaves the 9 kg one all alone.'),
    'clusters-and-coincidences': ask(
      'That song again!',
      'A café plays 30 randomly chosen songs. What gives you more chances to hear an immediate repeat?',
      'Listen for any two neighbors to match', 'Predict that songs 12 and 13 will match',
      'There are 29 neighboring pairs. You gave the coincidence 29 places to show up.',
      'One specified pair gives you one shot. Any matching neighbors would make the same good story.'),
    'regression-to-the-mean': ask(
      'A miraculous bowling tip',
      'A coach gives advice only after a player’s worst game of the month. What would be a fair comparison for the next game?',
      'Games after equally bad scores with no advice', 'The player’s worst score itself',
      'A bounce back may happen without a single tip. Compare recoveries from similar lows.',
      'Even the player’s ordinary game looks brilliant beside the worst one of the month.'),
    'luck-and-skill': ask(
      'One perfect photograph',
      'A photographer caught a kingfisher at the instant it broke the surface. Which test says more about skill?',
      'Compare results from equal numbers of fresh attempts', 'Enlarge the winning photograph',
      'Give several photographers comparable conditions and the same shot budget. See whose timing holds up.',
      'A spectacular frame could be the only keeper in ten thousand tries.'),
    'illusion-of-control': ask(
      'The gumball ritual',
      'You tap the machine twice before turning the dial. Which comparison could test whether tapping helps you get a red gumball?',
      'Assign taps at random over many identical refills', 'Record only what follows a double tap',
      'With the same mix and a no-tap comparison, you can tell whether red appears more often.',
      'You need to know how often red comes out when the machine gets no encouragement.'),
    'outcome-bias': ask(
      'The spare key',
      'Two neighbors hide spare keys under identical flowerpots. Only one gets robbed. Which neighbor took the greater risk, given the same odds and stakes?',
      'They took equal risks', 'The neighbor who was robbed',
      'One suffered a worse result. Both made the same bet with the same information.',
      'You’ve picked the person with the larger loss. Before the robbery, either key was equally exposed.'),
    'ambiguity-aversion': ask(
      'Two jars, one prize',
      'One jar has equal numbers of red and black marbles. The other has an unknown mix. You choose the known jar whether red wins or black wins. What’s the consistent preference?',
      'Knowing the odds', 'Picking the more common color',
      'The attraction survives the change of winning color. The known odds are what stayed constant.',
      'Red and black can’t both be less common in the mystery jar. Something else favors the known jar.'),
    'rare-shocks': ask(
      'The good china',
      'Two shelves have the same small chance of collapse. If one falls, the other is unaffected. How would you reduce the risk of losing all twelve plates at once?',
      'Six plates on each shelf', 'All twelve on one shelf',
      'Both shelves must fail to wipe out the set. The average number of broken plates can stay the same.',
      'One failure can take the whole collection. Splitting the set protects against a total loss.')
  }

  // Shuffle once per visit. Following an article link and returning must not
  // swap the two choices under the reader's fingers.
  const reverse = new Set(Object.keys(decisions).filter(() => Math.random() < .5))

  function decisionControls(id, study) {
    const options = reverse.has(id) ? [study.other, study.best] : [study.best, study.other]
    return `<div class="exp-choices" role="group" aria-labelledby="exp-question-${id}">
      ${options.map((text, i) => button(
        `<span class="exp-letter" aria-hidden="true">${'AB'[i]}</span><span>${escapeText(text)}</span>`,
        'aria-pressed="false"'
      )).join('')}
    </div>${status('')}`
  }

  function mountDecision(el, study, id, answer) {
    const choices = el.querySelectorAll('.exp-choices button')
    choices.forEach((choice, i) => {
      choice.addEventListener('click', () => {
        const right = reverse.has(id) ? i === 1 : i === 0
        choices.forEach(other => press(other, other === choice))
        const verdict = right ? 'Exactly.' : 'Not quite.'
        el.dataset.result = right ? 'yes' : 'no'
        answer.innerHTML = `<span><strong>${verdict}</strong> ${escapeText(right ? study.why : study.alternative)}</span>`
      })
    })
  }

  window.experiments = {
    markup(id) {
      const trial = decisions[id]
      const study = trial || studies.get(id)
      if (!study) return ''
      const print = trial
        ? `<div class="exp-medallion">${img(lookup[id].spots[1], '', 'thumbnail')}</div>`
        : `<img class="spot exercise-print" src="${etching(id)}" alt="">`
      return `<section class="experiment" data-experiment="${id}" aria-labelledby="exp-title-${id}">
        ${print}
        <div class="exp-intro">
          <span class="exp-label">Your turn</span>
          <h2 id="exp-title-${id}">${study.title}</h2>
          <p id="exp-question-${id}">${study.question}</p>
        </div>
        <div class="exp-controls">${trial ? decisionControls(id, trial) : study.controls}</div>
      </section>`
    },
    mount(root, id) {
      lightSpots(root, id)
      const el = root.querySelector(`[data-experiment="${id}"]`)
      if (!el || el.dataset.ready) return
      const answer = el.querySelector('.exp-answer')
      if (decisions[id]) mountDecision(el, decisions[id], id, answer)
      else studies.get(id).mount(el, answer)
      el.dataset.ready = 'true'
    }
  }
})()
