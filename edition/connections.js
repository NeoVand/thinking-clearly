// Each caption belongs to the link between two ideas. The reading order can change independently.
window.connections = {
  // Evidence
  "confirmation": [
    ["cherry-picking", "Which tenant reviews would a landlord leave out of the ad?"],
    ["affect-heuristic", "Loving the kitchen can make you underestimate the noise."],
    ["cognitive-dissonance", "After signing the lease, you may start finding reasons to like the noise."]
  ],
  "survivorship-bias": [
    ["sampling-bias", "A survey of current customers misses people who stopped coming."],
    ["luck-and-skill", "How much of a successful band’s big break came down to timing?"],
    ["selection-into-a-program", "A program can look successful because it admits people who already have an advantage."]
  ],
  "selection-into-a-program": [
    ["switching-groups-in-a-trial", "A fair lottery can still lead to a misleading comparison if you regroup the students later."],
    ["expectations", "Can a teacher’s expectations change how much practice each pupil gets?"],
    ["small-samples", "How much can two star pupils tell you about a whole school?"]
  ],
  "sampling-bias": [
    ["survivorship-bias", "Studying only businesses that stayed open can hide the risks of a strategy."],
    ["false-consensus", "Your friends may share opinions that are unusual outside your circle."],
    ["news-as-a-sample", "How well do news reports represent an ordinary day on the train?"]
  ],
  "switching-groups-in-a-trial": [
    ["selection-into-a-program", "A course can also look successful just by admitting skilled students."],
    ["the-will-rogers-phenomenon", "Moving a runner between teams can raise both teams’ average speeds without anyone getting faster."],
    ["simpsons-paradox", "How can a courier be faster on both hills and flats but slower overall?"]
  ],
  "cherry-picking": [
    ["confirmation", "Do you judge a chart less carefully when it supports your opinion?"],
    ["framing", "You can change how the numbers sound without leaving any of them out."],
    ["forecast-quality", "How accurate is a forecaster when you count every prediction, including the misses?"]
  ],
  "untestable-promises": [
    ["forecast-quality", "A useful forecast lets you check the prediction against what happens."],
    ["the-forer-effect", "A description that fits almost anyone can still feel personal."],
    ["empty-reasons", "Does the explanation give a reason or just repeat the promise?"]
  ],
  "causal-shortcuts": [
    ["regression-to-the-mean", "After an unusually bad sales day, business can improve even if you change nothing."],
    ["selection-into-a-program", "Did the shoes help the dancer win, or did winning earn her the shoes?"],
    ["expectations", "Sometimes expecting a result changes how we act and helps bring it about."]
  ],
  "narrative-bias": [
    ["rosy-retrospection", "Does your favorite camping story leave out the days you spent in the rain?"],
    ["conjunction-fallacy", "Adding details can make a prediction more convincing and less likely to come true."],
    ["causal-shortcuts", "Did the tables increase lemonade sales, or was it the heat?"]
  ],
  "associations-and-contagion": [
    ["liking", "Would you rate a potter’s work differently if you liked the potter less?"],
    ["illusion-of-control", "When a lucky ritual seems to work, how much control does it give you?"],
    ["endowment-effect", "A desk can seem more valuable simply because you own it."]
  ],
  "the-forer-effect": [
    ["confirmation", "You remember the quiet night that fits your horoscope. What about the party the next day?"],
    ["untestable-promises", "What would count as a failed prediction if every outcome can be explained away?"],
    ["unfinished-tasks", "Why does that unfinished project come to mind so quickly?"]
  ],
  "the-limits-of-introspection": [
    ["narrative-bias", "A convincing story can leave out a detail that changes the explanation."],
    ["cognitive-dissonance", "After signing a lease, you may find reasons to feel better about the street noise."],
    ["self-serving-bias", "When something goes well, how much credit do you give yourself?"]
  ],
  "fluent-explanations": [
    ["transfer-of-learning", "Can you recognize the same rule when you need it outside the classroom?"],
    ["overconfidence", "Feeling confident after a clear lesson can lead you to predict too high a test score."],
    ["empty-reasons", "An explanation can sound convincing even when it leaves out the reason."]
  ],
  "empty-reasons": [
    ["fluent-explanations", "Polished delivery can make an incomplete explanation feel easy to understand."],
    ["untestable-promises", "Can the seller describe an outcome that would show the tonic failed?"],
    ["authority-bias", "An impressive job title can make us less likely to ask for evidence."]
  ],
  "transfer-of-learning": [
    ["the-professional-lens", "What happens when you apply your favorite solution to every problem?"],
    ["when-to-slow-down", "A familiar movement can be harder to perform when you focus on each step."],
    ["fluent-explanations", "Can you sew a seam on your own after watching the instructor?"]
  ],
  "information-bias": [
    ["opportunity-cost", "While you compare ferry menus, you can lose the chance to buy the last seat."],
    ["choice-overload", "Having too many options can make it hard to choose any of them."],
    ["procrastination", "A little more research can be a way to put off a difficult decision."]
  ],

  // Influence
  "social-proof": [
    ["groupthink", "In a meeting, silence can look like agreement even when several people have doubts."],
    ["false-consensus", "Do your friends actually agree with you, or do you assume they do?"],
    ["scarcity", "Seeing the last cone for sale can make you want it more."]
  ],
  "groupthink": [
    ["authority-bias", "When the boss speaks first, how much weight does everyone give her opinion?"],
    ["social-loafing", "Why might people put less effort into a group task than one they own individually?"],
    ["expectations", "Assuming a teammate is shy can change how often you invite her to speak."]
  ],
  "false-consensus": [
    ["projection-bias", "How well can you predict your own appetite for a hike at dawn?"],
    ["social-proof", "Are you assuming others share your taste or copying what they picked?"],
    ["in-group-favoritism", "Giving our own group special treatment can feel fair to us."]
  ],
  "authority-bias": [
    ["halo-effect", "What else do you assume a Nobel Prize winner must be good at?"],
    ["fluent-explanations", "A clear explanation may make you overestimate how well you understand the subject."],
    ["the-sleeper-effect", "You might remember a piece of advice long after you forget who gave it."]
  ],
  "halo-effect": [
    ["liking", "Did you like the offer, or did you like the person making it?"],
    ["first-and-last-impressions", "How much of your judgment still rests on the first few minutes?"],
    ["associations-and-contagion", "Even an object can take on some of our feelings about its owner."]
  ],
  "liking": [
    ["reciprocity", "A free sample can leave you feeling that you owe the seller something."],
    ["affect-heuristic", "A good feeling about a house can make you underestimate the repairs it needs."],
    ["in-group-favoritism", "A shared team scarf can be enough to make us give a stranger special treatment."]
  ],
  "reciprocity": [
    ["liking", "Liking the seller can make you more willing to buy, even without a gift."],
    ["zero-price-effect", "Would you still take the sample if it cost a penny?"],
    ["rewards-and-motivation", "Offering payment can change why someone wants to help."]
  ],
  "in-group-favoritism": [
    ["attribution-error", "Why do we blame traffic for our team’s delay and carelessness for theirs?"],
    ["self-serving-bias", "Do you give yourself the same benefit of the doubt you give your team?"],
    ["framing", "Try describing both teams’ fouls in exactly the same words."]
  ],
  "status-and-envy": [
    ["the-limits-of-introspection", "Would you recognize envy if it sounded like a concern about standards?"],
    ["contrast-effect", "A brilliant audition can make yesterday’s solo sound weaker than it did at the time."],
    ["loss-aversion", "How much of the rivalry comes from fear of losing your place?"]
  ],
  "attribution-error": [
    ["social-loafing", "Is one rower easing off, or is the whole crew out of step?"],
    ["in-group-favoritism", "Would you excuse the same late arrival from a member of your own team?"],
    ["inattentional-blindness", "Watch the librarian’s face closely and you might miss thirty children waiting."]
  ],
  "self-serving-bias": [
    ["attribution-error", "Would you blame the weather if the stall next door had a slow day?"],
    ["luck-and-skill", "How much of a winning streak could be luck?"],
    ["cognitive-dissonance", "How do we explain our choices when the evidence starts to make us uncomfortable?"]
  ],
  "social-loafing": [
    ["misaligned-incentives", "Reward the number of items washed and see who volunteers for the pans."],
    ["attribution-error", "A slow boat can have hardworking rowers pulling out of time."],
    ["acting-and-standing-by", "Why can leaving a task for someone else feel easier than asking them to do it?"]
  ],
  "misaligned-incentives": [
    ["strategic-misrepresentation", "If the shortest estimate wins the contract, how honest will the timetable be?"],
    ["rewards-and-motivation", "A prize can change how much people enjoy the work itself."],
    ["cherry-picking", "What results might a team leave out of a report when a bonus is at stake?"]
  ],
  "rewards-and-motivation": [
    ["misaligned-incentives", "Paying a dollar per book gives children a reason to choose shorter books."],
    ["effort-justification", "Why might the hardest painting in the class become your favorite?"],
    ["present-bias", "Would a dollar by bedtime tempt you to give up a longer story?"]
  ],
  "strategic-misrepresentation": [
    ["planning", "An impossible deadline can also come from an entirely sincere planner."],
    ["winners-curse", "The cheapest bidder may simply have missed the most expensive problem."],
    ["untestable-promises", "Before you sign, agree on what would count as a broken promise."]
  ],
  "the-sleeper-effect": [
    ["reconstructed-memory", "How can you remember a scene vividly and still get important details wrong?"],
    ["authority-bias", "How much of the advice would you trust without the famous name?"],
    ["availability-heuristic", "Hearing the same story often can make a problem seem more common."]
  ],

  // Attention
  "anchoring": [
    ["contrast-effect", "A small apartment can make the next one look unusually large."],
    ["default-effect", "A suggested donation can become your choice simply because it’s already selected."],
    ["winners-curse", "When you win an auction, what might the lower bids tell you?"]
  ],
  "contrast-effect": [
    ["decoy-effect", "A poorly priced option can make a particular alternative seem like a bargain."],
    ["first-and-last-impressions", "Which perfumes do you remember most clearly after trying six in a row?"],
    ["hedonic-adaptation", "How roomy will the apartment feel once you’ve lived there for a month?"]
  ],
  "framing": [
    ["loss-aversion", "Why might losing ten minutes bother you more than saving ten minutes pleases you?"],
    ["cherry-picking", "Changing the words leaves the facts intact. Leaving out the worst months changes the facts you see."],
    ["misleading-averages", "A seven-minute average wait can hide the occasional half-hour delay."]
  ],
  "first-and-last-impressions": [
    ["halo-effect", "How much does a confident handshake tell you about a candidate’s arithmetic?"],
    ["decision-fatigue", "After six interviews, you may settle for the easiest choice just to finish."],
    ["peak-end-rule", "A concert’s high point and final song can shape how you remember the whole evening."]
  ],
  "salience": [
    ["inattentional-blindness", "Concentrate on counting a dancer’s turns and you might miss the dog onstage."],
    ["the-identifiable-victim", "A photo of one child in need can attract more donations than a report about many children."],
    ["sampling-bias", "Which customers do you miss if you only listen to those who complain?"]
  ],
  "inattentional-blindness": [
    ["change-blindness", "You saw the teapot in both shots. Would you notice if its color changed?"],
    ["the-professional-lens", "Your training can determine which details catch your eye."],
    ["unfinished-tasks", "Thinking about an unfinished task can distract you from the film you’re watching."]
  ],
  "missing-signals": [
    ["sampling-bias", "Whose answers are missing when a shop surveys only regular customers?"],
    ["limits-of-induction", "A system that worked every week can fail when one important condition changes."],
    ["salience", "One loud complaint can distract you from a bigger problem that’s harder to notice."]
  ],
  "availability-heuristic": [
    ["news-as-a-sample", "The delays that make the news can be the easiest to remember."],
    ["base-rate-neglect", "A vivid detail about one person can overshadow how common each possibility is."],
    ["clusters-and-coincidences", "You remember the shop playing the song you were humming. How often did the songs differ?"]
  ],
  "the-identifiable-victim": [
    ["salience", "A customer’s angry video can draw attention away from dozens of written complaints."],
    ["opportunity-cost", "If you pay for one puppy’s treatment, what other care must wait?"],
    ["affect-heuristic", "A strong feeling about something can change how risky you think it is."]
  ],
  "news-as-a-sample": [
    ["sampling-bias", "A passenger survey aboard the train will miss everyone left on the platform."],
    ["availability-heuristic", "The delay that comes to mind first may be the one you’ve read about most often."],
    ["the-identifiable-victim", "A single child’s photo can influence how a relief fund gets spent."]
  ],
  "novelty": [
    ["hedonic-adaptation", "A beautiful view can become less exciting after months of seeing it every day."],
    ["information-bias", "Would recording the weight of every ingredient help you bake a better cake?"],
    ["present-bias", "Trying a new gadget is fun today. Cleaning it is tomorrow’s job."]
  ],
  "affect-heuristic": [
    ["confirmation", "Once you love the kitchen, which tenants do you believe about the noise?"],
    ["probability-neglect", "A frightening image can distract you from how unlikely the event is."],
    ["halo-effect", "An attractive menu can make a caterer seem more reliable, too."]
  ],
  "the-professional-lens": [
    ["transfer-of-learning", "A rule you know well can be hard to recognize in a new setting."],
    ["authority-bias", "Which questions fall outside an expert’s field?"],
    ["inattentional-blindness", "You can inspect a sign closely and overlook the hedge that hides it from visitors."]
  ],
  "when-to-slow-down": [
    ["transfer-of-learning", "Will a skill you practiced at home work in a new setting?"],
    ["information-bias", "Which facts would actually change the choice you make?"],
    ["decision-fatigue", "After a long shopping trip, you might skip a price check you’d usually do."]
  ],
  "decision-fatigue": [
    ["default-effect", "A preselected option can influence you even when you’re well rested."],
    ["choice-overload", "Having too many options can make a single decision difficult."],
    ["when-to-slow-down", "Which decisions deserve a careful check even when you’re tired?"]
  ],
  "change-blindness": [
    ["inattentional-blindness", "An entire dog can escape notice without the camera cutting away."],
    ["reconstructed-memory", "A family story can change the color of a canoe long after you’ve seen it."],
    ["missing-signals", "Would you notice if the office phone quietly stopped ringing?"]
  ],

  // Value
  "sunk-cost": [
    ["opportunity-cost", "An evening spent fixing your bike is an evening you can’t spend riding it."],
    ["effort-justification", "Working hard on a sweater can change how much you think it’s worth."],
    ["planning", "How many repair trips did your original schedule allow for?"]
  ],
  "effort-justification": [
    ["sunk-cost", "Time already spent on a project can also make it harder to stop."],
    ["cognitive-dissonance", "Admitting a poor result can conflict with your belief that you spent your time wisely."],
    ["the-limits-of-introspection", "We can be quite sure of a preference and still be wrong about what caused it."]
  ],
  "cognitive-dissonance": [
    ["confirmation", "Even before you sign, you may give favorable reviews more weight than complaints."],
    ["effort-justification", "The more work a project took, the harder it can be to admit it disappointed you."],
    ["reconstructed-memory", "You may remember your earlier opinion as closer to today’s than it really was."]
  ],
  "endowment-effect": [
    ["loss-aversion", "Giving up a ticket you already have can feel like losing a night out."],
    ["associations-and-contagion", "An object can also gain value from who owned it before you."],
    ["anchoring", "A seller’s first price can shape what a buyer thinks the object is worth."]
  ],
  "loss-aversion": [
    ["framing", "Describing the same result as a gain or a loss can change which option people choose."],
    ["endowment-effect", "Owning something can raise the price you’d ask to part with it."],
    ["house-money-effect", "A loss can feel smaller when the money came from a recent win."]
  ],
  "scarcity": [
    ["keeping-options-open", "A deadline can tempt you to pay to keep an option you’ll never use."],
    ["social-proof", "An almost empty tray can also make you think other people loved the doughnuts."],
    ["novelty", "A product can seem more appealing just because it’s new."]
  ],
  "winners-curse": [
    ["overconfidence", "A narrow range of estimates can hide how uncertain the cost really is."],
    ["strategic-misrepresentation", "A contractor may deliberately leave costs out of a quote to win the job."],
    ["ambiguity-aversion", "Uncertainty about what’s inside a sealed crate can make buyers reluctant to bid."]
  ],
  "house-money-effect": [
    ["loss-aversion", "Once you’ve taken the prize home, giving it up may feel more painful."],
    ["gambler", "Winning the last roll of a fair die leaves the odds on the next roll unchanged."],
    ["opportunity-cost", "If you spend the prize on a rematch, what else are you giving up?"]
  ],
  "opportunity-cost": [
    ["sunk-cost", "Money you’ve already spent can distract you from what your next dollar could buy."],
    ["reciprocity", "Even a free sample may leave you feeling obliged to buy something."],
    ["zero-price-effect", "A price of zero can make us overlook the trouble of collecting a free item."]
  ],
  "keeping-options-open": [
    ["scarcity", "A deadline can make an option seem more attractive just as it’s about to disappear."],
    ["anticipated-regret", "The fear of regretting a choice can make a costly backup seem worthwhile."],
    ["unfinished-tasks", "Leaving a choice unsettled can keep drawing your attention back to it."]
  ],
  "choice-overload": [
    ["decision-fatigue", "One complicated choice can be difficult even if you haven’t made many decisions that day."],
    ["decoy-effect", "Adding an inferior option can sometimes steer people toward one particular choice."],
    ["default-effect", "When comparing options feels difficult, you may keep whatever was selected for you."]
  ],
  "default-effect": [
    ["anchoring", "Even a number you have to type in yourself can be influenced by a suggested amount."],
    ["social-proof", "A prefilled amount can lead you to assume other people chose it."],
    ["acting-and-standing-by", "Doing nothing can feel easier to defend than deliberately changing a setting."]
  ],
  "anticipated-regret": [
    ["keeping-options-open", "Fear of making the wrong choice can lead us to keep paying for a backup."],
    ["hindsight-bias", "Once you know the result, you may think the right choice was obvious all along."],
    ["impact-bias", "We sometimes overestimate how long a disappointing choice will bother us."]
  ],
  "acting-and-standing-by": [
    ["anticipated-regret", "Imagining how much you’d regret a bad outcome can steer you toward inaction."],
    ["outcome-bias", "A sunny day can make a risky picnic decision look sensible in hindsight."],
    ["groupthink", "A whole group may stay silent because nobody wants to challenge an apparent agreement."]
  ],
  "decoy-effect": [
    ["contrast-effect", "Why does the second apartment look so spacious after a tour of the first?"],
    ["anchoring", "Even a price you’d never pay can influence the offer you make."],
    ["choice-overload", "A long list of similar sizes can make it harder to choose any of them."]
  ],
  "zero-price-effect": [
    ["opportunity-cost", "How much of your afternoon will that free bus ride cost?"],
    ["reciprocity", "Why can it feel rude to leave a fruit stand after one free sample?"],
    ["decoy-effect", "A third chocolate that nobody wants can change which of the first two you buy."]
  ],

  // Time
  "planning": [
    ["strategic-misrepresentation", "Did the builder overlook a likely delay or leave it out to win your business?"],
    ["overconfidence", "How sure are you about the earliest and latest dates you gave?"],
    ["misleading-averages", "An average wait can hide the occasional long delay that makes you miss a train."]
  ],
  "exponential-growth": [
    ["planning", "A delay can create more work if weeds keep spreading while you wait."],
    ["limits-of-induction", "What would have to stay the same for this week’s growth rate to continue?"],
    ["rare-shocks", "If your photos outgrow your backup drive, a single accident can wipe out the newest ones."]
  ],
  "present-bias": [
    ["procrastination", "Putting off a hard task gives immediate relief, while the cost arrives later."],
    ["projection-bias", "Hunger now may lead you to order too much food for a future meal."],
    ["novelty", "A new gadget may seem especially rewarding during its first few minutes of use."]
  ],
  "procrastination": [
    ["present-bias", "Putting off an apology can feel especially tempting because the relief is immediate."],
    ["information-bias", "Reading more about a task can become a way to postpone starting it."],
    ["exponential-growth", "A delay can make a job much larger when the problem keeps doubling."]
  ],
  "unfinished-tasks": [
    ["procrastination", "An unpleasant email can stay on your mind while you put off replying."],
    ["inattentional-blindness", "When your attention is elsewhere, you may miss something right in front of you."],
    ["keeping-options-open", "Keeping two bookings open can leave you with a decision you keep revisiting."]
  ],
  "overconfidence": [
    ["forecast-quality", "Check whether the events you call likely actually happen as often as you predict."],
    ["winners-curse", "An overestimate can help you win an auction and leave you paying too much."],
    ["clusters-and-coincidences", "One perfect guess looks less impressive when you count how many chances you had."]
  ],
  "forecast-quality": [
    ["untestable-promises", "To check a prediction, first make clear what would count as getting it wrong."],
    ["luck-and-skill", "A short run of accurate guesses can make luck look like forecasting skill."],
    ["cherry-picking", "Ask for the full set of predictions before judging a forecaster by the highlights."]
  ],
  "limits-of-induction": [
    ["rare-shocks", "An event you’ve never seen can still be worth preparing for."],
    ["causal-shortcuts", "A timer and a reliable gardener could produce exactly the same watering schedule."],
    ["exponential-growth", "Slow growth at first can be misleading if the amount keeps doubling."]
  ],
  "hedonic-adaptation": [
    ["novelty", "Part of an upgrade’s appeal may come simply from how new it feels."],
    ["impact-bias", "We can overestimate how long a change will affect our mood."],
    ["status-and-envy", "Seeing someone else’s bicycle can change how satisfied you feel with your own."]
  ],
  "expectations": [
    ["confirmation", "If you expect silence, you may notice every pause and overlook the times someone speaks."],
    ["attribution-error", "Before describing a drummer as shy, check how many chances she had to speak."],
    ["missing-signals", "Silence can mean nobody has anything to say or nobody had a way to respond."]
  ],
  "hindsight-bias": [
    ["reconstructed-memory", "Later information can change the details you remember about an earlier event."],
    ["outcome-bias", "A bad outcome can make a reasonable decision look careless."],
    ["forecast-quality", "Recording forecasts in advance lets you check how often they were right."]
  ],
  "reconstructed-memory": [
    ["the-sleeper-effect", "You can remember a claim long after you’ve forgotten who made it."],
    ["change-blindness", "Sometimes we miss a change while it’s happening, before memory even comes into play."],
    ["hindsight-bias", "Learning the result can change how certain you remember feeling beforehand."]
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
    ["regression-to-the-mean", "Why might a terrible bowling score improve even though a six is never due?"],
    ["illusion-of-control", "Choosing how you throw a die can make you feel you control the result."],
    ["house-money-effect", "Winning a bet can change how much money you’re willing to risk next."]
  ],
  "base-rate-neglect": [
    ["conjunction-fallacy", "Can adding a detail about the violinist ever make a prediction more likely?"],
    ["availability-heuristic", "A vivid memory can make a rare event seem common."],
    ["denominator-neglect", "One town has twice as many prizewinners. How many people bought tickets?"]
  ],
  "probability-neglect": [
    ["denominator-neglect", "A bigger bowl can hold more winning tickets and still give you worse odds."],
    ["affect-heuristic", "Liking the prize can change how safe the gamble feels."],
    ["ambiguity-aversion", "What if one raffle seller won’t tell you how many tickets are in the draw?"]
  ],
  "conjunction-fallacy": [
    ["narrative-bias", "A good story can make the extra details of a prediction seem inevitable."],
    ["base-rate-neglect", "Before guessing someone’s profession, consider how common each possibility is."],
    ["the-forer-effect", "A description can feel personal even when almost everyone fits it."]
  ],
  "small-samples": [
    ["regression-to-the-mean", "Why might a goalkeeper’s record look less impressive after a perfect first week?"],
    ["selection-into-a-program", "Even a large group can mislead if the most talented students were chosen first."],
    ["overconfidence", "How sure can you be about a prediction based on two shots?"]
  ],
  "misleading-averages": [
    ["the-will-rogers-phenomenon", "Moving a single runner between teams can raise both teams’ average speed."],
    ["simpsons-paradox", "A player can lead in each of two seasons and still fall behind when you combine them."],
    ["framing", "Would “nine people gave $10 each” and “the average gift was $100” prompt the same donation?"]
  ],
  "the-will-rogers-phenomenon": [
    ["switching-groups-in-a-trial", "What happens to a trial’s results when participants switch groups?"],
    ["misleading-averages", "One large donation can put everyone else below the average gift."],
    ["misaligned-incentives", "Reward coaches for a higher average and they may change who gets to run."]
  ],
  "clusters-and-coincidences": [
    ["luck-and-skill", "With dozens of people making predictions, someone may get every answer right by luck."],
    ["availability-heuristic", "A memorable match comes to mind more easily than all the times nothing matched."],
    ["narrative-bias", "A neat story can make a coincidence feel like proof of a cause."]
  ],
  "regression-to-the-mean": [
    ["causal-shortcuts", "How could you tell whether a new café door really brought in customers?"],
    ["gambler", "A fair die still gives you the same odds after ten misses."],
    ["outcome-bias", "One good result can make poor advice look useful."]
  ],
  "luck-and-skill": [
    ["survivorship-bias", "How many musicians followed the winner’s advice and still failed to get a second booking?"],
    ["small-samples", "How much does a perfect record tell you after just two tries?"],
    ["status-and-envy", "Why is it harder to admire a winner who works in your own field?"]
  ],
  "illusion-of-control": [
    ["associations-and-contagion", "Why can a champion’s glove feel lucky even after it changes hands?"],
    ["gambler", "Can a string of losses change the odds on the next roll?"],
    ["house-money-effect", "Does a lucky win make the next stake feel cheaper?"]
  ],
  "outcome-bias": [
    ["hindsight-bias", "After something goes wrong, why can it seem as though we knew all along?"],
    ["acting-and-standing-by", "Do you judge doing nothing less harshly than taking action when both cause equal harm?"],
    ["rare-shocks", "One faulty drive could cost a photographer an entire season’s work."]
  ],
  "ambiguity-aversion": [
    ["information-bias", "Which missing fact would actually change your choice of raffle?"],
    ["probability-neglect", "A dazzling prize can make us forget to ask about the odds at all."],
    ["anticipated-regret", "Would you give up a better chance for a choice that’s easier to defend tomorrow?"]
  ],
  "rare-shocks": [
    ["limits-of-induction", "How long must a basement stay dry before you trust it with a violin?"],
    ["news-as-a-sample", "A dramatic photograph tells you little about how often an accident happens."],
    ["misleading-averages", "An average repair bill can hide the cost of a disastrous year."]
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
