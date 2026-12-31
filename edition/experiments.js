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
      title: 'One more visit',
      question: 'You love an apartment above a bar. It seemed quiet at noon, but tenants say the music keeps them awake from 10 pm to midnight. When would a second visit tell you the most?',
      controls: `
        <div class="exp-picks" role="group" aria-label="Choose a time to visit">
          ${['Noon', '6 pm', '11 pm'].map(set => button(set, 'aria-pressed="false"')).join('')}
        </div>
        ${status('Which visit would test the complaint?')}`,
      mount(el, answer) {
        const feedback = [
          'You already know it can be quiet at noon. Visiting then again leaves the complaint untested.',
          'Six is closer to bedtime, but the music starts at ten. This visit could still give you false reassurance.',
          'At eleven you can hear what the neighbors hear. If the music carries into the bedroom, you’ve found a reason to reconsider.'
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
      question: 'Six food blogs call the cherry pie “the best in town.” Would you count that as six independent reviews?',
      controls: `
        <div class="exp-pair">
          <span class="exp-quotes" aria-hidden="true">${'<i>“</i>'.repeat(6)}</span>
          ${button('Trace the reviews', 'class="exp-switch"')}
        </div>
        ${status('Check how many writers actually tasted the pie.')}`,
      mount(el, answer) {
        const control = el.querySelector('button')
        control.addEventListener('click', () => {
          const traced = el.classList.toggle('exp-traced')
          control.textContent = traced ? 'Show all six' : 'Trace the reviews'
          answer.textContent = traced
            ? 'One writer ate the pie. The other five quoted her. That’s one review in six places.'
            : 'Check how many writers actually tasted the pie.'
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
            : 'The tag says 80% off again. The lamp still costs $48, which is $8 above your limit.'
        })
      }
    }],
    ['sunk-cost', {
      title: 'Does the old bill matter?',
      question: 'Repair your radio for $90 or buy an equally good one for $70. Move the slider to change your past spending. Does it change the cheaper choice?',
      controls: `
        <label class="exp-bill">
          <span>Already spent</span>
          <input type="range" min="0" max="500" step="10" value="120" aria-valuetext="$120">
          <b aria-hidden="true">$120</b>
        </label>
        ${status('The $120 is gone either way. A replacement costs $20 less today.')}`,
      mount(el, answer) {
        const slider = el.querySelector('input')
        const bill = el.querySelector('b')
        slider.addEventListener('input', () => {
          const cost = Number(slider.value)
          bill.textContent = '$' + cost
          slider.setAttribute('aria-valuetext', bill.textContent)
          answer.textContent = `You spent $${cost} either way. Today, repair costs $90 and replacement costs $70. You still save $20 by replacing it.`
        })
      }
    }],
    ['planning', {
      title: 'Can you finish by noon?',
      question: 'You start a birthday cake at 11 am. It bakes for 30 minutes. Last time you also had to mix, cool and frost it. Add those steps to find the real finish time.',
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
            : chosen.length === 0 ? 'You’ve counted only the baking time.' : 'Add the remaining steps to see the finish time.'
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
      'Check the proof',
      'You need to check whether anything besides the price changed on a circus poster. Both versions are lined up. How can you make small changes easier to see?',
      'Switch directly between the two versions', 'Pause on a blank screen between versions',
      'The unchanged parts stay still. If the red flag has disappeared, it seems to blink on and off as you switch.',
      'A blank screen makes the whole image flash. Switch directly between versions so only the changed parts flicker.'),
    'decoy-effect': ask(
      'An hour on the water',
      'One hour of sailing costs $30. Both 90 minutes and two hours cost $50. Once you set aside the 90-minute option, what’s the real decision?',
      'Is a second hour worth $20 to me?', 'Should I take the extra 30 minutes for free?',
      'The useful comparison is $30 for an hour against $50 for two. The second hour costs you $20.',
      'That comparison starts with the $50 rental. If you only need one hour, the $30 trip would save you $20.'),
    'zero-price-effect': ask(
      'The airport shuttle',
      'The fast bus costs $2. The slow shuttle is free. Which price change lets you test the appeal of “free” while keeping the cost of a faster trip the same?',
      '$2.25 for the bus and 25¢ for the shuttle', '$2 for the bus and 25¢ for the shuttle',
      'Both prices rise by a quarter. You still pay $2 extra for the faster ride. Would you choose differently now?',
      'Now the fast ride costs only $1.75 extra. Raise both fares by a quarter to keep the difference at $2.'),
    'peak-end-rule': ask(
      'Another dinner?',
      'You remember a restaurant for its spectacular flaming dessert. It was both the highlight and the last course. Which question helps you decide whether to book again?',
      'How were the service and the earlier courses?', 'How much did I enjoy the dessert?',
      'Remembering the service and the quality of the other dishes gives you a fuller picture of the meal you’d be paying for.',
      'The dessert already stands out. Think back to the service and the earlier courses before you decide to return.'),
    'rosy-retrospection': ask(
      'The return trip',
      'You remember a two-week bike tour as a delight. Before you book the same route, which record would best tell you how much you enjoyed it at the time?',
      'Your diary entries from each day of the trip', 'An itemized bill for the bike repairs',
      'The diary tells you how the trip felt as you lived it. Check whether you enjoyed the difficult days as much as you remember.',
      'A receipt tells you how many tires you fixed. The diary can tell you whether the stops were pleasant breaks or the reason you wanted to go home.'),
    'impact-bias': ask(
      'A week after the win',
      'You’re trying to predict your overall mood a week after winning a scooter. Which picture of next Monday is more useful?',
      'The ride, the workday and the evening at home', 'The moment you turn the key in the morning',
      'The ride is part of the day. Your work and your evening will also affect how Monday feels.',
      'That moment tells you how much you enjoy the scooter. To predict your mood for the whole day, picture what happens after you park it.'),
    'projection-bias': ask(
      'Order for one',
      'You skipped lunch and need to order tomorrow’s dinner by tonight. Tomorrow you’ll eat a normal lunch. When would it help to review the portion size?',
      'After a snack, once my appetite feels normal', 'Right now, while I feel hungriest',
      'A more typical appetite is a better guide to how much dinner you’ll want tomorrow.',
      'Right now you’re hungry enough for two meals. Eat something first, then see whether the same order still makes sense.'),
    'denominator-neglect': ask(
      'One ticket, one draw',
      'Every winner gets the same prize. You can draw one ticket at random. Which drum gives you the better chance of winning?',
      '3 winners in 50 tickets', '12 winners in 300 tickets',
      'Double both numbers in the smaller drum to get 6 winners in 100. Divide both numbers in the larger drum by 3 to get 4 in 100.',
      'The larger drum has 12 winners in 300 tickets, or 4 in 100. The smaller one has 3 in 50, or 6 in 100. You have better odds in the smaller drum.'),
    'simpsons-paradox': ask(
      'The same number of turns',
      'Eve hits 40% of the time one year and 20% the next. Bo hits 30% and then 10%. Give each batter ten turns each year. At those rates, who gets more hits?',
      'Eve', 'Bo',
      'Eve gets four hits plus two. Bo gets three plus one. Equal chances in each season preserve Eve’s lead.',
      'Bo can pull ahead if he gets more of his turns in the good year. With ten turns each per year, he trails by six hits to four.'),
    'survivorship-bias': ask(
      'Life on tour',
      'A film about successful bands suggests that quitting your job to tour helps you earn a living from music. Which comparison would tell you more about the odds?',
      'Compare success rates for all musicians who quit and those who kept their jobs', 'Compare the touring schedules of more successful bands',
      'Including people who left music lets you compare success rates for both groups. Other differences between them could still matter.',
      'Even a longer list of successful bands leaves out musicians who tried touring and couldn’t make a living from it.'),
    'selection-into-a-program': ask(
      'What did the lessons add?',
      'A dance school awards 20 places by lottery among 40 qualified applicants. You have all 40 audition scores. How could you estimate the benefit of winning a place?',
      'Compare how much both groups improve on the same test', 'Compare the graduates’ scores with those of local beginners',
      'The lottery makes the two groups comparable at the start. Test all 40 again, including anyone who left the course.',
      'The school’s applicants may have been better dancers than beginners before lessons started. Compare progress among the lottery winners and the other applicants.'),
    'sampling-bias': ask(
      'The missing riders',
      'A survey aboard a bus finds few complaints about the new steps. The company wants to hear from people who stopped riding because of the steps. What should it do next?',
      'Contact former riders as well as current passengers', 'Survey more passengers on the same buses',
      'Former riders can tell you whether the steps caused them to stop using the service.',
      'A larger survey on board still leaves out anyone who can no longer get on the bus. Contact former riders directly.'),
    'switching-groups-in-a-trial': ask(
      'Who counts in each class?',
      'Beginners draw lots for video or classroom knitting lessons. Some struggling video students move to class. To measure the effect of the original offer, where do their results belong?',
      'With the video group they drew', 'With the classroom group they joined',
      'Counting them with the video group preserves the original lottery. You can still record who switched.',
      'Moving their results to the classroom group makes the video group look stronger simply because its struggling students left.'),
    'cherry-picking': ask(
      'Three perfect shots',
      'A coach sends you a photo of three bull’s-eyes. You want to know how often this archer hits the center. What should you ask for?',
      'The results of the next twenty consecutive shots', 'Photos of the archer’s next twenty bull’s-eyes',
      'Choosing the next twenty shots in advance gives every miss a place in the record. Count how many of the twenty hit the center.',
      'Twenty bull’s-eyes could take twenty shots or two hundred. You need the misses in the count too.'),
    'untestable-promises': ask(
      'The lemon tree tonic',
      'A grower wants to test a tonic on half of a group of similar trees. Which promise gives the grower a clear way to tell if it failed?',
      'By August the treated trees will average more lemons than the others', 'The treatment will help each tree in whichever way it needs most',
      'Count the lemons in August. If the treated trees average the same number or fewer, the promise failed.',
      'Any result could be explained as help you can’t see. Ask for a specific comparison and a date to check it.'),
    'causal-shortcuts': ask(
      'What sold the lemonade?',
      'Your café added outdoor tables during a heat wave. Lemonade sales rose. Which comparison would help separate the effect of the tables from the effect of the heat?',
      'Equally hot days with and without tables', 'Cool days without tables and hot days with them',
      'Comparing equally hot days keeps temperature similar. Differences in sales are then less likely to come from the heat.',
      'Both the seating and temperature change in that comparison. Choose days with similar weather and vary the seating.'),
    'narrative-bias': ask(
      'Did defeat change the training plan?',
      'A documentary says losing a final inspired a team to start a new training routine. What would you check to see if the dates support the story?',
      'Dated training logs from before and after the final', 'Interviews about how upsetting the loss was',
      'If the routine started before the loss, the defeat couldn’t have inspired it. If it started later, the story is possible but still needs evidence.',
      'Players can be upset even if the routine was already in place. Check training dates against the date of the final.'),
    'associations-and-contagion': ask(
      'The lucky glove',
      'Two identical gloves fit equally well. One costs $60. The other costs $100 because a champion wore it once. What would you be paying the extra $40 for?',
      'The connection to the player', 'Evidence that the glove catches balls better',
      'The previous owner may make the glove worth collecting. You can decide whether that connection is worth $40 to you.',
      'A champion wearing the glove once tells you who used it. To judge performance, try both gloves under the same conditions.'),
    'the-forer-effect': ask(
      'Whose report is it?',
      'Five friends each receive a personality report. Before opening yours, how could you check whether it describes you more specifically than the others?',
      'Hide the names and try to identify your own report', 'Open yours and list examples that fit',
      'Comparing all five without names tests whether yours stands out. Finding it once could be luck, so repeat the check if you can.',
      'You might find examples for nearly every report. Compare all five with the names hidden to see whether yours fits you best.'),
    'the-limits-of-introspection': ask(
      'Which shoes feel softer?',
      'You preferred the blue shoes, saying the soles felt softer. You wore thicker socks when trying them than when trying the red pair. How could you check your explanation?',
      'Try both pairs again in the same socks', 'Try each pair again in the socks you wore before',
      'If the difference disappears when the socks are the same, the socks may have influenced your choice.',
      'Repeating the original setup leaves the shoes and socks different. Keep the socks the same so you can compare the shoes.'),
    'fluent-explanations': ask(
      'Threading the machine',
      'You’ve watched someone thread a sewing machine. You have five minutes left with the instructor. How can you find out which steps you still need help with?',
      'Thread it yourself without watching the demonstration', 'Watch the instructor thread it again in slow motion',
      'The first time you hesitate, you have a specific question to ask while the instructor is still there.',
      'A slower demonstration might help you see the steps. Trying them on your own reveals which steps you can do without help.'),
    'empty-reasons': ask(
      'Should we rent a bigger hall?',
      'The club wants to rent a bigger hall. Which reason gives you evidence that last month’s audience needed more space?',
      'We had 80 guests and only 60 seats', 'The hall was too small for our audience',
      'You can check the attendance and seat count. The numbers show a shortfall of 20 seats.',
      '“Too small” repeats the claim. Ask how many people came and how many seats they had.'),
    'transfer-of-learning': ask(
      'From pizza to practice time',
      'You found a third of six pizza slices by dividing six by three. Now you have an hour of music practice. How long is a third of that hour?',
      '20 minutes', '30 minutes',
      'An hour is 60 minutes. Divide 60 by three to get 20 minutes. You used the same rule with a different unit.',
      'Thirty minutes is half an hour. Split 60 minutes into three equal parts and each part lasts 20 minutes.'),
    'information-bias': ask(
      'Flowers by four',
      'Two florists offer the same tulips for the same price. You need them by four today. Which answer could rule out a florist for this order?',
      'The latest time they guarantee delivery today', 'How many bouquets they sold last year',
      'A florist who can only promise delivery by five can’t guarantee the flowers in time. That answer changes your choice.',
      'Last year’s sales don’t tell you whether the flowers will arrive by four. Ask when the florist can guarantee delivery.'),
    groupthink: ask(
      'Dad’s birthday',
      'Your siblings want to agree on a birthday gift without another argument. How can you uncover concerns about a proposed balloon ride?',
      'Ask each sibling privately for a concern before the vote', 'Ask for a show of hands against the ride after everyone votes',
      'Private answers give people room to mention Dad’s fear of heights before anyone feels committed to the plan.',
      'By then someone has to challenge a public decision. Ask privately while the plan is still open to change.'),
    'false-consensus': ask(
      'How hot is too hot?',
      'You and your three usual dinner companions love chili oil. You expect most of the 30 guests at movie night will want it too. How can you check before ordering?',
      'Ask all 30 guests privately to choose plain or spicy', 'Check how often my dinner group orders spicy food',
      'The people who’ll eat the pizza get to answer for themselves. Compare their votes with your original estimate.',
      'Your usual group may eat together because you share the same tastes. Ask the other guests as well before deciding how much to order.'),
    'authority-bias': ask(
      'Who should inspect the watch?',
      'A famous chef has worn a vintage watch for years. You want to know if the mechanism inside is original. Whose experience is more useful?',
      'A repairer who services this model', 'The chef who has worn it every day',
      'The repairer can open the watch and compare its parts with original ones from the same model.',
      'The chef knows how the watch performs in daily use. Identifying replacement parts takes experience with the mechanism inside.'),
    'halo-effect': ask(
      'A chess coach for beginners',
      'You know a candidate is an excellent chess player. What would give you separate evidence that they can teach a beginner?',
      'Watch them teach a child how to get out of check', 'Ask them to beat the club’s strongest player',
      'You can watch how the coach explains a move and check whether the child can use it on a new board.',
      'Winning gives you more evidence of playing skill. To judge teaching, you need to see how the candidate helps a learner.'),
    liking: ask(
      'Judging the mugs',
      'You like one of the potters in a contest. You need to score two mugs for comfort. How can you give both mugs the same test without knowing who made them?',
      'Have someone cover the signatures and mix up the mugs before I try them', 'Ask each potter to show me how to hold their mug',
      'You can try each handle and record your scores before learning which mug belongs to your favorite potter.',
      'The demonstrations could be useful, but you’d still know whose mug you were judging. Hide the signatures and try both yourself.'),
    reciprocity: ask(
      'Back at the dock',
      'After a free sailing trip, your neighbor asks you to help sand his deck on Saturday. You’re grateful but unsure whether you’re free. Which reply gives you time to decide?',
      '“Thanks for the trip. Can I check my calendar and tell you tonight?”', '“Thanks for the trip. Count me in unless I call you.”',
      'You’ve thanked him and set a time to answer. You can check your plans before committing.',
      'You’ve already agreed, so keeping your own plans may now mean backing out. Thank him and set a time to reply instead.'),
    'in-group-favoritism': ask(
      'Same foul, different shirt',
      'You think a tug on a jersey was harmless. Which replay would help you check whether loyalty to your team influenced your call?',
      'The same play with the teams’ colors swapped', 'The original play in slow motion',
      'Only the team colors change. If you call a foul now, your loyalty may have influenced the first decision.',
      'Slow motion can reveal details you missed. To check the effect of loyalty, keep the action identical and switch the team colors.'),
    'status-and-envy': ask(
      'The astronomy exhibition',
      'Your club invited photos of any night sky. After seeing a rival’s excellent moon photo, you want to exclude moon shots. How can you judge the entry fairly this year?',
      'Use the original criteria for every entry, including mine', 'Apply the new exclusion to everyone, including me',
      'The original criteria reflect what the club wanted before anyone knew whose work would stand out.',
      'A new rule can affect everyone and still be motivated by rivalry. Score this year’s entries against the criteria the club announced.'),
    'attribution-error': ask(
      'A late arrival',
      'Your bus is twelve minutes late every morning. How could you check whether rush hour on this route explains the delay?',
      'Compare other drivers on the same route at the same hour', 'Compare the same driver on a quiet afternoon route',
      'If other drivers lose twelve minutes at the same bridge, the route or timetable could explain the pattern.',
      'The afternoon trip changes both the traffic and the route. To see whether others face the same delay, compare drivers on the same morning run.'),
    'self-serving-bias': ask(
      'The crooked dartboard',
      'You credit a bull’s-eye to practice and blame a miss on a tilted board. How could you check both explanations fairly?',
      'Check my throwing technique and the board after hits and misses', 'Check my technique after hits and the board after misses',
      'You’re checking your own contribution and outside conditions in both cases. You could discover a lucky hit or a poor throw.',
      'That gives you credit only for hits and the board blame only for misses. Check both possible causes each time.'),
    'social-loafing': ask(
      'After rowing practice',
      'The crew needs to clean six boats. Last week two people ended up doing most of it. What would make each person’s contribution clear this time?',
      'Assign each boat to a named pair and ask them to check it off', 'Set a finishing time for the whole crew and check all six boats',
      'Each pair knows which boat they’re responsible for and how to show the job is done.',
      'A deadline tells everyone when to finish. It still leaves the work to whoever steps forward. Give each pair a specific boat.'),
    'misaligned-incentives': ask(
      'Shade for walkers',
      'A town wants shade on its walking paths. The crew can earn a planting bonus by putting all the trees beside the parking lot. Which new measure would reward the intended result?',
      'How much of the paths the trees shade after several summers', 'How many trees survive anywhere in town after several summers',
      'The crew now has a reason to plant trees beside the paths and keep them alive. A shaded parking lot alone earns nothing.',
      'Survival matters, but every tree could survive beside the parking lot. Measure shade where people walk.'),
    'rewards-and-motivation': ask(
      'Do they still paint for fun?',
      'A school offers prizes for each painting children finish. Which comparison would help you check whether the children still choose painting for fun?',
      'Free time spent painting before the prizes and after they stop', 'Number of paintings finished before the prizes and while they’re offered',
      'With the same free time and supplies, you can see whether children choose to paint as often once the reward is gone.',
      'Extra paintings during the offer may show that children want prizes. Check what they choose when there’s no prize to earn.'),
    'strategic-misrepresentation': ask(
      'A busy marina',
      'A manager says a fully booked holiday weekend was typical last year. Which record would best help you check what she knew when she made that claim?',
      'Last year’s weekly booking totals she reviewed before the meeting', 'Weekly booking totals for the year after the meeting',
      'The earlier totals show whether the holiday weekend was typical and what information the manager had when she spoke.',
      'Later bookings may reflect a change in demand. Check the figures the manager had already seen for the year she described.'),
    'the-sleeper-effect': ask(
      'The candle recommendation',
      'A podcast host says a candle keeps mosquitoes away, then admits she hasn’t tried it. Which note would help you judge the claim before you recommend it this summer?',
      '“The host says it repels mosquitoes. She hasn’t tried it.”', '“The host recommends this candle for mosquitoes. Check the price in June.”',
      'You’ve kept the claim, the source and the reason for caution together. You can check for independent tests before recommending it.',
      'You’ve recorded the claim and who made it. Add the detail you might forget by June. The host never tried the candle.'),
    'contrast-effect': ask(
      'A second taste',
      'Guests will have lemon tart on its own. You’ve just eaten caramel and the tart tastes too sour. What’s a useful check before changing the recipe?',
      'Drink water, wait and try the tart alone', 'Repeat the caramel and tart tasting',
      'Tasting the tart on its own tells you how it will taste to your guests.',
      'Eating caramel first could make the tart taste unusually sour both times. Try the tart on its own.'),
    framing: ask(
      'Count the peaches',
      'One basket of 20 peaches is labeled “90% unbruised.” Another basket of 20 has two bruised peaches. Which has more unbruised fruit?',
      'They have the same number', 'The basket labeled “90% unbruised”',
      'Both baskets have 18 good peaches and two bruised ones. The two labels describe the same mix.',
      '90% of 20 is 18. Subtract the two bruised peaches from the second basket and you also get 18.'),
    'first-and-last-impressions': ask(
      'Six perfumes',
      'You’re trying six perfumes and want to remember how you felt about each one. When should you record your ratings?',
      'Rate each bottle right after trying it', 'Rank all six from memory at the end',
      'An immediate rating and a short note give you something to compare even if the middle scents fade from memory.',
      'By the end, the first and last scents may be easier to remember. Record each impression while it’s fresh.'),
    salience: ask(
      'The broken teacup',
      'A server drops a tray of cups in front of a full café. You want to cut the cost of breakages. What should you check before spending money on new trays?',
      'Count and price breakages at every station', 'Estimate the cost of this one spill',
      'A dishwasher that chips three saucers every day might cost more than an occasional dropped tray. Compare the totals.',
      'The spill tells you about one accident. Check how often other things break and what they cost before choosing a fix.'),
    'inattentional-blindness': ask(
      'A second look at the park',
      'You scanned the benches for a friend in a red hat. She calls to ask if she left her bike there. You don’t remember seeing one. What should you do?',
      'Scan the benches again for a bike', 'Trust your memory of the first search',
      'The second search directs your attention to the bike. You could have looked right at it while searching for a hat.',
      'You were searching for a hat. A bike could have been in view without your noticing it. Look again for the bike.'),
    'missing-signals': ask(
      'The silent clock',
      'You rely on a cuckoo clock to tell you when to stop practicing. You haven’t heard it chime. What should you do before deciding it’s still early?',
      'Compare the clock with your phone and test the chime', 'Estimate how many songs you usually play',
      'If the clock has stopped or the chime is off, you could keep practicing for hours without hearing a sound.',
      'The number of songs gives a rough estimate. Checking the clock and the chime tells you whether you can trust the silence.'),
    'availability-heuristic': ask(
      'What goes in the bike bag?',
      'You can carry one repair kit. Both types of breakdown would delay you equally. A long walk home after a snapped chain sticks in your mind. Last year you had one snapped chain and five flats. What should you pack for similar rides?',
      'A tire patch kit', 'A spare chain',
      'You had five times as many flats as broken chains. With similar rides and delays, the patch kit is more likely to help.',
      'That walk was memorable. Your log shows that a flat tire was much more common over the same year.'),
    'the-identifiable-victim': ask(
      'One puppy gets a portrait',
      'A shelter can pay for one treatment today. You want to help the puppy in most urgent need. Pickle has a photo and three other puppies have written reports. What should guide the choice?',
      'Ask the vet to compare how long each puppy can wait', 'Treat the puppy whose injury looks worst in the appeals',
      'The vet can assess urgency for all four puppies, including the three you can’t see.',
      'A photo makes Pickle’s injury easy to picture. You still need the same assessment of urgency for all four puppies.'),
    'news-as-a-sample': ask(
      'A season of repairs',
      'Torn sails keep making the sailing club newsletter. The club wants to get boats back on the water sooner. Which record would tell you whether torn sails or broken ropes cost more sailing time this year?',
      'Total days boats spent waiting for each repair', 'Number of reports about each repair in the newsletter',
      'The repair log counts every day boats were unavailable, including delays that never appeared in the newsletter.',
      'A torn sail makes a good photo. A boat can spend weeks waiting for rope without making the news. Compare days lost in the log.'),
    novelty: ask(
      'Seven ways to water a fern',
      'A garden shop will lend you a watering can with seven spray settings for a month. You enjoyed the demonstration. How could you decide whether the extra settings are worth paying for?',
      'Track the settings you still use in the last week', 'Count how many settings you enjoy trying on day one',
      'After a few weeks you’ll know which settings actually help you look after your plants.',
      'The first day tells you how much you enjoy exploring the settings. A few weeks of ordinary use will tell you which ones you need.'),
    'affect-heuristic': ask(
      'The parachute film',
      'A beautiful skydiving video puts you at ease. You were concerned about how often the equipment is checked. Which new information addresses that concern?',
      'The operator’s equipment inspection records', 'More footage of delighted customers landing',
      'The records can show when the equipment was checked. They give you a reason to update your judgment about inspections.',
      'Happy customers can tell you about the experience. Check the inspection records to answer your question about the equipment.'),
    'the-professional-lens': ask(
      'Where’s the buzz?',
      'A violin repairer hears a buzz and suspects a loose seam. A necklace might also be touching the instrument. How could the player check the second explanation?',
      'Remove the necklace and play the same passage', 'Inspect the seams under a brighter light',
      'Playing the same passage without the necklace tests whether contact with the pendant caused the buzz.',
      'Brighter light might help find a loose seam. To test the other explanation, take off the necklace and play again.'),
    'when-to-slow-down': ask(
      'Oil by the liter',
      'You need one liter of oil. One shop sells half a liter for $6. Another sells a full liter for $10. Which offer costs less for the amount you need?',
      'One full bottle at $10', 'Two half-liter bottles at $6 each',
      'The full liter costs $10. The same amount in smaller bottles costs $12, so you save $2.',
      'The $6 price is for half the amount you need. Two bottles cost $12, which is $2 more than the full liter.'),
    'decision-fatigue': ask(
      'The last pair of boots',
      'After an afternoon shopping for your children, you’re tempted to take the first pair of boots you try on. You can come back tomorrow. How could you give the fit a fair check?',
      'Set aside two pairs and try both when rested', 'Try several more pairs before the shop closes',
      'With a short list and a break, you can focus on how each pair fits. Check that your toes have room to move.',
      'More options at the end of a tiring day may make you rush. Set aside the best candidates and check the fit tomorrow.'),
    'effort-justification': ask(
      'Two views of the valley',
      'You want an independent opinion on the view from a long hike and the one from a roadside stop. How should you show a friend the photos?',
      'Show both without naming the routes', 'Describe each route before showing the photos',
      'Your friend can judge the views without knowing which one took you three hours to reach.',
      'The walk matters when choosing a route. If you want a judgment of the views alone, save that detail until after your friend rates them.'),
    'cognitive-dissonance': ask(
      'A change of heart',
      'Before signing a lease, you wrote, “I need quiet to sleep.” Now you say noise won’t be a problem. Which detail gives you fresh evidence for that claim?',
      'You slept well through a busy Friday night there', 'You paid a deposit you can’t get back',
      'You’ve tried sleeping there when the bar is busy. One night won’t settle the question, but it tells you something about the noise.',
      'A deposit gives you a reason to hope the place is quiet. You still need to find out how much noise reaches the bedroom.'),
    'endowment-effect': ask(
      'The raffle swap',
      'You win a cactus. A colleague offers her lunch voucher for it. Which question helps you check whether owning the cactus has changed your preference?',
      'If I’d won lunch, would I trade it for the cactus?', 'How much would a similar cactus cost at the shop?',
      'Reversing the trade keeps the prizes the same and changes which one starts out as yours. If you’d keep either prize, ownership may be influencing you.',
      'Shop prices help if you plan to sell. To check your own preference, imagine starting with the voucher and being offered the cactus.'),
    'loss-aversion': ask(
      'Ten minutes on court',
      'Your club may cut bookings from 60 minutes to 50. You’d pay $8 to keep the full hour. Which comparison best checks how much the idea of a loss matters?',
      'What I’d pay to extend a standard 50-minute booking to 60', 'What I’d pay to extend a standard 60-minute booking to 90',
      'Both choices buy the same final ten minutes. If you pay more to keep them, treating them as yours may be influencing the price.',
      'An extra half hour is a different purchase. Compare the same ten minutes once as a gain and once as a loss.'),
    scarcity: ask(
      'The last doughnut',
      'You’re about to buy the last coconut doughnut when the baker brings out twelve more at the same price. Which reaction suggests that scarcity made it tempting?',
      'I lose interest as soon as the tray fills up', 'I still want the same doughnut just as much',
      'The recipe and price stayed the same. Losing interest when the supply changes is a clue that the shortage was part of the appeal.',
      'If you still want it just as much with a full tray in front of you, there’s little sign that the shortage mattered.'),
    'winners-curse': ask(
      'Repairing the cabin',
      'Your quote to repair a cabin is far below the others. You priced the job assuming all the beams are sound. What should you do before agreeing to a fixed fee?',
      'Recalculate the cost if some beams need replacing', 'Check the arithmetic again using the same list of work',
      'Pricing the missing repairs tests the assumption that made your quote so low. You can then decide whether the fee still covers your costs.',
      'The sums could be perfect and still leave out a costly repair. Estimate what you’d spend if the beams are rotten.'),
    'house-money-effect': ask(
      'A $60 rematch',
      'You had $200 and just won $60 at trivia. To check whether the prize feels easier to risk, which situation should you compare with staking it on a rematch?',
      'I have $260 from work and can stake $60', 'I have $200 from work and can stake $60',
      'Both times you have $260 and could lose $60. The only difference is where the money came from.',
      'With $200 you’d be risking a larger share of your money. Keep the balance at $260 to isolate the effect of winning.'),
    'opportunity-cost': ask(
      'A free trumpet lesson',
      'A free lesson, a $60 work shift and a $40 gig all start at noon. You can do only one. Without the lesson you’d take the shift. How much income do you give up for the lesson?',
      '$60, the pay from the shift', '$100, the pay from the shift and the gig',
      'You’d take the $60 shift if you skipped the lesson. That’s the income you give up by attending.',
      'You couldn’t work the shift and play the gig at the same time. Count only the $60 shift you would have taken.'),
    'keeping-options-open': ask(
      'Saturday mornings',
      'You chose orchestra over football because both meet on Saturday morning. You can pay $25 to hold a place on the team until Friday. Which detail gives you a practical reason to pay?',
      'On Thursday you’ll learn if practice is moving to Sunday', 'On Thursday the team will announce its new uniform',
      'A move to Sunday would let you do both. Holding the place until Friday gives you time to learn whether that’s possible.',
      'A new uniform leaves the schedule conflict in place. What could you learn by Friday that would let you play?'),
    'choice-overload': ask(
      'Dinner music',
      'You want quiet instrumental music so your guests can talk. With ten minutes to choose from a large record collection, how can you narrow the search without losing either requirement?',
      'Pick from the first three quiet instrumental records', 'Pick from the first three records without vocals',
      'Each record meets both needs. You can compare three good candidates and still have time to put one on.',
      'Instrumental music can be loud. Check the volume and the absence of vocals before you make your shortlist.'),
    'default-effect': ask(
      'The birthday collection',
      'You’re about to contribute to a gift. Everyone can choose their own amount. How can you tell whether a prefilled amount nudges you to spend more than you intended?',
      'Write down my amount before opening the form', 'Check what the form suggests, then decide what feels reasonable',
      'Your written amount gives you an independent starting point. If you end up giving more, you can check what changed your mind.',
      'Once you see the suggestion, it can influence what feels reasonable. Decide on an amount first so you have something to compare it with.'),
    'anticipated-regret': ask(
      'Enough for the picnic',
      'You need one watermelon. You’re considering buying two because the first might be unripe. Which question checks the downside of the other choice?',
      'If both are ripe, how likely am I to waste one?', 'If the first is unripe, how hard is it to buy another?',
      'Now you can weigh the risk of wasting a good melon against the risk of having no ripe fruit for the picnic.',
      'That helps you judge the risk of buying one. Also consider what you might regret if you buy two and both are ripe.'),
    'acting-and-standing-by': ask(
      'The cracked pot',
      'A plant is drying out in a cracked pot. You’ve already considered the chance of damaging its roots by repotting it. What else do you need to assess to make a fair comparison?',
      'How likely the plant is to die in the cracked pot', 'How upset the owner might be if repotting goes wrong',
      'Now you can weigh the danger of leaving the plant where it is against the risk of moving it.',
      'The owner’s reaction may matter to you, but it leaves out half the decision. How well will the plant survive if you leave it alone?'),
    'exponential-growth': ask(
      'How long until the pond is full?',
      'Lily pads cover a quarter of a pond. Their coverage doubles every four days. If that rate holds, how long will it take them to cover the whole pond?',
      'Eight days', 'Twelve days',
      'After four days the quarter doubles to a half. After another four days the half doubles to fill the pond.',
      'Twelve days would work if the pads added a quarter every four days. On the second round you need to double a half, which fills the pond.'),
    'present-bias': ask(
      'One truffle now',
      'It’s Friday. You can have one truffle today or two tomorrow. Which comparison keeps the same wait and removes the chance to eat one immediately?',
      'One next Friday or two next Saturday', 'One next Friday or two the following Monday',
      'Both rewards move one week later and the wait for the extra truffle stays at one day. See whether you still want the earlier one.',
      'Waiting from Friday to Monday takes three days. Move both choices forward by the same amount to keep the wait at one day.'),
    procrastination: ask(
      'Muddy shoes',
      'You keep delaying cleaning your shoes because you hate scraping mud off the soles. Which two-minute start tackles the part you’re avoiding?',
      'Scrub the first few grooves on one shoe', 'Lay out my running clothes for tomorrow',
      'You’ve started the unpleasant part without committing to the whole job. When the timer rings, you can decide whether to keep going.',
      'Getting ready for the race is useful, but the part you dread is still untouched. Try scrubbing one small patch first.'),
    'unfinished-tasks': ask(
      'A suitcase on your mind',
      'At choir practice you keep worrying about what to pack. You can’t get to your suitcase until you’re home. Which reminder gives you a clear next step?',
      'When I get home at eight, put my passport in my red bag', 'Before tomorrow’s flight, make sure I’ve packed everything',
      'You’ve named a specific job and a time to do it. That can help you set the thought aside until you get home.',
      'The flight gives you a deadline, but you still have to remember what’s missing. Name the next item and when you’ll pack it.'),
    overconfidence: ask(
      'Counting jelly beans',
      'For each of 100 jars, you wrote a range you were 90% sure would include the true number of beans. Only 62 counts fell inside. What should you try for similar jars?',
      'Check for repeated errors and widen my ranges', 'Keep the ranges as narrow because most counts fell inside',
      'At 90% confidence, you’d expect about 90 counts inside. You got 62. Check your method, then see whether wider ranges get you closer to 90.',
      'A majority would be enough if you’d claimed only a little over 50% confidence. Your target was about 90 out of 100.'),
    'forecast-quality': ask(
      'Thirty days of weather',
      'In 30 days it rained six times. A forecaster correctly predicted rain or dry weather on 23 days. Which method got more days right?',
      'Predicting dry weather every day', 'Using the forecaster’s predictions',
      'There were 24 dry days, so predicting dry weather every day would have been correct 24 times. The forecaster got 23 right.',
      'The forecast was right most days, but it was dry on 24 of the 30 days. Always predicting dry weather would have won by one day.'),
    'limits-of-induction': ask(
      'Sunday watering',
      'A sprinkler has watered the garden at six every Sunday for a year. You’re going away. Which check tells you whether the pattern depends on someone being home?',
      'Find out who or what turns on the water', 'Count how many Sundays it worked the previous year',
      'If a person turns the tap, that person’s absence matters. If a timer does it, you can check the timer before leaving.',
      'Another year of records can confirm the pattern. You still need to know whether someone has to be there for it to continue.'),
    'hedonic-adaptation': ask(
      'Six months of cycling',
      'You’re comparing two bikes for a daily commute. You expect the thrill of a new bike to fade. Which detail gives you a concrete benefit to weigh against the extra cost?',
      'The lighter bike is easier to carry up my stairs every day', 'The brighter bike attracted more attention on my first ride',
      'You’ll still have those stairs in six months. You can decide how much an easier climb each day is worth to you.',
      'The color may still delight you, but a first ride tells you little about that. Look for a benefit you expect to keep using.'),
    expectations: ask(
      'A game of fetch',
      'You expect your nephew to say no to playing fetch. How can you find out what he wants without letting your expectation decide for him?',
      'Offer him a turn, let him decline and wait for his answer', 'Play at the far end of the park and see if he follows',
      'He gets a clear invitation and time to decide for himself. Either answer will tell you more than your guess.',
      'He might hold back because he thinks he wasn’t invited. Give him the same chance you’d offer someone you expected to say yes.'),
    'hindsight-bias': ask(
      'Before the storm',
      'A branch breaks in a storm. You want to know how obvious the danger seemed to you beforehand. Which evidence should you check first?',
      'My dated notes about which branches might fall and why', 'My list of warning signs written after I saw the damage',
      'The earlier notes preserve what worried you at the time. You can see whether you singled out this branch or thought others were at greater risk.',
      'The damage can make a small crack look like a clear warning. Check what you wrote before you knew which branch fell.'),
    'reconstructed-memory': ask(
      'The missing bicycle',
      'You wrote down what you saw when a bicycle disappeared. Another witness now mentions a basket you don’t remember seeing. How should you add that detail?',
      'Keep my notes and record who mentioned the basket', 'Rewrite my account to include the basket with the other details',
      'Your original notes stay intact. Anyone reading them can distinguish what you saw from what the other witness reported.',
      'A combined account could make one person’s observation look like two independent sightings. Mark who supplied the detail.'),
    gambler: ask(
      'How many balls are left?',
      'A bowl holds one red ball and five blue balls. Someone draws a blue ball and keeps it. If you draw at random, what is your chance of getting red?',
      'One in five', 'One in six',
      'One of the five remaining balls is red. Removing a blue ball improved your chance from one in six to one in five.',
      'One in six would be right if the blue ball went back in. The player kept it, so only five balls remain. One of those five is red.'),
    'base-rate-neglect': ask(
      'Spots on the apples',
      'Out of 100 apples, five have worms. All five have spots. Another 20 have spots but no worms. You pick a spotted apple at random. What’s the chance it has a worm?',
      'One in five', 'One in twenty',
      'There are 25 spotted apples altogether. Five of those 25 have worms, or one in five.',
      'One in twenty is the rate for the whole batch. You picked from the 25 spotted apples. Five of those have worms.'),
    'probability-neglect': ask(
      'Two car raffles',
      'Two raffles each offer one identical car. One sells 100 tickets, the other 1,000. Each ticket has an equal chance in its raffle. How do your chances compare if you buy one ticket?',
      'Ten times better in the smaller raffle', 'The same because each raffle has one car',
      'Your ticket is one of 100 in the smaller raffle and one of 1,000 in the larger. The same prize is ten times as likely in the smaller one.',
      'The prize stays the same, but the number of tickets competing for it changes. One in 100 is ten times as likely as one in 1,000.'),
    'conjunction-fallacy': ask(
      'Rain at the picnic',
      'You predict rain and a broken umbrella at tomorrow’s picnic. Your friend predicts rain, whatever happens to the umbrella. Who wins if it rains and every umbrella stays intact?',
      'Only my friend', 'Both of us',
      'Your friend only needed rain. Removing the second requirement gives her an extra way to win.',
      'Rain satisfies one part of your prediction. You also needed a broken umbrella, so only your friend wins.'),
    'small-samples': ask(
      'One more seed',
      'Two of two seeds sprout from one packet and 90 of 100 from another. Plant one more seed from each packet. Neither sprouts. Which packet’s success rate drops more?',
      'The one that started at 100%', 'The one that started at 90%',
      'Two out of three is about 67%, down 33 percentage points. The larger packet drops by less than one point.',
      'The larger packet goes from 90 in 100 to 90 in 101, about 89%. The smaller packet falls from 100% to about 67%.'),
    'misleading-averages': ask(
      'A typical taxi fare',
      'Five taxi rides cost $10, $8, $65, $9 and $8. The mean is $20. What’s the median, the fare in the middle once you sort them?',
      '$9', '$10',
      'The sorted fares are $8, $8, $9, $10 and $65. The $65 trip pulls the mean well above the middle fare of $9.',
      'Put the fares in order first. Two $8 fares come before $9, then $10 and $65. That puts $9 in the middle.'),
    'the-will-rogers-phenomenon': ask(
      'Sorting pumpkins',
      'One crate holds pumpkins weighing 2 and 4 pounds. Another holds pumpkins weighing 5 and 9 pounds. Move the 5-pound pumpkin to the first crate. Which average weight rises?',
      'Both crates’ averages', 'Only the first crate’s average',
      'Five is above the first crate’s average of 3 and below the second’s average of 7. Adding it to one and removing it from the other raises both averages.',
      'Look at the second crate too. Removing the 5-pound pumpkin leaves just the 9-pound one. Its average rises from 7 to 9 pounds.'),
    'clusters-and-coincidences': ask(
      'That song again',
      'A café plays 30 songs in random order, allowing repeats. You’d notice any song that played twice in a row. How many pairs of consecutive songs could match?',
      '29 pairs', '15 pairs',
      'Songs 1 and 2 could match, then 2 and 3, all the way to 29 and 30. Every song after the first gives you another chance.',
      'Fifteen counts separate pairs like 1 and 2, then 3 and 4. You’d also notice songs 2 and 3 matching. There are 29 consecutive pairs.'),
    'regression-to-the-mean': ask(
      'After a bad game',
      'A coach offers a tip after your worst bowling game this month. Your score improves next game. What should you compare that improvement with?',
      'How much I improved after similar lows without advice', 'How much my score changed after an ordinary game',
      'That shows how much you usually recover from a low score on your own. A bigger improvement might be worth investigating.',
      'An ordinary game leaves less room to recover. Look at what followed equally bad games when you had no coaching.'),
    'luck-and-skill': ask(
      'Timing the dive',
      'A photographer wins a contest with a shot of a diving bird. Which test would tell you more about how consistently she can time a shot?',
      'Give each finalist one shot at each of the same ten dives', 'Compare the best ten photos from each finalist’s career',
      'The photographers face the same dives and get equal chances. Count how often each catches the bird hitting the water.',
      'The ten best images could come from 20 attempts or 20,000. Compare fresh attempts and count the misses too.'),
    'illusion-of-control': ask(
      'Two taps for red',
      'You think tapping a gumball machine twice helps you get red. You can refill it with the same mix before each try. Which test would give you a fair comparison?',
      'Flip a coin each time to decide whether to tap', 'Tap every time and count how often I get red',
      'A coin flip gives you both kinds of tries. Compare the share of red gumballs on the tapping turns with the share on the other turns.',
      'Counting reds after tapping tells you only half the story. You also need the rate on turns when you skip the taps.'),
    'outcome-bias': ask(
      'The spare key',
      'Two neighbors each hide a spare key under a flowerpot. They face the same risks and have the same information. A thief finds only one key. Whose original choice was riskier?',
      'Both took the same risk', 'The neighbor whose key was found',
      'Before the thief arrived, the two choices were equally risky. Only their outcomes differed.',
      'That neighbor suffered the worse outcome. Stop the story before the theft and both keys were equally exposed.'),
    'ambiguity-aversion': ask(
      'Two jars, one prize',
      'Red wins. Jar A is half red. You decide you’ll switch to jar B if more than half its marbles are red. The host shows you that 12 of its 20 marbles are red. Which choice meets your rule?',
      'Switch to jar B', 'Stay with jar A',
      'Half of 20 is 10. Jar B has 12 red marbles, so it clears the threshold you set before seeing the count.',
      'Jar A was easier to judge at first. Now you know jar B gives you a 60% chance, above the 50% you required.'),
    'rare-shocks': ask(
      'The good china',
      'Two shelves have the same small chance of collapse. If one falls, the other is unaffected. How could you keep one shelf failure from destroying all twelve plates?',
      'Put six plates on each shelf', 'Put all twelve on one shelf',
      'If one shelf falls, six plates survive on the other. You’ve limited what one accident can cost you.',
      'One shelf might hold up for years. If it does fail, all twelve plates are at risk together.')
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

  // Most problems build on the second scene. These revisit the first.
  const firstScene = new Set(['causal-shortcuts','empty-reasons','cognitive-dissonance'])

  window.experiments = {
    markup(id) {
      const trial = decisions[id]
      const study = trial || studies.get(id)
      if (!study) return ''
      const print = trial
        ? `<div class="exp-medallion">${img(lookup[id].spots[firstScene.has(id)?0:1], '', 'thumbnail')}</div>`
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
      // Leave room to make a choice before revealing the practical step.
      const practice = document.createElement('p')
      practice.className = 'exp-practice'
      practice.hidden = true
      practice.textContent = lookup[id].action
      el.append(practice)
      el.addEventListener('input', () => { practice.hidden = false }, {once:true})
      el.addEventListener('click', event => {
        if(event.target.closest('button'))practice.hidden = false
      })
      if (decisions[id]) mountDecision(el, decisions[id], id, answer)
      else studies.get(id).mount(el, answer)
      el.dataset.ready = 'true'
    }
  }
})()
