// Generated from editorial/names by scripts/names.cjs
const slug = s=>s.normalize('NFKD').toLowerCase().replace(/[’'\p{M}]/gu,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const vocabulary = {
  "confirmation": {
    "aliases": [
      "Confirmatory bias"
    ],
    "related": [
      "Myside bias",
      "Selective exposure"
    ],
    "terms": [
      "Looking for proof I’m right",
      "Ignoring evidence against my beliefs"
    ],
    "notes": []
  },
  "survivorship-bias": {
    "aliases": [
      "Survivor bias"
    ],
    "related": [],
    "terms": [
      "Only looking at winners",
      "Missing failures",
      "Planes that came back"
    ],
    "notes": []
  },
  "selection-into-a-program": {
    "title": "Swimmer’s body illusion",
    "aliases": [
      "Swimmer’s body fallacy"
    ],
    "related": [
      "Selection effect",
      "Selection bias"
    ],
    "terms": [
      "Mistaking selection for training",
      "Selective schools",
      "Skills students already had"
    ],
    "notes": [],
    "nearby": [
      "Swimmer’s illusion",
      "Swimmer’s fallacy",
      "Swimmer’s body bias",
      "Self-selection bias"
    ]
  },
  "sampling-bias": {
    "aliases": [],
    "related": [
      "Coverage bias",
      "Nonresponse bias",
      "Self-selection bias"
    ],
    "terms": [
      "Unrepresentative sample",
      "Biased survey",
      "Who answered the poll?"
    ],
    "notes": [
      {
        "title": "Length-biased sampling",
        "line": "A snapshot is more likely to catch things that last a long time.",
        "body": "Stop by a reading room at noon. A reader who stays four hours has more chances to be counted than one who stays ten minutes. To estimate a typical visit, sample people as they arrive and record when they leave.",
        "terms": [
          "Length bias",
          "Duration bias",
          "Inspection paradox"
        ],
        "slug": "length-biased-sampling"
      }
    ]
  },
  "switching-groups-in-a-trial": {
    "aliases": [
      "Treatment switching"
    ],
    "related": [
      "Intention-to-treat analysis",
      "As-treated analysis",
      "Per-protocol analysis"
    ],
    "terms": [
      "Changing groups after randomization",
      "Comparing people as assigned"
    ],
    "notes": [],
    "nearby": [
      "Intention to treat error",
      "Intention to treat bias"
    ]
  },
  "cherry-picking": {
    "aliases": [],
    "related": [
      "Selective reporting",
      "Publication bias"
    ],
    "terms": [
      "Showing only the good results",
      "Picking favorable dates",
      "Leaving out contrary evidence"
    ],
    "notes": [],
    "nearby": [
      "Texas sharpshooter fallacy"
    ]
  },
  "untestable-promises": {
    "title": "Unfalsifiable claims",
    "aliases": [],
    "related": [
      "Falsifiability"
    ],
    "terms": [
      "Can’t be proved wrong",
      "Every outcome counts as proof",
      "Impossible to test"
    ],
    "notes": [],
    "nearby": [
      "Worse before better",
      "It’ll get worse before it gets better fallacy"
    ]
  },
  "causal-shortcuts": {
    "title": "False cause fallacy",
    "aliases": [],
    "related": [
      "Confounding",
      "Post hoc fallacy",
      "Common cause"
    ],
    "terms": [
      "Correlation is not causation",
      "A hidden third factor"
    ],
    "notes": [
      {
        "title": "Single-cause fallacy",
        "line": "A real cause can still be only part of the explanation.",
        "body": "The café adds outdoor tables and sells twenty more lemonades a day. Down the street, a takeaway sells twelve more too. The tables might help. So might the heat. The second café gives you a reason to question how much credit the tables deserve.",
        "terms": [
          "Fallacy of the single cause",
          "Causal oversimplification",
          "Reduction fallacy"
        ],
        "slug": "single-cause-fallacy"
      }
    ],
    "nearby": [
      "False causality",
      "Fallacy of the single cause",
      "Single cause fallacy"
    ]
  },
  "narrative-bias": {
    "title": "Narrative fallacy",
    "aliases": [
      "Story bias"
    ],
    "related": [
      "Story model of jury decision making"
    ],
    "terms": [
      "A good story feels true",
      "Connecting unrelated events"
    ],
    "notes": [],
    "nearby": [
      "Illusion of understanding"
    ]
  },
  "associations-and-contagion": {
    "title": "Magical contagion",
    "aliases": [
      "Law of contagion",
      "Contagion heuristic"
    ],
    "related": [
      "Sympathetic magic"
    ],
    "terms": [
      "Lucky objects",
      "A previous owner’s influence",
      "Celebrity possessions"
    ],
    "notes": [
      {
        "title": "Evaluative conditioning",
        "line": "A feeling about one thing can rub off on another when they repeatedly appear together.",
        "body": "A café plays your favorite song in every ad. Soon the sight of its cup makes you smile. The cup never belonged to the singer. Pairing the two was enough. Magical contagion is the different intuition that actual contact leaves something behind.",
        "terms": [
          "Association bias",
          "Learned associations",
          "Repeated pairing"
        ],
        "slug": "evaluative-conditioning"
      }
    ],
    "nearby": [
      "Association bias",
      "Contagion bias"
    ]
  },
  "the-forer-effect": {
    "aliases": [
      "Barnum effect",
      "Fallacy of personal validation"
    ],
    "related": [],
    "terms": [
      "Horoscopes",
      "Vague personality tests",
      "A description that fits everyone"
    ],
    "notes": [],
    "nearby": [
      "Barnum Forer effect"
    ]
  },
  "the-limits-of-introspection": {
    "aliases": [],
    "related": [
      "Introspection illusion",
      "Choice blindness"
    ],
    "terms": [
      "Why did I choose that?",
      "Explaining my own motives",
      "Inventing reasons after the fact"
    ],
    "notes": [],
    "nearby": [
      "Confabulation"
    ]
  },
  "fluent-explanations": {
    "title": "Illusion of learning",
    "aliases": [],
    "related": [
      "Instructor fluency",
      "Illusion of explanatory depth"
    ],
    "terms": [
      "Easy to follow but hard to do",
      "Watching a tutorial",
      "Feeling like I understand"
    ],
    "notes": [
      {
        "title": "Borrowed expertise",
        "line": "Someone who can repeat a good explanation may struggle to use it in a new situation.",
        "body": "A presenter walks through a perfect sales forecast. A shop owner asks how a week of closures would change the figures. The presenter starts the slides again. An unfamiliar example can reveal whether someone understands the method or remembers the script.",
        "terms": [
          "Chauffeur knowledge",
          "Rote learning",
          "Memorized expertise"
        ],
        "slug": "borrowed-expertise"
      }
    ],
    "nearby": [
      "Cognitive ease"
    ]
  },
  "empty-reasons": {
    "title": "Circular reasoning",
    "aliases": [
      "Circular argument"
    ],
    "related": [
      "Begging the question",
      "Placebic information"
    ],
    "terms": [
      "Restating the conclusion",
      "A reason that explains nothing"
    ],
    "notes": [
      {
        "title": "Empty jargon",
        "line": "Grand language can make a claim sound precise while leaving its meaning unsettled.",
        "body": "“Our platform unlocks transformative value.” One buyer hears lower costs. Another hears quicker deliveries. They agree only until someone asks which number should change. Unlike a circular argument, this claim hasn’t said enough to go round in a circle.",
        "terms": [
          "Twaddle tendency",
          "Meaningless jargon",
          "Pseudo-profound language"
        ],
        "slug": "empty-jargon"
      }
    ],
    "nearby": [
      "Because justification"
    ]
  },
  "transfer-of-learning": {
    "aliases": [],
    "related": [
      "Near transfer",
      "Far transfer",
      "Transfer of training"
    ],
    "terms": [
      "Applying what I learned",
      "Using a skill in a new situation"
    ],
    "notes": [],
    "nearby": [
      "Domain dependence"
    ]
  },
  "information-bias": {
    "aliases": [],
    "related": [
      "Value of information"
    ],
    "terms": [
      "Seeking useless information",
      "More research won’t change my decision"
    ],
    "notes": []
  },
  "social-proof": {
    "aliases": [],
    "related": [
      "Informational social influence",
      "Information cascade",
      "Bandwagon effect"
    ],
    "terms": [
      "Following the crowd",
      "Everyone else is doing it",
      "Choosing the longest line"
    ],
    "notes": [],
    "nearby": [
      "Bandwagon fallacy",
      "Appeal to popularity"
    ]
  },
  "groupthink": {
    "aliases": [],
    "related": [
      "Illusion of unanimity",
      "Pluralistic ignorance"
    ],
    "terms": [
      "Nobody speaks up",
      "Pressure to agree",
      "Silence means agreement"
    ],
    "notes": []
  },
  "false-consensus": {
    "title": "False consensus effect",
    "aliases": [],
    "related": [
      "False uniqueness effect"
    ],
    "terms": [
      "Everyone thinks like me",
      "Overestimating agreement",
      "Assuming others share my preferences"
    ],
    "notes": []
  },
  "authority-bias": {
    "aliases": [],
    "related": [
      "Appeal to authority",
      "Argumentum ad verecundiam"
    ],
    "terms": [
      "Trusting a title",
      "Outside their expertise",
      "An expert said so"
    ],
    "notes": [],
    "nearby": [
      "Appeal to expertise"
    ]
  },
  "halo-effect": {
    "aliases": [],
    "related": [
      "Attractiveness halo"
    ],
    "terms": [
      "One good trait",
      "First impressions",
      "Good looks imply competence"
    ],
    "notes": [],
    "nearby": [
      "Horn effect",
      "Reverse halo effect"
    ]
  },
  "liking": {
    "title": "Liking bias",
    "aliases": [
      "Principle of liking"
    ],
    "related": [],
    "terms": [
      "Saying yes to someone I like",
      "Charming salesperson",
      "We have a lot in common"
    ],
    "notes": []
  },
  "reciprocity": {
    "aliases": [
      "Norm of reciprocity"
    ],
    "related": [],
    "terms": [
      "I owe them one",
      "Returning a favor",
      "Free sample pressure"
    ],
    "notes": []
  },
  "in-group-favoritism": {
    "aliases": [
      "Ingroup bias"
    ],
    "related": [
      "Us-versus-them effect"
    ],
    "terms": [
      "Favoring our own",
      "Double standards for my team",
      "Ingroup favouritism"
    ],
    "notes": [
      {
        "title": "Not-invented-here syndrome",
        "line": "We can discount a useful idea simply because another team came up with it.",
        "body": "Your team rejects a checklist from another office as too fussy. A month later a colleague proposes almost the same list and everyone likes it. Compare the two versions without the department names. Which differences still matter?",
        "terms": [
          "NIH syndrome",
          "Rejecting outside ideas"
        ],
        "slug": "not-invented-here-syndrome"
      }
    ],
    "nearby": [
      "Not invented here syndrome",
      "In group out group bias",
      "In-group bias",
      "In-group favouritism"
    ]
  },
  "status-and-envy": {
    "title": "Social comparison bias",
    "aliases": [],
    "related": [
      "Self-evaluation maintenance model"
    ],
    "terms": [
      "Feeling threatened by a rival",
      "Won’t hire someone better than me",
      "Protecting my position"
    ],
    "notes": []
  },
  "attribution-error": {
    "title": "Fundamental attribution error",
    "aliases": [
      "Correspondence bias"
    ],
    "related": [],
    "terms": [
      "Blaming personality",
      "Ignoring the circumstances",
      "Character or situation?"
    ],
    "notes": []
  },
  "self-serving-bias": {
    "aliases": [
      "Self-serving attributional bias"
    ],
    "related": [],
    "terms": [
      "Taking credit for success",
      "Blaming failure on bad luck",
      "It wasn’t my fault"
    ],
    "notes": [],
    "nearby": [
      "Self serving attribution"
    ]
  },
  "social-loafing": {
    "aliases": [],
    "related": [
      "Ringelmann effect",
      "Free riding"
    ],
    "terms": [
      "Less effort in a group",
      "Not pulling my weight",
      "Someone else will do it"
    ],
    "notes": []
  },
  "misaligned-incentives": {
    "aliases": [],
    "related": [
      "Perverse incentives",
      "Goodhart’s law",
      "Incentive super-response tendency"
    ],
    "terms": [
      "Rewarding the wrong thing",
      "Gaming the metric",
      "Hitting the target but missing the point"
    ],
    "notes": []
  },
  "rewards-and-motivation": {
    "title": "Overjustification effect",
    "aliases": [],
    "related": [
      "Motivation crowding",
      "Intrinsic motivation"
    ],
    "terms": [
      "Rewards backfire",
      "Losing interest when payment stops",
      "A hobby becomes a job"
    ],
    "notes": []
  },
  "strategic-misrepresentation": {
    "aliases": [],
    "related": [
      "Optimism bias",
      "Lowballing"
    ],
    "terms": [
      "Deliberately underestimating costs",
      "Inflated benefits",
      "Overpromising to win a contract"
    ],
    "notes": []
  },
  "the-sleeper-effect": {
    "aliases": [],
    "related": [
      "Discounting cue",
      "Dissociation hypothesis"
    ],
    "terms": [
      "Delayed persuasion",
      "Forgetting the source",
      "More convincing over time"
    ],
    "notes": []
  },
  "anchoring": {
    "aliases": [
      "Anchoring bias",
      "Anchoring effect",
      "Anchoring-and-adjustment heuristic"
    ],
    "related": [],
    "terms": [
      "First offer",
      "Asking price",
      "The first number sticks"
    ],
    "notes": [],
    "nearby": [
      "The anchor",
      "Anchors"
    ]
  },
  "contrast-effect": {
    "aliases": [],
    "related": [
      "Successive contrast",
      "Simultaneous contrast"
    ],
    "terms": [
      "Cheap by comparison",
      "What came before",
      "Side by side"
    ],
    "notes": []
  },
  "framing": {
    "aliases": [
      "Framing effect"
    ],
    "related": [
      "Attribute framing",
      "Risky choice framing"
    ],
    "terms": [
      "Same facts, different wording",
      "Glass half full",
      "How it’s phrased"
    ],
    "notes": [],
    "nearby": [
      "Asian disease problem"
    ]
  },
  "first-and-last-impressions": {
    "title": "Serial position effect",
    "aliases": [],
    "related": [
      "Primacy effect",
      "Recency effect"
    ],
    "terms": [
      "Remember the first and last",
      "Forget the middle",
      "Interview order"
    ],
    "notes": [
      {
        "title": "Primacy in first impressions",
        "line": "The first thing you learn about someone can color how you interpret what comes next.",
        "body": "Meet a “careful” colleague and a long pause might sound thoughtful. Meet a “hesitant” one and the same pause might seem indecisive. You could remember every word of both introductions. The difference lies in what the pause means to you.",
        "terms": [
          "First impression bias",
          "Primacy effect in impression formation"
        ],
        "slug": "primacy-in-first-impressions"
      }
    ],
    "nearby": [
      "Primacy and recency effects"
    ]
  },
  "salience": {
    "title": "Salience bias",
    "aliases": [],
    "related": [
      "Attentional capture"
    ],
    "terms": [
      "What stands out",
      "The loudest complaint",
      "Grabs my attention"
    ],
    "notes": [],
    "nearby": [
      "Salience effect"
    ]
  },
  "inattentional-blindness": {
    "aliases": [],
    "related": [
      "Selective attention"
    ],
    "terms": [
      "Invisible gorilla",
      "Counting passes",
      "Miss the obvious"
    ],
    "notes": [],
    "nearby": [
      "Illusion of attention"
    ]
  },
  "missing-signals": {
    "title": "Feature-positive effect",
    "aliases": [],
    "related": [],
    "terms": [
      "What didn’t happen",
      "Absent cues",
      "No news is good news"
    ],
    "notes": []
  },
  "availability-heuristic": {
    "aliases": [],
    "related": [
      "Availability bias",
      "Ease of retrieval"
    ],
    "terms": [
      "Easy to recall",
      "Seems common",
      "What comes to mind"
    ],
    "notes": [],
    "nearby": [
      "Availability cascade"
    ]
  },
  "the-identifiable-victim": {
    "title": "Identifiable victim effect",
    "aliases": [
      "Identified victim effect"
    ],
    "related": [
      "Singularity effect"
    ],
    "terms": [
      "A name and a face",
      "One child",
      "Charity appeal"
    ],
    "notes": [],
    "nearby": [
      "Personification"
    ]
  },
  "news-as-a-sample": {
    "title": "News selection bias",
    "aliases": [],
    "related": [
      "Media bias"
    ],
    "terms": [
      "What makes headlines",
      "Dramatic events",
      "News coverage"
    ],
    "notes": [
      {
        "title": "News illusion",
        "line": "Keeping up with every development can feel like gaining useful knowledge.",
        "body": "You read twenty updates about a rail strike. The one piece of information you need is whether your train will run. Count how many updates changed your plans. A city reporter covering the same strike would have a different answer.",
        "terms": [
          "News consumption",
          "Following every update"
        ],
        "slug": "news-illusion"
      }
    ],
    "nearby": [
      "News illusion"
    ]
  },
  "novelty": {
    "title": "Novelty effect",
    "aliases": [],
    "related": [
      "Novelty bonus"
    ],
    "terms": [
      "Shiny new toy",
      "The novelty wears off",
      "Thrill of the new"
    ],
    "notes": [
      {
        "title": "Novelty bias",
        "line": "It is easy to mistake the excitement of a new tool for evidence that it will replace an old one.",
        "body": "At a trade show, everyone tries the digital sketchpad. The pencils sit untouched. To decide what to stock next year, look at what the artists still reach for six months after the demonstration.",
        "terms": [
          "Neomania",
          "New is better"
        ],
        "slug": "novelty-bias"
      }
    ],
    "nearby": [
      "Neomania"
    ]
  },
  "affect-heuristic": {
    "aliases": [],
    "related": [
      "Risk as feelings"
    ],
    "terms": [
      "Gut feeling",
      "It feels safe",
      "Risks and benefits"
    ],
    "notes": [],
    "nearby": [
      "Question substitution"
    ]
  },
  "the-professional-lens": {
    "title": "Einstellung effect",
    "aliases": [
      "Mental set"
    ],
    "related": [
      "Law of the instrument",
      "Maslow’s hammer",
      "Déformation professionnelle"
    ],
    "terms": [
      "Everything looks like a nail",
      "Familiar solution",
      "Professional blind spot"
    ],
    "notes": [],
    "nearby": [
      "Law of the hammer"
    ]
  },
  "when-to-slow-down": {
    "aliases": [],
    "related": [
      "Skill-focused attention",
      "Choking under pressure"
    ],
    "terms": [
      "Overthinking",
      "Muscle memory",
      "Paralysis by analysis"
    ],
    "notes": [],
    "nearby": [
      "Simple logic",
      "System 1",
      "System 2",
      "Dual process theory",
      "Fast thinking",
      "Slow thinking",
      "Bat and ball problem",
      "Cognitive reflection test"
    ]
  },
  "decision-fatigue": {
    "aliases": [
      "Choice fatigue"
    ],
    "related": [
      "Ego depletion"
    ],
    "terms": [
      "Tired of choosing",
      "Too many decisions",
      "Long ballot"
    ],
    "notes": []
  },
  "change-blindness": {
    "aliases": [],
    "related": [],
    "terms": [
      "Door experiment",
      "Spot the difference",
      "Continuity error"
    ],
    "notes": []
  },
  "sunk-cost": {
    "aliases": [
      "Sunk cost effect",
      "Concorde fallacy"
    ],
    "related": [
      "Escalation of commitment"
    ],
    "terms": [
      "Throwing good money after bad",
      "I already paid",
      "Too far to quit"
    ],
    "notes": [],
    "nearby": [
      "Sunk costs",
      "Sunken cost fallacy"
    ]
  },
  "effort-justification": {
    "aliases": [
      "Justification of effort"
    ],
    "related": [
      "IKEA effect",
      "Effort paradox"
    ],
    "terms": [
      "I worked so hard",
      "Made it myself",
      "Worth the trouble"
    ],
    "notes": []
  },
  "cognitive-dissonance": {
    "aliases": [],
    "related": [
      "Postdecisional dissonance",
      "Choice-induced preference change"
    ],
    "terms": [
      "Conflicting beliefs",
      "Justifying a decision",
      "Rationalization"
    ],
    "notes": []
  },
  "endowment-effect": {
    "aliases": [],
    "related": [
      "Mere ownership effect"
    ],
    "terms": [
      "Worth more because it’s mine",
      "Reluctant to trade",
      "Buying price versus selling price"
    ],
    "notes": [],
    "nearby": []
  },
  "loss-aversion": {
    "aliases": [],
    "related": [
      "Prospect theory",
      "Reference dependence"
    ],
    "terms": [
      "Losing hurts",
      "Losses loom larger than gains",
      "Fear of losing"
    ],
    "notes": [],
    "nearby": [
      "Fourfold pattern"
    ]
  },
  "scarcity": {
    "title": "Scarcity principle",
    "aliases": [
      "Scarcity effect"
    ],
    "related": [],
    "terms": [
      "Only one left",
      "Limited edition",
      "Limited supply"
    ],
    "notes": [],
    "nearby": [
      "Scarcity error"
    ]
  },
  "winners-curse": {
    "aliases": [],
    "related": [
      "Common-value auctions"
    ],
    "terms": [
      "Overbidding",
      "Winning bid",
      "Lowest quote"
    ],
    "notes": []
  },
  "house-money-effect": {
    "aliases": [],
    "related": [
      "Mental accounting",
      "Break-even effect"
    ],
    "terms": [
      "Playing with house money",
      "Risking my winnings",
      "Windfall"
    ],
    "notes": []
  },
  "opportunity-cost": {
    "aliases": [],
    "related": [
      "Opportunity cost neglect"
    ],
    "terms": [
      "What am I giving up?",
      "Next best alternative",
      "Trade-off"
    ],
    "notes": [
      {
        "title": "Alternative blindness",
        "line": "We can spend so long weighing two options that we miss a third.",
        "body": "Buy the projector or cancel film night? The library lends one for free. You can calculate the costs of the first two choices perfectly and still miss the best one if neither column in your comparison says “borrow.”",
        "terms": [
          "False dilemma",
          "False dichotomy",
          "Either or fallacy",
          "Overlooked alternatives"
        ],
        "slug": "alternative-blindness"
      },
      {
        "title": "The value of a volunteer’s time",
        "line": "The most useful way to help depends on what the group needs and what you can offer instead.",
        "body": "A shelter needs both a fence painted and a jammed booking system fixed. Its only volunteer programmer picks up a brush. Before changing jobs, she asks who else can do each task. Money, companionship and the chance to learn can matter too.",
        "terms": [
          "Volunteer’s folly",
          "Opportunity cost of volunteering"
        ],
        "slug": "the-value-of-a-volunteers-time"
      }
    ],
    "nearby": [
      "Volunteer’s folly",
      "Alternative blindness"
    ]
  },
  "keeping-options-open": {
    "aliases": [
      "Keeping doors open"
    ],
    "related": [
      "Decision reversibility"
    ],
    "terms": [
      "Disappearing options",
      "Backup plan",
      "Afraid to commit"
    ],
    "notes": [],
    "nearby": [
      "Inability to close doors"
    ]
  },
  "choice-overload": {
    "aliases": [
      "Overchoice"
    ],
    "related": [
      "Paradox of choice",
      "Choice deferral"
    ],
    "terms": [
      "Too many options",
      "Decision paralysis",
      "Jam experiment"
    ],
    "notes": []
  },
  "default-effect": {
    "aliases": [
      "Default bias"
    ],
    "related": [
      "Status quo bias",
      "Choice architecture"
    ],
    "terms": [
      "Preselected option",
      "Opt out",
      "Already checked"
    ],
    "notes": []
  },
  "anticipated-regret": {
    "aliases": [],
    "related": [
      "Regret aversion",
      "Regret theory"
    ],
    "terms": [
      "Fear of regret",
      "If only",
      "What if I’m wrong?"
    ],
    "notes": []
  },
  "acting-and-standing-by": {
    "title": "Omission bias",
    "aliases": [],
    "related": [],
    "terms": [
      "Doing nothing",
      "Action versus inaction",
      "Fear of blame"
    ],
    "notes": [
      {
        "title": "Action bias",
        "line": "Doing something can feel more responsible than waiting, even when waiting is the better bet.",
        "body": "A coach changes the lineup after a single loss. Asked what went wrong, she says, “I couldn’t just sit there.” The pressure to look useful can push us to act. Omission bias pulls the other way when we fear blame for intervening.",
        "terms": [
          "Urge to act",
          "Doing something just to do something",
          "Commission bias"
        ],
        "slug": "action-bias"
      }
    ],
    "nearby": [
      "Action bias",
      "Commission bias"
    ]
  },
  "decoy-effect": {
    "aliases": [
      "Attraction effect",
      "Asymmetric dominance effect"
    ],
    "related": [],
    "terms": [
      "Third option",
      "Decoy pricing",
      "Worse deal for the same price"
    ],
    "notes": []
  },
  "zero-price-effect": {
    "aliases": [],
    "related": [],
    "terms": [
      "The power of free",
      "Free stuff",
      "Free shipping"
    ],
    "notes": []
  },
  "planning": {
    "aliases": [],
    "related": [
      "Inside view",
      "Outside view",
      "Reference class forecasting"
    ],
    "terms": [
      "Underestimating how long things take",
      "Always missing deadlines"
    ],
    "notes": [],
    "nearby": [
      "Optimism bias"
    ]
  },
  "exponential-growth": {
    "title": "Exponential growth bias",
    "aliases": [],
    "related": [],
    "terms": [
      "Underestimating compound growth",
      "Doubling every year",
      "Compound interest"
    ],
    "notes": []
  },
  "present-bias": {
    "aliases": [],
    "related": [
      "Hyperbolic discounting",
      "Time inconsistency",
      "Preference reversal"
    ],
    "terms": [
      "Instant gratification",
      "A smaller reward now"
    ],
    "notes": []
  },
  "procrastination": {
    "aliases": [],
    "related": [
      "Task aversion"
    ],
    "terms": [
      "Putting things off",
      "Avoiding a difficult task",
      "Leaving it until the last minute"
    ],
    "notes": []
  },
  "unfinished-tasks": {
    "aliases": [],
    "related": [
      "Zeigarnik effect",
      "Ovsiankina effect",
      "Work-related rumination"
    ],
    "terms": [
      "Unfinished business",
      "Can’t switch off after work",
      "Picking up where I left off"
    ],
    "notes": []
  },
  "overconfidence": {
    "aliases": [
      "Overconfidence effect"
    ],
    "related": [
      "Overprecision",
      "Overestimation",
      "Overplacement"
    ],
    "terms": [
      "Too sure of myself",
      "Estimates too narrow"
    ],
    "notes": [],
    "nearby": [
      "Illusion of validity"
    ]
  },
  "forecast-quality": {
    "aliases": [],
    "related": [
      "Forecast verification",
      "Calibration",
      "Brier score"
    ],
    "terms": [
      "How accurate are predictions?",
      "Beating a simple baseline",
      "Checking a forecast"
    ],
    "notes": [],
    "nearby": [
      "Forecast illusion"
    ]
  },
  "limits-of-induction": {
    "title": "Problem of induction",
    "aliases": [
      "Hume’s problem of induction"
    ],
    "related": [],
    "terms": [
      "Assuming the past will repeat",
      "It’s always worked before"
    ],
    "notes": []
  },
  "hedonic-adaptation": {
    "aliases": [],
    "related": [
      "Hedonic treadmill",
      "Happiness set point"
    ],
    "terms": [
      "Getting used to good things",
      "The novelty wears off"
    ],
    "notes": []
  },
  "expectations": {
    "title": "Self-fulfilling prophecy",
    "aliases": [],
    "related": [
      "Behavioral confirmation",
      "Pygmalion effect",
      "Golem effect"
    ],
    "terms": [
      "Living up to expectations",
      "Treating someone as if they’re shy"
    ],
    "notes": [
      {
        "title": "Expectation effect",
        "line": "A label can change how we experience something even when the thing itself stays the same.",
        "body": "A tasting host pours the same tea into two cups and calls one a rare harvest. You notice a finer aroma in that cup. In a self-fulfilling prophecy, your expectations can change another person’s behavior. Here the tea never changes.",
        "terms": [
          "Expectancy effect",
          "Price quality expectations"
        ],
        "slug": "expectation-effect"
      }
    ]
  },
  "hindsight-bias": {
    "aliases": [
      "Knew-it-all-along effect"
    ],
    "related": [],
    "terms": [
      "I knew it all along",
      "Obvious in hindsight",
      "I saw it coming"
    ],
    "notes": []
  },
  "reconstructed-memory": {
    "title": "Reconstructive memory",
    "aliases": [],
    "related": [
      "Misinformation effect",
      "Source monitoring"
    ],
    "terms": [
      "False memories",
      "Mixing up what I heard and what I saw",
      "Unreliable eyewitnesses"
    ],
    "notes": [],
    "nearby": [
      "Falsification of history"
    ]
  },
  "peak-end-rule": {
    "aliases": [
      "Peak–end effect"
    ],
    "related": [
      "Duration neglect"
    ],
    "terms": [
      "Judging a trip by the ending",
      "Remembering the best or worst moment"
    ],
    "notes": [],
    "nearby": [
      "Experiencing self",
      "Remembering self",
      "Two selves"
    ]
  },
  "rosy-retrospection": {
    "aliases": [],
    "related": [
      "Fading affect bias"
    ],
    "terms": [
      "Rose-colored glasses",
      "The good old days",
      "Remembering it better than it was"
    ],
    "notes": []
  },
  "impact-bias": {
    "aliases": [],
    "related": [
      "Affective forecasting",
      "Durability bias",
      "Immune neglect"
    ],
    "terms": [
      "Overestimating future happiness",
      "How long disappointment will last"
    ],
    "notes": []
  },
  "projection-bias": {
    "aliases": [],
    "related": [
      "Hot–cold empathy gap"
    ],
    "terms": [
      "Shopping while hungry",
      "Assuming my tastes won’t change"
    ],
    "notes": []
  },
  "gambler": {
    "aliases": [
      "Monte Carlo fallacy"
    ],
    "related": [
      "Hot hand fallacy"
    ],
    "terms": [
      "A win is overdue",
      "The streak has to end",
      "Independent coin tosses"
    ],
    "notes": []
  },
  "base-rate-neglect": {
    "aliases": [
      "Base-rate fallacy"
    ],
    "related": [
      "Representativeness heuristic"
    ],
    "terms": [
      "How common is it?",
      "False positives",
      "Ignoring the prior odds"
    ],
    "notes": [],
    "nearby": [
      "Tom W",
      "Base rate bias"
    ]
  },
  "probability-neglect": {
    "aliases": [
      "Neglect of probability"
    ],
    "related": [
      "Probability insensitivity"
    ],
    "terms": [
      "Ignoring the odds",
      "Fear of the worst case",
      "Focusing on the jackpot"
    ],
    "notes": [],
    "nearby": []
  },
  "conjunction-fallacy": {
    "aliases": [],
    "related": [
      "Linda problem",
      "Conjunction rule",
      "Representativeness heuristic"
    ],
    "terms": [
      "More detail sounds more likely",
      "Probability of both events"
    ],
    "notes": [],
    "nearby": [
      "Linda effect",
      "Linda fallacy"
    ]
  },
  "small-samples": {
    "title": "Law of small numbers",
    "aliases": [
      "Insensitivity to sample size"
    ],
    "related": [
      "Law of large numbers"
    ],
    "terms": [
      "Too few observations",
      "How many trials?",
      "Two wins out of two"
    ],
    "notes": [],
    "nearby": [
      "Belief in the law of small numbers"
    ]
  },
  "misleading-averages": {
    "aliases": [],
    "related": [
      "Arithmetic mean",
      "Median",
      "Skewed distribution"
    ],
    "terms": [
      "Mean vs median",
      "Outliers skew the average",
      "What’s typical?"
    ],
    "notes": [],
    "nearby": [
      "Problem with averages"
    ]
  },
  "the-will-rogers-phenomenon": {
    "aliases": [
      "Will Rogers effect"
    ],
    "related": [
      "Stage migration"
    ],
    "terms": [
      "Both averages go up",
      "Moving someone between groups",
      "Reclassification"
    ],
    "notes": []
  },
  "clusters-and-coincidences": {
    "aliases": [],
    "related": [
      "Law of truly large numbers",
      "Birthday paradox",
      "Clustering illusion"
    ],
    "terms": [
      "Surprising coincidences",
      "Seeing patterns in randomness",
      "Many chances for a match"
    ],
    "notes": [
      {
        "title": "Clustering illusion",
        "line": "A streak can look like a pattern with a cause, even when chance alone could easily produce it.",
        "body": "A playlist shuffles three songs by one artist into a row. You suspect a broken shuffle. But a random order allows neighbors. A player that always separates songs by the same artist has to enforce a rule to get that result.",
        "terms": [
          "Random streaks",
          "Seeing patterns",
          "Pattern illusion"
        ],
        "slug": "clustering-illusion"
      }
    ]
  },
  "regression-to-the-mean": {
    "aliases": [
      "Regression towards the mean"
    ],
    "related": [
      "Regression fallacy"
    ],
    "terms": [
      "Back to average",
      "A rebound after a bad day",
      "Extreme scores"
    ],
    "notes": [],
    "nearby": []
  },
  "luck-and-skill": {
    "title": "Illusion of skill",
    "aliases": [],
    "related": [
      "Fooled by randomness"
    ],
    "terms": [
      "Lucky streak",
      "One lucky win",
      "Can the winner repeat it?"
    ],
    "notes": [
      {
        "title": "Beginner’s luck",
        "line": "An early win can convince us we have a talent before we know how often we can repeat it.",
        "body": "Your first photo wins a local contest. Now you’re pricing studio space. The win is evidence that one picture impressed the judges. Several more shoots, including the ones you would rather forget, will tell you more about making a living at it.",
        "terms": [
          "First time lucky",
          "Early success"
        ],
        "slug": "beginners-luck"
      }
    ],
    "nearby": [
      "Beginner’s luck",
      "Illusion of validity"
    ]
  },
  "illusion-of-control": {
    "aliases": [],
    "related": [],
    "terms": [
      "Picking my own lottery numbers",
      "Lucky rituals",
      "Controlling random events"
    ],
    "notes": []
  },
  "outcome-bias": {
    "aliases": [
      "Resulting"
    ],
    "related": [],
    "terms": [
      "Judging a choice by its result",
      "Good decision, bad outcome",
      "It worked so it was right"
    ],
    "notes": [
      {
        "title": "Alternative outcomes",
        "line": "Judge a decision against the range of things that could have happened when it was made.",
        "body": "A host orders food for eighty guests despite a hundred firm replies. A train cancellation keeps twenty people away. Dinner goes perfectly. Replay that choice on a night when the trains run on time and you can see the risk the host took.",
        "terms": [
          "Alternative paths",
          "Counterfactual outcomes"
        ],
        "slug": "alternative-outcomes"
      }
    ],
    "nearby": [
      "Alternative paths"
    ]
  },
  "ambiguity-aversion": {
    "aliases": [
      "Ambiguity effect"
    ],
    "related": [
      "Ellsberg paradox"
    ],
    "terms": [
      "Unknown odds",
      "Preferring a known risk",
      "Missing probabilities"
    ],
    "notes": []
  },
  "rare-shocks": {
    "aliases": [],
    "related": [
      "Underweighting of rare events",
      "Description–experience gap",
      "Black swan"
    ],
    "terms": [
      "Low probability high impact",
      "It’s never happened before",
      "Risk of ruin"
    ],
    "notes": [
      {
        "title": "Black swan",
        "line": "Some events with enormous consequences fall outside the possibilities we thought to consider.",
        "body": "A theater has plans for a broken spotlight, a sick actor and a power cut. Then a discovery under the stage turns the whole building into an archaeological site. Afterward, everyone remembers a clue. Beforehand, nobody put the possibility on the list.",
        "terms": [
          "Black swan event",
          "Unforeseen shocks"
        ],
        "slug": "black-swan"
      }
    ]
  },
  "denominator-neglect": {
    "aliases": [
      "Ratio bias"
    ],
    "related": [],
    "terms": [
      "Out of how many?",
      "More winners worse odds",
      "Counts vs percentages"
    ],
    "notes": []
  },
  "simpsons-paradox": {
    "aliases": [
      "Yule–Simpson effect",
      "Reversal paradox"
    ],
    "related": [],
    "terms": [
      "Trend reverses across groups",
      "Wins each subgroup but loses overall"
    ],
    "notes": []
  }
};
const readingPaths = [{"lookups":["Rolf Dobelli","Dobelli","The art of thinking clearly"],"ideas":["confirmation","survivorship-bias","selection-into-a-program","sampling-bias","switching-groups-in-a-trial","cherry-picking","untestable-promises","causal-shortcuts","narrative-bias","associations-and-contagion","the-forer-effect","the-limits-of-introspection","fluent-explanations","empty-reasons","transfer-of-learning","information-bias","social-proof","groupthink","false-consensus","authority-bias","halo-effect","liking","reciprocity","in-group-favoritism","status-and-envy","attribution-error","self-serving-bias","social-loafing","misaligned-incentives","rewards-and-motivation","strategic-misrepresentation","the-sleeper-effect","anchoring","contrast-effect","framing","first-and-last-impressions","salience","inattentional-blindness","missing-signals","availability-heuristic","the-identifiable-victim","news-as-a-sample","novelty","affect-heuristic","the-professional-lens","when-to-slow-down","decision-fatigue","sunk-cost","effort-justification","cognitive-dissonance","endowment-effect","loss-aversion","scarcity","winners-curse","house-money-effect","opportunity-cost","keeping-options-open","choice-overload","default-effect","anticipated-regret","acting-and-standing-by","planning","exponential-growth","present-bias","procrastination","unfinished-tasks","overconfidence","forecast-quality","limits-of-induction","hedonic-adaptation","expectations","hindsight-bias","reconstructed-memory","gambler","base-rate-neglect","probability-neglect","conjunction-fallacy","small-samples","misleading-averages","the-will-rogers-phenomenon","clusters-and-coincidences","regression-to-the-mean","luck-and-skill","illusion-of-control","outcome-bias","ambiguity-aversion","rare-shocks"]},{"lookups":["Daniel Kahneman","Kahneman","Thinking fast and slow","Thinking fast & slow"],"ideas":["when-to-slow-down","anchoring","small-samples","availability-heuristic","conjunction-fallacy","base-rate-neglect","planning","narrative-bias","overconfidence","peak-end-rule","luck-and-skill","fluent-explanations","loss-aversion","framing","affect-heuristic","regression-to-the-mean","endowment-effect","probability-neglect"]}];
