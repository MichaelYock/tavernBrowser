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
    "question": { "icon": "💬", "name": "Question Source", "desc": "Threat, location, numbers, or timing — 2 questions." },
    "bestiary": { "icon": "📖", "name": "Bestiary", "desc": "Requires a locked-in threat. Reveals the weakness and the timing — once per rumor." },
    "weathervane": { "icon": "🧭", "name": "Weathervane", "desc": "Read the omens in the shifting wind. Location only." },
    "scrying": { "icon": "🔮", "name": "Scrying Dish", "desc": "Requires a locked-in location. Threat, numbers, or timing." },
    "scout": { "icon": "🏃", "name": "Send Scout", "desc": "Requires a locked-in location. Send a party to recon — costs a party's level in gold per day of travel." }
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

  "gossipLines": [
    "… aye, <intel>, that's the word.",
    "… <intel>. Mark me, innkeep.",
    "… <intel>. Swear on me mum.",
    "… <intel> — don't quote me.",
    "… <intel>, plain as day.",
    "… <intel>. Heard it twice now.",
    "… <intel>. Take it or leave it.",
    "… <intel>. That's the truth.",
    "… <intel>. You didn't hear it from me.",
    "… <intel>. I'd bet me life on it."
  ],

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
    "threat": ["…Aye, {v} is what I heard…", "…{v}… that's what's out there.", "…{v}, no doubt about it.", "…heard tell it's {v}…"],
    "location": ["…{v}… that's where they're holed up.", "…{v}, so they say.", "…heard it's {v}…", "…{v}… plain as day."],
    "numbers": ["…{v} of them, roughly.", "…{v}… from what I could count.", "…{v}, last I heard.", "…{v}… could be a few more."],
    "timing": ["…{v}… so they say.", "…{v}, or so the watchmen claim.", "…heard it's {v}…", "…{v}… that's the word."],
    "weakness": ["…{v} does the trick…", "…{v}… that's the counter.", "…heard {v} works…", "…{v}, can't hurt to try."]
  },

  "methodClaimTemplates": {
    "question": {
      "threat": ["The source swears they saw them — {v}, plain as the sun. They've no reason to lie.", "The source is certain of it: {v}. They've heard the name twice tonight."],
      "location": ["They lean in and name the place: {v}. They've walked that ground themselves.", "The source points a grimy finger — {v}, they insist. They know the road."],
      "numbers": ["The source reckons it in their head: {v}. They count well enough.", "After a pause, the source answers: {v}. It's the best they can swear to."],
      "timing": ["Ask about the when, and they answer: {v}. They've watched the road long enough.", "The source has seen the pattern — {v}, they whisper. It holds true."]
    },
    "bestiary": {
      "weakness": ["The bestiary entry is exact — {v} is the sure counter. Bring it, and they fall.", "The bestiary names it plainly: {v}. Every account agrees."],
      "timing": ["The bestiary lays out their habits: {v}. Strike at the right moment and they break.", "The bestiary records their movements: {v}. It is the surest guide."]
    },
    "weathervane": {
      "location": ["The weathervane swings and settles on {v}. The presence you seek lies there, a known road away."]
    },
    "scrying": {
      "threat": ["The dish clouds, then clears on {v}. The scrying water does not lie.", "The vision sharpens to a terrible certainty: {v}. You have seen it now."],
      "numbers": ["The vision shows them massed — {v} in all. The count holds.", "In the water you number them at {v}. The image stays steady."],
      "timing": ["The scrying water marks the timing: {v}. Trust what it shows.", "The dish reveals the hour of it: {v}. Make your plans around it."]
    },
    "scout": {
      "threat": ["The scout returns with tracks and droppings — {v}, no doubt. They walked the whole site.", "The scout reports fresh sign of {v}. They'd stake their pay on it."],
      "numbers": ["The scout tallied the camp: {v}, all told.", "The scout counted twice and swears it's {v}."],
      "timing": ["The scout watched a full cycle and reports the timing: {v}.", "The scout stakes out their schedule — {v}. It's been steady."]
    }
  },

  "noiseLines": [
    "...You know what I think? Dragon. Has to be. When's the last time anyone saw a dragon?...",
    "...I saw a goat that could talk once. This feels connected...",
    "...The moon's been wrong for weeks. It's the moon, mark me...",
    "...It lept at me in a dream and I woke up with a scratch. Coincidence?..."
  ],

  "methodNoiseLines": {
    "question": [
      "The source squints, then launches into a story about their prize sow that has nothing to do with anything.",
      "You ask about the rumor; they tell you at length about the price of candles."
    ],
    "bestiary": [
      "The page you flip to is blank but for a small doodle of a chicken.",
      "The entry has been scratched out so thoroughly the ink has torn through the paper.",
      "The bestiary is dog-eared here, and the passage turns out to be a recipe for fish stew."
    ],
    "weathervane": [
      "The vane spins wildly, then settles — pointing at the tavern's own chimney.",
      "The vane twitches all night and ends up stuck between directions."
    ],
    "scrying": [
      "The water clouds over and shows only a blurred fish swimming past.",
      "Your own tired face stares back at you from the dish."
    ],
    "scout": [
      "The scout came back muddy and empty-handed, then spent an hour on the pie they ate.",
      "The scout reports the place was dead quiet — and that the walk was lovely."
    ]
  },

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
