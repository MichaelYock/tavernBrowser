window.DIALOG = {
  "version": 1,

  "dangerNames": ["Quiet", "Uneasy", "Restless", "Dire", "Nightmarish", "Cataclysmic", "Apocalyptic"],

  "parties": {
    "blades": { "name": "The Silver Blades", "flavor": "A dependable crew of seasoned adventurers. Take a fair cut." },
    "veterans": { "name": "Varick's Veterans", "flavor": "Hardened old campaigners. Costly, but they finish what they start." },
    "greenhands": { "name": "The Greenhands", "flavor": "Eager youths with more courage than armor. Cheap, and it shows." }
  },

  "recruitPool": {
    "redcaps": { "name": "The Redcaps", "flavor": "Mercenaries from the north with more scars than stories." },
    "stonebreakers": { "name": "The Stonebreakers", "flavor": "Miners who got tired of hitting rock." },
    "marauders": { "name": "Maren's Marauders", "flavor": "A half-competent crew led by a woman with a plan." },
    "hillmen": { "name": "The Hillmen", "flavor": "Hillfolk spearmen, sturdy and cheap." }
  },

  "methods": {
    "question": { "name": "Question Source", "desc": "Threat, location, numbers, or timing — 2 questions." },
    "bestiary": { "name": "Bestiary", "desc": "Requires a locked-in threat. Reveals the weakness and the timing — once per rumor." },
    "weathervane": { "name": "Weathervane", "desc": "Read the omens in the shifting wind. Location only." },
    "scrying": { "name": "Scrying Dish", "desc": "Requires a locked-in location. Threat, numbers, or timing." },
    "scout": { "name": "Send Scout", "desc": "Requires a locked-in location. Send a party to recon — costs a party's level in gold per day of travel." }
  },

  "methodUpgrades": {
    "bestiary": [
      "Studied notes (75% reliable)",
      "A true bestiary (80% reliable)",
      "A master's bestiary (85% reliable)"
    ],
    "weathervane": [
      "Sharper omens (95% location)",
      "Truer winds (98% location)",
      "Certain winds (99% location)"
    ],
    "scrying": [
      "Cheaper dish (1g)",
      "Guided visions (60% target unlocked intel)",
      "Clearer water (78% reliable)"
    ],
    "scout": [
      "Probing scouts (60% target unlocked intel)",
      "Wiser scouts (90% reliable)",
      "Sharp-eyed scouts (93% reliable)"
    ]
  },

  "gossipName": "Tavern Gossip",

  "sources": [
    { "name": "Halvar the Merchant", "intro": "A merchant stumbles in, clutching a bandaged arm. 'The North Road... attacked... three days ago. I barely escaped.' He collapses into a chair. You pour him a drink." },
    { "name": "Mara the Trapper", "intro": "Mara pushes through the door with mud to her knees, eyes wide. 'You'll not believe what I found out past the river.' She downs the tankard you slide over before she says another word." },
    { "name": "Old Benno the Watchman", "intro": "Old Benno hobbles in from his shift, shaking his head. 'Not another night of it, innkeep. Something's moving out there that means trouble.' He settles in, wheezing." },
    { "name": "Sister Yanna the Healer", "intro": "Sister Yanna arrives pale and quiet, wringing her hands. 'I've seen the wounds. I've seen what they did. You need to know what's coming.' She speaks low." }
  ],

  "gossipSources": [
    { "name": "Petra the Carter", "intro": "A mud-caked carter drains a tankard and leans in. 'You want trouble, innkeep? I just heard...' She tells you of something stirring out past the farms." },
    { "name": "Willem the Herbalist", "intro": "Willem the herbalist pads over, smelling of bitter roots. 'People don't listen to me,' he mutters. 'But you should. There's something moving out there that isn't natural.'" },
    { "name": "Tomas the Apprentice", "intro": "Tomas the smith's apprentice, apron still hot, whispers like it's a secret. 'Don't tell the master, but I heard where the trouble really is...'" },
    { "name": "Old Marta", "intro": "Old Marta knits by the hearth and never gossips — until tonight. 'Sit down, innkeep. I've been watching the roads for sixty years. I know what that means.'" }
  ],

  "claimTemplates": {
    "threat": {
      "truth": ["Silent figures slipping through the dark — {v}, no doubt about it.", "Those wounds weren't made by any blade. {v}. Has to be."],
      "distortion": ["I heard it was {v}. Definitely. My cousin saw them with swords.", "Everyone's whispering {v}. Must be true."]
    },
    "location": {
      "truth": ["They come from the {v}. I saw the tracks leading straight to it.", "The {v}, I'd put coins on it. Nothing goes near there now."],
      "distortion": ["Someone told me the {v}. Could be.", "If I had to guess, the {v}."]
    },
    "numbers": {
      "truth": ["Counted them myself. {v}, no more no less.", "I'd say {v}. They don't stop coming."],
      "distortion": ["They say {v}, but who can count in the dark?", "Around {v}, maybe more."]
    },
    "timing": {
      "truth": ["{v}. Always {v}. They never break the pattern.", "It only ever happens {v}."],
      "distortion": ["Might be {v}, that's what the hedge priest said.", "Marks on the coops say {v}, but he could be wrong."]
    },
    "weakness": {
      "truth": ["{v} stops them cold. Without it they're unstoppable.", "The one thing they fear is {v}. I've seen the burns."],
      "distortion": ["Old wives swear {v} does the job.", "Maybe {v}? Cheap enough to try."]
    }
  },

  "noiseLines": [
    "You know what I think? Dragon. Has to be. When's the last time anyone saw a dragon?",
    "I saw a goat that could talk once. This feels connected.",
    "The moon's been wrong for weeks. It's the moon, mark me.",
    "It lept at me in a dream and I woke up with a scratch. Coincidence?"
  ],

  "rewards": {
    "perfect": {
      "title": "Total Success",
      "body": "{party} returned at dawn, {threatLower} dust on their boots and a sack of salvage. '{threatPlural} at the {location}, just like you said. {numbers} of them. The {weaknessLower} did the job. We found a leader too, with a snaky crest on old armor. House Varn, you think? Here's your cut.'"
    },
    "casualty": {
      "title": "Bruised but Victorious",
      "body": "{party} came back at dawn, half of them leaning on the other half. 'You called it exactly — the {threatLower} at the {location}, every last detail. But we were stretched too thin. Kell took a bad hit. He'll live, but we'll be a while on the mend.' The {weaknessLower} did its work, and hitting them at the right hour kept a bad night from being worse. They drop a smaller sack on the bar. 'For the trouble.'"
    },
    "partial": {
      "title": "Partial Success",
      "body": "They came back bloodied but alive. '{lead}'{weaknessFrag}{timingFrag}",
      "numbersUnder": "Good call on the {location}. But you said {numbersGuess} — there were {numbers}. Varic took a bad hit. He'll live, but he's not happy.",
      "timingWrong": "They found the {location} all right, and the {threatPluralLower} were there — but not when you said they'd be. The party was caught mid-march, spread thin. Varic took a bad hit. He'll live, but he's not happy.",
      "weaknessWrong": "They found the {location} and the {threatPluralLower} with them. But the counter you sent them with was no good, and it cost them. Varic took a bad hit. He'll live, but he's not happy.",
      "weaknessFrag": " The {weaknessLower} did its work where it counted.",
      "timingFrag": " Striking at the right hour bought them the edge they needed."
    },
    "angry": {
      "title": "Partial Failure",
      "body": "'{expectedThreat}? {expectedThreatUpper}? Those were {threatPluralLower}, innkeep. Living, breathing, very-much-not-{expectedThreatLower} {threatPluralLower}. We brought {brought}. Half of their kind got away.' {preparedLine}",
      "brought": ["silver", "fire oil", "holy water"],
      "preparedLine": "They twisted your arm for half payment, then left in a mood — Kell's arm is in a splint and the lot of them are laid up for a week."
    },
    "misfire": {
      "title": "Wrong Place",
      "body": "{party} came back just before dawn, dusty and unharmed — and not happy about it. 'We walked all night to {locationGuess} and found nothing. Not a track, not a whisper. Your source's a fool, or you are.' No loot, no fight — just a wasted night. The rumor's still out there."
    },
    "wipe": {
      "title": "Total Failure",
      "body": "{party} never came back. The guild is asking questions — hard ones, about the intel you sold them. Word spreads fast in a town this size."
    }
  }
};
