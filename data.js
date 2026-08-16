window.DATA = {
  "version": 1,

  "danger": {
    "tierDays": 7,
    "rampCap": 4,
    "maxDifficulty": 12,
    "names": ["Quiet", "Uneasy", "Restless", "Dire", "Nightmarish", "Cataclysmic", "Apocalyptic"]
  },

  "threats": {
    "list": ["Wights", "Ghouls", "Bandits", "Goblins", "Giant Spiders", "Cultists", "Dire Wolves", "Minor Elemental", "Ogre (war band)", "Night Hags", "Wraith Lord", "Hill Giant"],
    "byTier": [
      ["Wights", "Ghouls", "Bandits", "Goblins", "Giant Spiders", "Cultists", "Dire Wolves", "Minor Elemental"],
      ["Ogre (war band)", "Night Hags"],
      ["Wraith Lord", "Hill Giant"]
    ],
    "tier": {
      "Wights": 0, "Ghouls": 0, "Bandits": 0, "Goblins": 0, "Giant Spiders": 0, "Cultists": 0, "Dire Wolves": 0, "Minor Elemental": 0,
      "Ogre (war band)": 1, "Night Hags": 1, "Wraith Lord": 2, "Hill Giant": 2
    },
    "difficulty": {
      "Wights": 3, "Ghouls": 3, "Bandits": 2, "Goblins": 2, "Giant Spiders": 3, "Cultists": 4, "Dire Wolves": 3, "Minor Elemental": 4,
      "Ogre (war band)": 4, "Night Hags": 4, "Wraith Lord": 5, "Hill Giant": 5
    }
  },

  "locations": {
    "list": [
      "burial mound by the road's bend",
      "old mill by the river",
      "abandoned watchtower",
      "deep woods cave",
      "forgotten cellar under the crossroads",
      "collapsed mine entrance"
    ],
    "travel": {
      "burial mound by the road's bend": 1,
      "old mill by the river": 2,
      "abandoned watchtower": 2,
      "deep woods cave": 3,
      "forgotten cellar under the crossroads": 1,
      "collapsed mine entrance": 3
    }
  },

  "numbers": {
    "list": ["3-5", "6-8", "9-12", "Swarm (15+)"],
    "mod": { "3-5": 0, "6-8": 1, "9-12": 2, "Swarm (15+)": 3 }
  },

  "timings": ["Night only", "Dusk emergence", "Every third night", "Unpredictable", "During storms"],

  "weaknesses": ["Silver", "Fire", "Cold iron", "Holy water", "Loud noise", "Herb bundle", "Daylight"],

  "parties": [
    { "id": "blades", "name": "The Silver Blades", "level": 3, "xp": 75, "cut": 0.4, "flavor": "A dependable crew of seasoned adventurers. Take a fair cut.", "emoji": "⚔️" },
    { "id": "veterans", "name": "Varick's Veterans", "level": 5, "xp": 250, "cut": 0.55, "flavor": "Hardened old campaigners. Costly, but they finish what they start.", "emoji": "🛡️" },
    { "id": "greenhands", "name": "The Greenhands", "level": 1, "xp": 0, "cut": 0.25, "flavor": "Eager youths with more courage than armor. Cheap, and it shows.", "emoji": "🗡️" }
  ],

  "recruitPool": [
    { "name": "The Redcaps", "flavor": "Mercenaries from the north with more scars than stories.", "emoji": "🔰" },
    { "name": "The Stonebreakers", "flavor": "Miners who got tired of hitting rock.", "emoji": "⛏️" },
    { "name": "Maren's Marauders", "flavor": "A half-competent crew led by a woman with a plan.", "emoji": "🪓" },
    { "name": "The Hillmen", "flavor": "Hillfolk spearmen, sturdy and cheap.", "emoji": "🗿" }
  ],
  "recruitFeePerLevel": 10,
  "recruitCut": 0.3,

  "methods": [
    { "id": "question", "name": "Question Source", "desc": "Threat, location, numbers, or timing — 2 questions.", "timeCost": 0, "resourceCost": 0, "weights": { "truth": 0.50, "distortion": 0.30, "noise": 0.20 }, "focus": ["threat", "location", "numbers", "timing"], "needsSource": true, "maxUses": 2 },
    { "id": "bestiary", "name": "Bestiary", "desc": "Requires a locked-in threat. Reveals the weakness and the timing — once per rumor.", "timeCost": 0, "resourceCost": 0, "weights": { "truth": 0.70, "distortion": 0.20, "noise": 0.10 }, "wrongThreatWeights": { "truth": 0.25, "distortion": 0.45, "noise": 0.30 }, "focus": ["weakness", "timing"], "gives": ["weakness", "timing"], "needsThreatLock": true, "maxUses": 1 },
    { "id": "weathervane", "name": "Weathervane", "desc": "Read the omens in the shifting wind. Location only.", "timeCost": 1, "resourceCost": 0, "weights": { "truth": 0.90, "distortion": 0.07, "noise": 0.03 }, "focus": ["location"], "always": true },
    { "id": "scrying", "name": "Scrying Dish", "desc": "Requires a locked-in location. Threat, numbers, or timing.", "timeCost": 1, "resourceCost": 2, "weights": { "truth": 0.70, "distortion": 0.20, "noise": 0.10 }, "focus": ["threat", "numbers", "timing"], "needsLocationLock": true },
    { "id": "scout", "name": "Send Scout", "desc": "Requires a locked-in location. Send a party to recon — costs a party's level in gold per day of travel.", "timeCost": 2, "resourceCost": 4, "weights": { "truth": 0.85, "distortion": 0.10, "noise": 0.05 }, "focus": ["threat", "numbers", "timing"], "needsLocationLock": true }
  ],

  "methodUpgrades": {
    "bestiary": [
      { "cost": 50, "truth": 0.05, "label": "Studied notes (75% reliable)" },
      { "cost": 100, "truth": 0.05, "label": "A true bestiary (80% reliable)" },
      { "cost": 200, "truth": 0.05, "label": "A master's bestiary (85% reliable)" }
    ],
    "weathervane": [
      { "cost": 50, "truth": 0.05, "label": "Sharper omens (95% location)" },
      { "cost": 100, "truth": 0.03, "label": "Truer winds (98% location)" },
      { "cost": 200, "truth": 0.01, "label": "Certain winds (99% location)" }
    ],
    "scrying": [
      { "cost": 50, "resourceCost": 1, "label": "Cheaper dish (1g)" },
      { "cost": 100, "targetUnlocked": 0.6, "label": "Guided visions (60% target unlocked intel)" },
      { "cost": 200, "truth": 0.08, "label": "Clearer water (78% reliable)" }
    ],
    "scout": [
      { "cost": 50, "targetUnlocked": 0.6, "label": "Probing scouts (60% target unlocked intel)" },
      { "cost": 100, "truth": 0.05, "label": "Wiser scouts (90% reliable)" },
      { "cost": 200, "truth": 0.03, "label": "Sharp-eyed scouts (93% reliable)" }
    ]
  },

  "gossip": {
    "name": "Tavern Gossip",
    "weights": { "truth": 0.35, "distortion": 0.35, "noise": 0.30 },
    "focus": ["threat", "location", "numbers", "timing", "weakness"]
  },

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

  "economy": {
    "rumorWindow": 6,
    "confidenceThreshold": 0.6,
    "gossipRumorChance": 0.10,
    "startingDrinks": 25,
    "drinkBatch": 25,
    "brewCost": 10
  },

  "exactNumbers": { "gold": 5, "trust": 5 },

  "xp": {
    "levelBase": 25,
    "maxLevel": 10,
    "perDiff": 10,
    "weakness": 10,
    "timing": 10,
    "underdog": 8,
    "scout": 8
  },

  "rewards": {
    "perfect": {
      "title": "Total Success",
      "tone": "good",
      "goldBase": 40,
      "goldPerDiff": 2,
      "trust": 15,
      "body": "{party} returned at dawn, {threatLower} dust on their boots and a sack of salvage. '{threatPlural} at the {location}, just like you said. {numbers} of them. The {weaknessLower} did the job. We found a leader too, with a snaky crest on old armor. House Varn, you think? Here's your cut.'"
    },
    "casualty": {
      "title": "Bruised but Victorious",
      "tone": "muted",
      "goldBase": 25,
      "goldPerDiff": 1,
      "trust": -5,
      "body": "{party} came back at dawn, half of them leaning on the other half. 'You called it exactly — the {threatLower} at the {location}, every last detail. But we were stretched too thin. Kell took a bad hit. He'll live, but we'll be a while on the mend.' The {weaknessLower} did its work, and hitting them at the right hour kept a bad night from being worse. They drop a smaller sack on the bar. 'For the trouble.'"
    },
    "partial": {
      "title": "Partial Success",
      "tone": "muted",
      "goldBase": 20,
      "goldPerDiff": 1,
      "trust": 0,
      "body": "They came back bloodied but alive. '{lead}'{weaknessFrag}{timingFrag}",
      "numbersUnder": "Good call on the {location}. But you said {numbersGuess} — there were {numbers}. Varic took a bad hit. He'll live, but he's not happy.",
      "timingWrong": "They found the {location} all right, and the {threatPluralLower} were there — but not when you said they'd be. The party was caught mid-march, spread thin. Varic took a bad hit. He'll live, but he's not happy.",
      "weaknessWrong": "They found the {location} and the {threatPluralLower} with them. But the counter you sent them with was no good, and it cost them. Varic took a bad hit. He'll live, but he's not happy.",
      "weaknessFrag": " The {weaknessLower} did its work where it counted.",
      "timingFrag": " Striking at the right hour bought them the edge they needed."
    },
    "angry": {
      "title": "Partial Failure",
      "tone": "bad",
      "goldBase": 5,
      "goldPerDiff": 1,
      "trust": -12,
      "body": "'{threat}? {threatUpper}? Those were {threatPluralLower}, innkeep. Living, breathing, very-much-not-{threatLower} {threatPluralLower}. We brought {brought}. Half of their kind got away.' {preparedLine}",
      "brought": ["silver", "fire oil", "holy water"],
      "preparedLine": "They twisted your arm for half payment, then left in a mood — Kell's arm is in a splint and the lot of them are laid up for a week."
    },
    "misfire": {
      "title": "Wrong Place",
      "tone": "bad",
      "goldBase": 0,
      "goldPerDiff": 0,
      "trust": -10,
      "body": "{party} came back just before dawn, dusty and unharmed — and not happy about it. 'We walked all night to {locationGuess} and found nothing. Not a track, not a whisper. Your source's a fool, or you are.' No loot, no fight — just a wasted night. The rumor's still out there."
    },
    "wipe": {
      "title": "Total Failure",
      "tone": "bad",
      "goldBase": 0,
      "goldPerDiff": 0,
      "trust": -25,
      "body": "{party} never came back. The guild is asking questions — hard ones, about the intel you sold them. Word spreads fast in a town this size."
    }
  },

  "recovery": {
    "casualty": [1, 2],
    "partial": [2, 3],
    "angry": [5, 8]
  }
};
