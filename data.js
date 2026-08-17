window.DATA = {
  "version": 1,

  "danger": {
    "tierDays": 7,
    "rampCap": 4,
    "maxDifficulty": 12
  },

  "gaps": ["threat", "location", "numbers", "timing", "weakness"],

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
    },
    "short": {
      "burial mound by the road's bend": "the burial mound",
      "old mill by the river": "the old mill",
      "abandoned watchtower": "the watchtower",
      "deep woods cave": "the deep cave",
      "forgotten cellar under the crossroads": "the crossroads cellar",
      "collapsed mine entrance": "the mine entrance"
    }
  },

  "numbers": {
    "list": ["3-5", "6-8", "9-12", "Swarm (15+)"],
    "mod": { "3-5": 0, "6-8": 1, "9-12": 2, "Swarm (15+)": 3 }
  },

  "timings": ["Night only", "Dusk emergence", "Every third night", "Unpredictable", "During storms"],

  "weaknesses": ["Silver", "Fire", "Cold iron", "Holy water", "Loud noise", "Herb bundle", "Daylight"],

  "parties": [
    { "id": "blades", "level": 3, "xp": 75, "cut": 0.4, "emoji": "⚔️" },
    { "id": "veterans", "level": 5, "xp": 250, "cut": 0.55, "emoji": "🛡️" },
    { "id": "greenhands", "level": 1, "xp": 0, "cut": 0.25, "emoji": "🗡️" }
  ],

  "recruitPool": [
    { "id": "redcaps", "emoji": "🔰" },
    { "id": "stonebreakers", "emoji": "⛏️" },
    { "id": "marauders", "emoji": "🪓" },
    { "id": "hillmen", "emoji": "🗿" }
  ],
  "recruitFeePerLevel": 10,
  "recruitCut": 0.3,

  "methods": [
    { "id": "question", "timeCost": 0, "resourceCost": 0, "weights": { "truth": 0.50, "distortion": 0.30, "noise": 0.20 }, "focus": ["threat", "location", "numbers", "timing"], "needsSource": true, "maxUses": 2 },
    { "id": "bestiary", "timeCost": 0, "resourceCost": 0, "weights": { "truth": 0.70, "distortion": 0.20, "noise": 0.10 }, "wrongThreatWeights": { "truth": 0.25, "distortion": 0.45, "noise": 0.30 }, "focus": ["weakness", "timing"], "gives": ["weakness", "timing"], "needsThreatLock": true, "maxUses": 1 },
    { "id": "weathervane", "timeCost": 1, "resourceCost": 0, "weights": { "truth": 0.90, "distortion": 0.07, "noise": 0.03 }, "focus": ["location"], "always": true },
    { "id": "scrying", "timeCost": 1, "resourceCost": 2, "weights": { "truth": 0.70, "distortion": 0.20, "noise": 0.10 }, "focus": ["threat", "numbers", "timing"], "needsLocationLock": true },
    { "id": "scout", "timeCost": 2, "resourceCost": 4, "weights": { "truth": 0.85, "distortion": 0.10, "noise": 0.05 }, "focus": ["threat", "numbers", "timing"], "needsLocationLock": true }
  ],

  "methodUpgrades": {
    "bestiary": [
      { "cost": 50, "truth": 0.05 },
      { "cost": 100, "truth": 0.05 },
      { "cost": 200, "truth": 0.05 }
    ],
    "weathervane": [
      { "cost": 50, "truth": 0.05 },
      { "cost": 100, "truth": 0.03 },
      { "cost": 200, "truth": 0.01 }
    ],
    "scrying": [
      { "cost": 50, "resourceCost": 1 },
      { "cost": 100, "targetUnlocked": 0.6 },
      { "cost": 200, "truth": 0.08 }
    ],
    "scout": [
      { "cost": 50, "targetUnlocked": 0.6 },
      { "cost": 100, "truth": 0.05 },
      { "cost": 200, "truth": 0.03 }
    ]
  },

  "gossip": {
    "weights": { "truth": 0.35, "distortion": 0.35, "noise": 0.30 },
    "focus": ["threat", "location", "numbers", "timing", "weakness"]
  },

  "economy": {
    "rumorWindow": 6,
    "confidenceThreshold": 0.6,
    "gossipRumorChance": 0.10,
    "gossipRumorChanceEmpty": 0.20,
    "startingGold": 15,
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
    "perfect": { "tone": "good", "goldBase": 40, "goldPerDiff": 2, "trust": 15 },
    "casualty": { "tone": "muted", "goldBase": 25, "goldPerDiff": 1, "trust": -5 },
    "partial": { "tone": "muted", "goldBase": 20, "goldPerDiff": 1, "trust": 0 },
    "angry": { "tone": "bad", "goldBase": 5, "goldPerDiff": 1, "trust": -12 },
    "misfire": { "tone": "bad", "goldBase": 0, "goldPerDiff": 0, "trust": -10 },
    "wipe": { "tone": "bad", "goldBase": 0, "goldPerDiff": 0, "trust": -25 }
  },

  "recovery": {
    "casualty": [1, 2],
    "partial": [2, 3],
    "angry": [5, 8]
  }
};
