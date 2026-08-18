window.TUTORIAL = [
  {
    "id": "serve",
    "title": "Your Regulars Are Thirsty",
    "body": "<p>Your regulars have bellied up to the bar, cups empty and patience wearing thin. Tap each of the five patrons to pour them a beer.</p>",
    "hint": "Tap each of the five patrons to serve them.",
    "trigger": "serve",
    "allowed": ["serve"],
    "patrons": 5,
    "complete": (s) => s.patrons.length > 0 && s.patrons.every(p => p.served)
  },
  {
    "id": "brew",
    "title": "Running Low on Beer",
    "body": "<p>You're running low on beer — the tap is sputtering and the night is young. Brew a fresh batch to keep it flowing.</p>",
    "hint": "Press BREW · 10g to start a batch.",
    "trigger": "brew",
    "allowed": ["brew"]
  },
  {
    "id": "endday",
    "title": "Call It a Night",
    "body": "<p>The hearth is burning low and the last patrons have drifted home. End the day — the tutorial ends here, and the region is yours to manage.</p>",
    "hint": "Press END DAY to close up for the night.",
    "trigger": "endday",
    "allowed": ["endday"]
  },
  {
    "id": "newday",
    "title": "A New Day",
    "body": "<p>The sun is up and the customers are thirsty again. Serve the first one to get the day moving.</p>",
    "hint": "Tap a patron to serve them.",
    "trigger": "serve",
    "allowed": ["serve"],
    "patrons": 5
  },
  {
    "id": "goblins",
    "title": "Rumors of Goblins",
    "body": "<p>A report of goblins stirring out past the crossroads has found its way to your bar. The board has its first rumor — investigate before the militia steps in.</p>",
    "hint": "",
    "trigger": null,
    "allowed": [],
    "onEnter": (state) => {
      const r = injectRumor({
        threat: "Goblins",
        location: "forgotten cellar under the crossroads",
        numbers: "3-5",
        timing: "Night only",
        weakness: "Cold iron"
      }, { clueGap: "threat" });
      r.tutorialRumor = true;
      state.rumors.push(r);
      state.rumor = r;
    }
  },
  {
    "id": "question",
    "title": "Find Out What Else They Know",
    "body": "<p>The source knows more than they've let on. Question them about the rumor — every detail narrows the field. Though not everything they say is gospel.</p>",
    "hint": "Press Question Source to interrogate the source.",
    "trigger": "question",
    "allowed": ["question"],
    "highlight": "question",
    "onUse": (state) => {
      const r = state.rumor;
      [
        { gap: "timing", value: "Night only" },
        { gap: "numbers", value: "6-8" }
      ].forEach(({ gap, value }) => {
        const isTruth = value === r.truth[gap];
        const claim = {
          id: "c" + r.claims.length + "_" + Math.random().toString(36).slice(2, 8),
          gap: gap,
          value: value,
          keyword: value,
          text: claimText("question", gap, value, isTruth ? "truth" : "distortion"),
          source: findMethod("question").name,
          reliability: isTruth ? 0.85 : 0.5,
          acc: 0.5,
          isTruth: isTruth,
          noise: false,
          collected: false
        };
        r.claims.push(claim);
        pushScrap(claim.text, r.id, claim.keyword, claim.acc, claim.id);
      });
      state.rumor.uses.question = (state.rumor.uses.question || 0) + 2;
    }
  },
  {
    "id": "collect",
    "title": "Scraps of Word",
    "body": "<p>The source's words settle onto scraps of paper drifting near the bar. Click a scrap to add its intel to the rumor card.</p>",
    "hint": "Click a scrap to add its intel to the card.",
    "trigger": "intel",
    "allowed": [],
    "highlight": "scraps"
  },
  {
    "id": "weathervane",
    "title": "Your Weathervane Detects a Presence",
    "body": "<p>Your enchanted weathervane twitches — something unwelcome is out there. It will take the night to fix its position.</p>",
    "hint": "Press Weathervane — it will locate the presence overnight.",
    "trigger": "weathervane",
    "allowed": ["weathervane"],
    "highlight": "weathervane"
  },
  {
    "id": "lockthreat",
    "title": "The Rumors Are Sure It's Goblins",
    "body": "<p>The reports are consistent — Goblins. Lock in your suspicion on the rumor card, then consult the Bestiary to learn their weaknesses and habits.</p>",
    "hint": "On the rumor card, click 'Goblins' to commit the threat.",
    "trigger": "lock",
    "allowed": [],
    "highlight": "rumorCard",
    "highlightLock": { "gap": "threat", "value": "Goblins" },
    "complete": (s) => s.rumor && s.rumor.locks.threat === "Goblins"
  },
  {
    "id": "bestiary",
    "title": "Consult the Bestiary",
    "body": "<p>Now that you know what you're facing, open the Bestiary. It will tell you their weakness and the habits that give you an edge.</p>",
    "hint": "Press Bestiary to learn the goblins' weakness and timing.",
    "trigger": "bestiary",
    "allowed": ["bestiary"],
    "highlight": "bestiary",
    "onUse": (state) => {
      const r = state.rumor;
      ["weakness", "timing"].forEach(gap => {
        const value = r.truth[gap];
        const claim = {
          id: "c" + r.claims.length + "_" + Math.random().toString(36).slice(2, 8),
          gap: gap,
          value: value,
          keyword: value,
          text: claimText("bestiary", gap, value, "truth"),
          source: findMethod("bestiary").name,
          reliability: 0.85,
          acc: 0.7,
          isTruth: true,
          noise: false,
          collected: false
        };
        r.claims.push(claim);
        pushScrap(claim.text, r.id, claim.keyword, claim.acc, claim.id);
      });
      state.rumor.uses.bestiary = 1;
    }
  },
  {
    "id": "gossip",
    "title": "See What They Have to Say",
    "body": "<p>Before you turn in, your other patrons may have more to say about the rumor. Serve who you like — then call it a night.</p>",
    "hint": "Serve your remaining patrons for gossip — then press END DAY to turn in.",
    "trigger": "endday",
    "allowed": ["serve", "endday"],
    "highlight": ["patrons", "endday"]
  },
  {
    "id": "morning",
    "title": "The Morning After",
    "body": "<p>In the morning you check the enchanted weathervane. It's pointing toward the crossroads, a day down the road. Now that you know the location, you can send a party to scout it — or consult your scrying dish.</p>",
    "hint": "Click the weathervane scrap to add the location to the card, then lock it in.",
    "trigger": "lock",
    "allowed": [],
    "highlight": "location",
    "complete": (s) => s.rumor && s.rumor.locks.location === "forgotten cellar under the crossroads"
  },
  {
    "id": "scryscout",
    "title": "Scout or Scry",
    "body": "<p>The location is known. Send a party to scout the cellar, or consult your scrying dish — both will turn up more about what you're facing.</p>",
    "hint": "Press Send Scout to send a party ahead.",
    "trigger": "scout",
    "allowed": ["scrying", "scout"],
    "highlight": ["scrying", "scout"]
  },
  {
    "id": "scoutpick",
    "title": "Choose a Scout",
    "body": "",
    "scoutNote": "<strong>Higher level parties charge more for scouting.</strong> A low level party will get the job done — a higher level may turn up more valuable information.",
    "hint": "",
    "noModal": true,
    "trigger": "scoutDispatch",
    "allowed": [],
    "highlight": "greenhands"
  },
  {
    "id": "finish",
    "title": "Your Call to Make",
    "body": "<p>Keep serving and listening. Once you think you have enough information, make your call and post the quest. Don't leave it too long — the news will go stale in a few days.</p>",
    "hint": "",
    "trigger": null,
    "allowed": []
  }
];
