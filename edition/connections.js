// Each caption belongs to the link between two ideas. The reading order can change independently.
window.connections = {
  // Evidence
  "confirmation": [
    ["cherry-picking", "Of six tenant reviews, which one makes it into the rental ad?"],
    ["affect-heuristic", "That sunny kitchen can make the street outside sound quieter."],
    ["cognitive-dissonance", "Watch what happens to your opinion of the noise after you sign."]
  ],
  "survivorship-bias": [
    ["sampling-bias", "A survey of working bakers will miss everyone who hung up their apron."],
    ["luck-and-skill", "A thousand unknown bands may have followed the headliner’s recipe for success."],
    ["selection-into-a-program", "Some success stories get a head start at the admissions desk."]
  ],
  "selection-into-a-program": [
    ["switching-groups-in-a-trial", "Even a fair draw can produce unfair comparisons once students switch classes."],
    ["expectations", "Tell a teacher who shows promise and see who gets extra practice."],
    ["small-samples", "How much can two star pupils tell you about a school?"]
  ],
  "sampling-bias": [
    ["survivorship-bias", "Try asking the restaurants that closed what they’d put on the menu."],
    ["false-consensus", "Polling your friends can be a roundabout way of asking yourself."],
    ["news-as-a-sample", "An ordinary commute is a hard sell to a camera crew."]
  ],
  "switching-groups-in-a-trial": [
    ["selection-into-a-program", "A course can look brilliant just by admitting brilliant students."],
    ["the-will-rogers-phenomenon", "Move one runner and both squads can post faster averages by lunch."],
    ["simpsons-paradox", "How can a courier beat a rival on hills and flats yet lose overall?"]
  ],
  "cherry-picking": [
    ["confirmation", "It’s easier to love a chart when it ends exactly where you hoped."],
    ["framing", "Keep every number and you can still change the story with a headline."],
    ["forecast-quality", "Ask the forecaster for the bad Tuesdays too."]
  ],
  "untestable-promises": [
    ["forecast-quality", "A useful forecast lets you settle the bet when the results come in."],
    ["the-forer-effect", "A prediction that fits every future has a cousin that fits every personality."],
    ["empty-reasons", "Listen closely when the explanation seems to repeat the promise."]
  ],
  "causal-shortcuts": [
    ["regression-to-the-mean", "After a dreadful Saturday, even a fresh coat of paint can look profitable."],
    ["selection-into-a-program", "A medal can earn a dancer the very shoes credited with her win."],
    ["expectations", "Sometimes the prediction itself gives the result a shove."]
  ],
  "narrative-bias": [
    ["rosy-retrospection", "In the best version of the camping story, how long did the rain last?"],
    ["conjunction-fallacy", "Each extra detail gives a satisfying prediction one more way to be wrong."],
    ["causal-shortcuts", "Did the extra tables sell the lemonade, or was it just hot?"]
  ],
  "associations-and-contagion": [
    ["liking", "Would you give that chipped mug a prize if the potter were less charming?"],
    ["illusion-of-control", "Wear the lucky glove long enough and it may get credit for the catch."],
    ["endowment-effect", "A desk can gain value simply because its owner happens to be you."]
  ],
  "the-forer-effect": [
    ["confirmation", "Last Friday’s quiet evening fits your horoscope beautifully, but what about Saturday’s party?"],
    ["untestable-promises", "A fortune teller with a prediction for every outcome has an excellent record."],
    ["unfinished-tasks", "How did the fortune teller know you had an unfinished project?"]
  ],
  "the-limits-of-introspection": [
    ["narrative-bias", "A tidy explanation of your motives can be a lovely little work of fiction."],
    ["cognitive-dissonance", "Signing a lease can give you a new appreciation for street noise."],
    ["self-serving-bias", "Funny how clearly we remember our contribution when the pies sell out."]
  ],
  "fluent-explanations": [
    ["transfer-of-learning", "Can you still spot the rule when it shows up outside the classroom?"],
    ["overconfidence", "A smooth lesson can leave you very sure of your next test score."],
    ["empty-reasons", "A phrase can roll off the tongue without explaining a thing."]
  ],
  "empty-reasons": [
    ["fluent-explanations", "A polished speaker can make a missing step hard to hear."],
    ["untestable-promises", "Can the salesman name a result that would prove his tonic useless?"],
    ["authority-bias", "A distinguished title can save a speaker the trouble of explaining."]
  ],
  "transfer-of-learning": [
    ["the-professional-lens", "What happens when you apply the lesson you know best to absolutely everything?"],
    ["when-to-slow-down", "Some skills work better when you stop giving your fingers instructions."],
    ["fluent-explanations", "Following someone else’s stitches is the easy part of sewing a straight seam."]
  ],
  "information-bias": [
    ["opportunity-cost", "While you compare ferry menus, somebody else buys the last seat."],
    ["choice-overload", "A page of extra details can make two good choices feel like twenty."],
    ["procrastination", "A little more research can be an excellent hiding place for a difficult decision."]
  ],

  // Influence
  "social-proof": [
    ["groupthink", "A whole room can stay quiet because everyone’s waiting for the first objection."],
    ["false-consensus", "How often do you mistake your own vote for the crowd’s?"],
    ["scarcity", "A long queue is even more persuasive when there’s one cone left."]
  ],
  "groupthink": [
    ["authority-bias", "How much debate survives when the boss announces her favorite plan first?"],
    ["social-loafing", "Who’s doing the dishes while everyone takes credit for the dinner?"],
    ["expectations", "Treat the new drummer as shy and you may never hear her opinion."]
  ],
  "false-consensus": [
    ["projection-bias", "At dinner, a dawn hike sounds wonderful. How will it sound at five?"],
    ["social-proof", "Are you guessing what others want or copying what they picked?"],
    ["in-group-favoritism", "Would the deadline seem so flexible if the other team had missed it?"]
  ],
  "authority-bias": [
    ["halo-effect", "What else do you assume a Nobel Prize winner must be good at?"],
    ["fluent-explanations", "A confident lecturer can make you feel like an expert too."],
    ["the-sleeper-effect", "The advice may outlast your memory of who gave it."]
  ],
  "halo-effect": [
    ["liking", "Did you like the offer, or did you like the person making it?"],
    ["first-and-last-impressions", "The firmest handshake can get extra credit simply by coming first."],
    ["associations-and-contagion", "Even a handsome desk can suffer by association with its last owner."]
  ],
  "liking": [
    ["reciprocity", "A free sample can turn a friendly conversation into a small debt."],
    ["affect-heuristic", "A good feeling about a house can double as a very optimistic inspection."],
    ["in-group-favoritism", "One shared team scarf can buy a stranger a generous reading of the rules."]
  ],
  "reciprocity": [
    ["liking", "Would you feel quite so obliged if you disliked the salesman?"],
    ["zero-price-effect", "Would you still take the sample if it cost a penny?"],
    ["rewards-and-motivation", "Put a price on a favorite pastime and see who still volunteers."]
  ],
  "in-group-favoritism": [
    ["attribution-error", "Did traffic delay your team while sheer carelessness delayed theirs?"],
    ["self-serving-bias", "The excuses we make for our team work surprisingly well at home."],
    ["framing", "Try describing both teams’ fouls in exactly the same words."]
  ],
  "status-and-envy": [
    ["the-limits-of-introspection", "Would you recognize envy if it sounded just like a concern about standards?"],
    ["contrast-effect", "One brilliant audition can make yesterday’s solo sound a little thin."],
    ["loss-aversion", "How much of the rivalry is fear of losing your own place?"]
  ],
  "attribution-error": [
    ["social-loafing", "Is one rower slacking or is the whole crew out of step?"],
    ["in-group-favoritism", "Would the same late arrival get a warmer welcome in your team colors?"],
    ["inattentional-blindness", "Watch the librarian’s face closely and you might miss thirty children waiting."]
  ],
  "self-serving-bias": [
    ["attribution-error", "Would you blame the rain if the stall next door had a slow day?"],
    ["luck-and-skill", "Before taking credit for a winning streak, count how many people were playing."],
    ["cognitive-dissonance", "When the change of heart comes right after a purchase, keep the receipt."]
  ],
  "social-loafing": [
    ["misaligned-incentives", "Pay by the spoon and see who volunteers to scrub the pans."],
    ["attribution-error", "A slow boat can have eight hardworking rowers pulling out of time."],
    ["acting-and-standing-by", "Leaving a pan for someone else can feel kinder than handing it to them."]
  ],
  "misaligned-incentives": [
    ["strategic-misrepresentation", "If the shortest estimate wins the contract, how honest will the timetable be?"],
    ["rewards-and-motivation", "A prize can change what people enjoy about the work itself."],
    ["cherry-picking", "Give a team a target and watch which dates appear on the chart."]
  ],
  "rewards-and-motivation": [
    ["misaligned-incentives", "A dollar per book makes a very good case for short books."],
    ["effort-justification", "Why might the hardest painting in the class become your favorite?"],
    ["present-bias", "Would you trade a long, wonderful story for a dollar by bedtime?"]
  ],
  "strategic-misrepresentation": [
    ["planning", "An impossible deadline can also come from an entirely sincere planner."],
    ["winners-curse", "The cheapest builder may simply have missed the most expensive problem."],
    ["untestable-promises", "Before you sign, agree on what a broken promise would look like."]
  ],
  "the-sleeper-effect": [
    ["reconstructed-memory", "You can remember the canoe in exquisite detail and still get the color wrong."],
    ["authority-bias", "How much of the advice would you trust without the famous name?"],
    ["availability-heuristic", "How common does a problem seem after you’ve heard the same story ten times?"]
  ],

  // Attention
  "anchoring": [
    ["contrast-effect", "A cramped first apartment can set the scale for a whole day of viewings."],
    ["default-effect", "Who put that number in the donation box before you got there?"],
    ["winners-curse", "At auction, a successful bid means everyone else stopped sooner."]
  ],
  "contrast-effect": [
    ["decoy-effect", "One overpriced tub of popcorn can make its neighbor look irresistible."],
    ["first-and-last-impressions", "In a row of six scents, what became of the third perfume?"],
    ["hedonic-adaptation", "How roomy will the apartment feel once you’ve forgotten the broom closet?"]
  ],
  "framing": [
    ["loss-aversion", "The same ten minutes can sound trivial to gain and outrageous to lose."],
    ["cherry-picking", "A sales chart can change its tune with a new starting date."],
    ["misleading-averages", "How did a taxi with a seven-minute average wait cost you your train?"]
  ],
  "first-and-last-impressions": [
    ["halo-effect", "How much can a memorable handshake tell you about someone’s arithmetic?"],
    ["decision-fatigue", "By the sixth interview, accepting the committee’s first choice starts to sound wonderful."],
    ["peak-end-rule", "A terrible solo and a glorious finale can decide your verdict on an entire concert."]
  ],
  "salience": [
    ["inattentional-blindness", "Count the dancer’s turns and even a spaniel can sneak past you."],
    ["the-identifiable-victim", "Which children get winter coats when only one sends a photograph?"],
    ["sampling-bias", "Which customers will you miss if you only ask the loud ones?"]
  ],
  "inattentional-blindness": [
    ["change-blindness", "You saw the teapot in both shots. Was it the same color?"],
    ["the-professional-lens", "A violin maker hears a loose seam where a pianist hears a rattling necklace."],
    ["unfinished-tasks", "One missing chair at tomorrow’s dinner can steal the ending of tonight’s film."]
  ],
  "missing-signals": [
    ["sampling-bias", "Who’s missing from the survey when you only hand it to regulars?"],
    ["limits-of-induction", "The sprinklers worked every Sunday until the man who turns the tap went away."],
    ["salience", "What if one loud complaint drowns out a much more interesting silence?"]
  ],
  "availability-heuristic": [
    ["news-as-a-sample", "Headlines help decide which journeys come to mind when you think about delays."],
    ["base-rate-neglect", "One famous violinist is easier to picture than a thousand music teachers."],
    ["clusters-and-coincidences", "How many shops have you entered humming something they weren’t playing?"]
  ],
  "the-identifiable-victim": [
    ["salience", "A single angry face can also jump the queue for a refund."],
    ["opportunity-cost", "What else could the shelter buy with the money promised to one puppy?"],
    ["affect-heuristic", "A beautiful sunset can make a parachute jump look safer."]
  ],
  "news-as-a-sample": [
    ["sampling-bias", "Which passengers would you miss by surveying just the ones who got aboard?"],
    ["availability-heuristic", "The easiest train delays to recall may account for very little lost time."],
    ["the-identifiable-victim", "One child in a photograph can change where a whole relief fund goes."]
  ],
  "novelty": [
    ["hedonic-adaptation", "What happens to the spectacular view after a hundred ordinary breakfasts?"],
    ["information-bias", "Does sending the weight of the flour to your phone improve the cake?"],
    ["present-bias", "Trying the gadget is today’s pleasure, but cleaning it is tomorrow’s problem."]
  ],
  "affect-heuristic": [
    ["confirmation", "Once you love the kitchen, which tenants do you believe about the noise?"],
    ["probability-neglect", "A vivid picture of the worst can push the odds right out of view."],
    ["halo-effect", "One beautiful menu can make a caterer seem remarkably punctual."]
  ],
  "the-professional-lens": [
    ["transfer-of-learning", "Learning a rule is easier than recognizing it in unfamiliar surroundings."],
    ["authority-bias", "How far outside the workshop would you trust the expert’s advice?"],
    ["inattentional-blindness", "The closer you inspect the sign, the easier it is to overlook the hedge."]
  ],
  "when-to-slow-down": [
    ["transfer-of-learning", "Can you carry a practiced skill into unfamiliar surroundings?"],
    ["information-bias", "Checking the price per liter helps more than reading a history of olives."],
    ["decision-fatigue", "After forty choices, even the price per liter can feel like homework."]
  ],
  "decision-fatigue": [
    ["default-effect", "By the last page of a form, who’s really choosing the extras?"],
    ["choice-overload", "Forty shades of white can make a single decision feel like a whole afternoon’s work."],
    ["when-to-slow-down", "Which decisions still deserve a second look when you’re tired?"]
  ],
  "change-blindness": [
    ["inattentional-blindness", "An entire dog can escape notice without the camera cutting away."],
    ["reconstructed-memory", "A family story can change the color of a canoe long after you’ve seen it."],
    ["missing-signals", "Would you notice if the office phone quietly stopped ringing?"]
  ],

  // Value
  "sunk-cost": [
    ["opportunity-cost", "Another evening fixing the old bike costs you an evening riding the new one."],
    ["effort-justification", "After thirteen evenings of knitting, how impartially can you judge that sweater?"],
    ["planning", "How many “last little repairs” did you budget for?"]
  ],
  "effort-justification": [
    ["sunk-cost", "Those hours at the oven can talk you into baking another batch."],
    ["cognitive-dissonance", "Listen to yourself describe the apartment after the lease becomes binding."],
    ["the-limits-of-introspection", "If the soup keeps you coming back, why wait for the window table?"]
  ],
  "cognitive-dissonance": [
    ["confirmation", "How hard did you look for trouble before you signed the lease?"],
    ["effort-justification", "A long morning at the oven can make a heavy croissant taste almost Parisian."],
    ["reconstructed-memory", "Memory can be a surprisingly cooperative editor of your earlier opinions."]
  ],
  "endowment-effect": [
    ["loss-aversion", "Once the ticket is yours, selling it can feel like losing a night out."],
    ["associations-and-contagion", "Would you pay more for a glove if your favorite player owned it first?"],
    ["anchoring", "A proud owner names a price, and suddenly you’re bargaining around it."]
  ],
  "loss-aversion": [
    ["framing", "Should the courier advertise punctual deliveries or admit how many arrive late?"],
    ["endowment-effect", "Even a free cactus can be surprisingly hard to give up."],
    ["house-money-effect", "Why does losing yesterday’s prize money sometimes sting less than losing your pay?"]
  ],
  "scarcity": [
    ["keeping-options-open", "A closing deadline can turn an unwanted option into an expensive reservation."],
    ["social-proof", "Does the crowd know something about that last doughnut?"],
    ["novelty", "Would you still want the gadget if it had been around for years?"]
  ],
  "winners-curse": [
    ["overconfidence", "How much room did your estimate leave for a nasty surprise?"],
    ["strategic-misrepresentation", "Some builders know exactly what they left out of the winning bid."],
    ["ambiguity-aversion", "How much less would you offer for a crate you couldn’t inspect?"]
  ],
  "house-money-effect": [
    ["loss-aversion", "What happens when the prize starts to feel like your own money?"],
    ["gambler", "Neither a win nor a run of misses gives the dice a memory."],
    ["opportunity-cost", "Tonight’s prize money can buy a rematch or tomorrow’s dinner."]
  ],
  "opportunity-cost": [
    ["sunk-cost", "A pile of old repair bills can hide the better bike in the window."],
    ["reciprocity", "A free peach sample can get quite expensive by the time you leave."],
    ["zero-price-effect", "How much trouble would you go to for a bookcase priced at one dollar?"]
  ],
  "keeping-options-open": [
    ["scarcity", "The last jacket in your size has a way of improving in the mirror."],
    ["anticipated-regret", "How much is it worth to avoid saying “I should’ve kept the other booking”?"],
    ["unfinished-tasks", "An open option can take up room in your head as well as your calendar."]
  ],
  "choice-overload": [
    ["decision-fatigue", "What’s more tiring, choosing from forty dishes or making forty choices before dinner?"],
    ["decoy-effect", "Sometimes adding one bad option makes the choice surprisingly easy."],
    ["default-effect", "The longer the list, the more inviting that little preselected box can look."]
  ],
  "default-effect": [
    ["anchoring", "A suggested gift can change your idea of what counts as generous."],
    ["social-proof", "Did anyone else actually choose the amount already printed on the form?"],
    ["acting-and-standing-by", "Sometimes the easiest choice to defend is the one you let happen."]
  ],
  "anticipated-regret": [
    ["keeping-options-open", "A spare wedding venue is a very expensive way to sleep well."],
    ["hindsight-bias", "The right watermelon will look obvious the minute you cut the wrong one open."],
    ["impact-bias", "How long would missing out on a backstage pass spoil your mood?"]
  ],
  "acting-and-standing-by": [
    ["anticipated-regret", "Which choice would you rather explain if the picnic gets soaked?"],
    ["outcome-bias", "Should a lucky spell of sunshine earn the picnic organizer a medal?"],
    ["groupthink", "Everyone at the meeting can quietly hope someone else will raise the awkward question."]
  ],
  "decoy-effect": [
    ["contrast-effect", "Why does the second apartment look so spacious after a tour of the first?"],
    ["anchoring", "Even a price you’d never pay can influence the offer you make."],
    ["choice-overload", "Add a dozen more sizes and the movie might start without you."]
  ],
  "zero-price-effect": [
    ["opportunity-cost", "How much of your afternoon will that free bus ride cost?"],
    ["reciprocity", "Why can it feel rude to leave a fruit stand after one free sample?"],
    ["decoy-effect", "A third chocolate that nobody wants can change which of the first two you buy."]
  ],

  // Time
  "planning": [
    ["strategic-misrepresentation", "Did the builder forget the delay or just forget to mention it?"],
    ["overconfidence", "How much room did you leave between your earliest and latest finish dates?"],
    ["misleading-averages", "An average wait tells you very little about the day you’ll miss your train."]
  ],
  "exponential-growth": [
    ["planning", "Did your gardening estimate allow for the weeds that grow while you wait?"],
    ["limits-of-induction", "What has to stay true for the lily pads to keep doubling?"],
    ["rare-shocks", "Once your backups stop fitting, one spilled coffee can erase a year of photos."]
  ],
  "present-bias": [
    ["procrastination", "Putting off an apology pays a small, immediate dividend in relief."],
    ["projection-bias", "Would you order tomorrow’s dinner differently if you’d already eaten tonight?"],
    ["novelty", "The best part of owning the gadget may be the first five minutes."]
  ],
  "procrastination": [
    ["present-bias", "The relief of shutting the laptop arrives long before the cost of being late."],
    ["information-bias", "Another hour of research can feel remarkably like getting started."],
    ["exponential-growth", "A week’s delay gets expensive when the problem doubles every few days."]
  ],
  "unfinished-tasks": [
    ["procrastination", "The email you keep closing has a habit of reopening itself over dinner."],
    ["inattentional-blindness", "If you’re busy counting chairs, who’s watching the detective?"],
    ["keeping-options-open", "Two reservations for one wedding can keep you busy long after you’ve chosen."]
  ],
  "overconfidence": [
    ["forecast-quality", "Save those confident predictions and see how often the answer lands inside your range."],
    ["winners-curse", "Which bidder is most likely to have overestimated the value of the crate?"],
    ["clusters-and-coincidences", "How impressive was your one perfect guess if you made a hundred predictions?"]
  ],
  "forecast-quality": [
    ["untestable-promises", "Try scoring a prediction that counts both sunshine and rain as victories."],
    ["luck-and-skill", "A roomful of guesses can produce an impressively accurate forecaster for a week."],
    ["cherry-picking", "Request the full season before admiring the tipster’s five best Saturdays."]
  ],
  "limits-of-induction": [
    ["rare-shocks", "Years of dry storage can end with a single burst pipe."],
    ["causal-shortcuts", "A timer and a reliable gardener can give you exactly the same Sunday routine."],
    ["exponential-growth", "A pond that looked empty for weeks can fill surprisingly fast."]
  ],
  "hedonic-adaptation": [
    ["novelty", "Try picturing the fiftieth time you use the gadget in the shop window."],
    ["impact-bias", "How many weeks of delight did you expect when you paid extra for the view?"],
    ["status-and-envy", "Somebody else’s shiny new bicycle can take the gloss off your own."]
  ],
  "expectations": [
    ["confirmation", "When you expect silence, how hard do you listen for an answer?"],
    ["attribution-error", "Before calling the drummer shy, check how often she got a turn."],
    ["missing-signals", "An empty inbox can mean perfect service or a broken contact form."]
  ],
  "hindsight-bias": [
    ["reconstructed-memory", "Even the color of the family canoe can change in the retelling."],
    ["outcome-bias", "Would you still admire the decision if the other team had scored?"],
    ["forecast-quality", "A prediction written before kickoff is much harder to improve after the match."]
  ],
  "reconstructed-memory": [
    ["the-sleeper-effect", "The claim can stay vivid long after its author slips your mind."],
    ["change-blindness", "Sometimes a color changes right before your eyes and you miss it."],
    ["hindsight-bias", "A final score can rewrite your memory of a perfectly honest guess."]
  ],
  "peak-end-rule": [
    ["first-and-last-impressions", "Who gets forgotten when you interview six people in a row?"],
    ["rosy-retrospection", "A camping trip can improve considerably once you’re home and dry."],
    ["salience", "One burst of fireworks can drown out a lot of grumbling in the queue."]
  ],
  "rosy-retrospection": [
    ["reconstructed-memory", "Can you remember a basket on a bicycle if somebody else supplies the detail?"],
    ["peak-end-rule", "How much of your five-star review belongs to the last spoonful of dessert?"],
    ["effort-justification", "Was that bike tour wonderful, or is it hard to admit you pedaled all that way?"]
  ],
  "impact-bias": [
    ["hedonic-adaptation", "When does a brand-new scooter become just the way you get to work?"],
    ["anticipated-regret", "What would you pay today to avoid kicking yourself tomorrow?"],
    ["projection-bias", "When you pack for a trip, how much say does today’s weather get?"]
  ],
  "projection-bias": [
    ["false-consensus", "It’s easy to assume the rest of the table is as hungry as you are."],
    ["present-bias", "How much pizza would you give up to get the first slice right now?"],
    ["impact-bias", "How long do you expect the thrill of winning to last?"]
  ],

  // Chance
  "gambler": [
    ["regression-to-the-mean", "Why might a terrible bowling score improve when a six is never due?"],
    ["illusion-of-control", "Blowing on the dice gives you something to do while you wait."],
    ["house-money-effect", "A lucky roll can change how much you’re willing to risk on the next one."]
  ],
  "base-rate-neglect": [
    ["conjunction-fallacy", "A touring violinist with a prize to her name makes an even narrower bet."],
    ["availability-heuristic", "One spectacular breakdown can crowd a hundred ordinary commutes out of memory."],
    ["denominator-neglect", "One town has twice as many prizewinners. How many people bought tickets?"]
  ],
  "probability-neglect": [
    ["denominator-neglect", "Which bowl would you pick if you could see every winning jelly bean?"],
    ["affect-heuristic", "A sunset can make a parachute jump look safer without changing the odds."],
    ["ambiguity-aversion", "What happens when the raffle seller won’t even tell you the odds?"]
  ],
  "conjunction-fallacy": [
    ["narrative-bias", "A surfing cousin and a seaside cottage make an irresistible little story."],
    ["base-rate-neglect", "Before picturing a famous soloist, count how many people carry violins."],
    ["the-forer-effect", "How can a prediction feel so precise when almost anyone fits it?"]
  ],
  "small-samples": [
    ["regression-to-the-mean", "A goalkeeper’s perfect opening week may be a tough act to follow."],
    ["selection-into-a-program", "What if the class looked talented on the way in, too?"],
    ["overconfidence", "How narrow a prediction would you dare make on the strength of two shots?"]
  ],
  "misleading-averages": [
    ["the-will-rogers-phenomenon", "One runner changes teams and two coaches get to boast about faster squads."],
    ["simpsons-paradox", "A batter can lead a rival two seasons running and still trail over both seasons combined."],
    ["framing", "Would “nine neighbors gave ten dollars” inspire the same generosity as “average gift, $100”?"]
  ],
  "the-will-rogers-phenomenon": [
    ["switching-groups-in-a-trial", "What happens to the hill runners’ average when the tired ones switch routes?"],
    ["misleading-averages", "One generous neighbor can put everyone else below average."],
    ["misaligned-incentives", "Pay coaches for better averages and watch who gets picked for the squad."]
  ],
  "clusters-and-coincidences": [
    ["luck-and-skill", "With forty tipsters at work, how surprising is one perfect score?"],
    ["availability-heuristic", "The record that matched your humming is probably the only one you remember."],
    ["narrative-bias", "A coincidence gets a lot more persuasive once you give it a plot."]
  ],
  "regression-to-the-mean": [
    ["causal-shortcuts", "Did the café need a yellow door, or just an ordinary Saturday?"],
    ["gambler", "A die can’t tell that your last ten rolls were awful."],
    ["outcome-bias", "Would you blame the bowling coach if your next game broke another record?"]
  ],
  "luck-and-skill": [
    ["survivorship-bias", "How many musicians copied the winning formula and never got a second booking?"],
    ["small-samples", "Two perfect saves make a fine highlight reel and a very short résumé."],
    ["status-and-envy", "How readily would you recognize a rival’s skill in your own specialty?"]
  ],
  "illusion-of-control": [
    ["associations-and-contagion", "A lucky glove can feel almost as talented as the player who wore it."],
    ["gambler", "What can a string of losses tell you about the next roll?"],
    ["house-money-effect", "Does a lucky win make the next stake feel cheaper?"]
  ],
  "outcome-bias": [
    ["hindsight-bias", "Once the branch falls, everyone remembers spotting the crack."],
    ["acting-and-standing-by", "Would you judge an equally costly failure to act as harshly?"],
    ["rare-shocks", "A wedding photographer can lose an entire season to one faulty drive."]
  ],
  "ambiguity-aversion": [
    ["information-bias", "Which missing fact would actually change your choice of raffle?"],
    ["probability-neglect", "Sometimes the prize is so dazzling that nobody even asks about the odds."],
    ["anticipated-regret", "Would you pay extra for a choice that’s easier to defend tomorrow?"]
  ],
  "rare-shocks": [
    ["limits-of-induction", "How long must a basement stay dry before you trust it with a violin?"],
    ["news-as-a-sample", "A dramatic photograph tells you little about how often the accident happens."],
    ["misleading-averages", "An average year’s repair bill tells you very little about the worst one."]
  ],
  "denominator-neglect": [
    ["probability-neglect", "How much would the odds have to change before you’d pay less to protect a vase?"],
    ["small-samples", "A perfect save rate sounds even better if you leave out the number of shots."],
    ["framing", "Would ten losing tickets in a hundred put you off a raffle with a 90% win rate?"]
  ],
  "simpsons-paradox": [
    ["the-will-rogers-phenomenon", "One runner changes teams and both squads get faster on paper."],
    ["causal-shortcuts", "Does a café sell more lemonade because it put out more tables?"],
    ["selection-into-a-program", "Before ranking the art camps, look at the portraits children submit to get in."]
  ]
};
