const DATA = window.DATA;
const DIALOG = window.DIALOG;
const { uid, plural, byId, placePhrase, reliabilityByValue } = window.UTIL;

const THREATS = DATA.threats.list;
const LOCATIONS = DATA.locations.list;
const NUMBERS = DATA.numbers.list;
const TIMINGS = DATA.timings;
const WEAKNESSES = DATA.weaknesses;
const THREATS_BY_TIER = DATA.threats.byTier;
const THREAT_TIER = DATA.threats.tier;
const THREAT_DIFF = DATA.threats.difficulty;
const NUMBERS_MOD = DATA.numbers.mod;
const DANGER_TIER_DAYS = DATA.danger.tierDays;
const RAMP_CAP = DATA.danger.rampCap;
const MAX_DIFFICULTY = DATA.danger.maxDifficulty;
const DANGER_NAMES = DIALOG.dangerNames;
const LOCATION_TRAVEL = DATA.locations.travel;
const SOURCES = DIALOG.sources;
const CLAIM_TEMPLATES = DIALOG.claimTemplates;
const METHOD_CLAIM_TEMPLATES = DIALOG.methodClaimTemplates;
const METHOD_NOISE_LINES = DIALOG.methodNoiseLines;
const NOISE_LINES = DIALOG.noiseLines;
const GAPS = DATA.gaps;
const BARS = { threat: THREATS, location: LOCATIONS, numbers: NUMBERS, timing: TIMINGS, weakness: WEAKNESSES };

let PARTIES = DATA.parties.map(p => ({ ...p, ...DIALOG.parties[p.id] }));
const DEFAULT_ROSTER = PARTIES.map(p => ({ ...p }));
const RECRUIT_POOL = DATA.recruitPool.map(p => ({ ...p, ...DIALOG.recruitPool[p.id] }));
const RECRUIT_FEE_PER_LEVEL = DATA.recruitFeePerLevel;
const RECRUIT_CUT = DATA.recruitCut;

const METHODS = DATA.methods.map(m => ({ ...m, ...DIALOG.methods[m.id], weights: { ...m.weights } }));
const BASE_METHODS = METHODS.map(m => ({
  id: m.id,
  maxUses: m.maxUses,
  timeCost: m.timeCost,
  resourceCost: m.resourceCost,
  targetUnlocked: m.targetUnlocked,
  weights: { ...m.weights }
}));
const METHOD_UPGRADES = Object.fromEntries(Object.keys(DATA.methodUpgrades).map(mid => [
  mid,
  DATA.methodUpgrades[mid].map((up, i) => ({ ...up, label: DIALOG.methodUpgrades[mid][i] }))
]));
const GOSSIP = { ...DATA.gossip, name: DIALOG.gossipName };
const GOSSIP_LINES = DIALOG.gossipLines;
const LOCATION_SHORT = DATA.locations.short;
const MAX_GOSSIP_SCRAPS = 5;
const SCRAP_FADE_MS = 300;
const ZIP_MS = 280;
const findMethod = byId(() => METHODS);
const findParty = byId(() => PARTIES);

const RUMOR_WINDOW = DATA.economy.rumorWindow;
const CONFIDENCE_THRESHOLD = DATA.economy.confidenceThreshold;
const GOSSIP_RUMOR_CHANCE = DATA.economy.gossipRumorChance;
const GOSSIP_RUMOR_CHANCE_EMPTY = DATA.economy.gossipRumorChanceEmpty;
const STARTING_GOLD = DATA.economy.startingGold;
const STARTING_DRINKS = DATA.economy.startingDrinks;
const DRINK_BATCH = DATA.economy.drinkBatch;
const BREW_COST = DATA.economy.brewCost;

const LEVEL_XP_BASE = DATA.xp.levelBase;
const MAX_LEVEL = DATA.xp.maxLevel;
const XP_PER_DIFF = DATA.xp.perDiff;
const WEAKNESS_XP = DATA.xp.weakness;
const TIMING_XP = DATA.xp.timing;
const UNDERDOG_XP = DATA.xp.underdog;
const SCOUT_XP = DATA.xp.scout;

const GOSSIP_SOURCES = DIALOG.gossipSources;

const state = {
  day: 1,
  resources: 3,
  drinks: STARTING_DRINKS,
  rumors: [],
  rumor: null,
  party: null,
  pendingOps: [],
  activeQuests: [],
  pendingResults: [],
  pendingScout: false,
  patrons: [],
  pendingModals: [],
  recovering: [],
  pendingRecruit: null,
  pendingDispatch: null,
  methodUpgrades: {},
  scraps: [],
  tutorial: null,
  gamePhase: "investigating"
};

const $ = (id) => document.getElementById(id);

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

function dangerTier(day) {
  return Math.max(0, Math.floor((day - 1) / DANGER_TIER_DAYS));
}

function threatPoolFor(day) {
  const tier = dangerTier(day);
  const pool = [];
  THREATS_BY_TIER.forEach((list, i) => { if (i <= tier) pool.push(...list); });
  return pool;
}

function rampFor(threat, day) {
  const tt = THREAT_TIER[threat] || 0;
  if (tt === 0) return 0;
  return Math.min(RAMP_CAP, Math.max(0, Math.floor((dangerTier(day) - tt) / 2)));
}

function rumorDifficulty(threat, numbers, day) {
  const base = THREAT_DIFF[threat] + NUMBERS_MOD[numbers];
  return Math.min(base + rampFor(threat, day), MAX_DIFFICULTY);
}

function dangerName(day) {
  const tier = dangerTier(day);
  return DANGER_NAMES[Math.min(tier, DANGER_NAMES.length - 1)];
}

function pluralizeThreat(name) {
  const i = name.indexOf("(");
  if (i === -1) return name.endsWith("s") ? name : name + "s";
  const base = name.slice(0, i).trim();
  const paren = name.slice(i - 1);
  return (base.endsWith("s") ? base : base + "s") + paren;
}

function newPatrons() {
  const count = 2 + Math.floor(Math.random() * 4);
  return Array.from({ length: count }, (_, i) => ({ id: i, served: false, gossiped: false }));
}

function generateRumor(createdDay, excludeLocations, source) {
  const truth = {
    threat: pick(threatPoolFor(createdDay)),
    location: pick(LOCATIONS),
    numbers: pick(NUMBERS),
    timing: pick(TIMINGS),
    weakness: pick(WEAKNESSES)
  };
  while (excludeLocations.includes(truth.location)) {
    truth.location = pick(LOCATIONS);
  }
  return buildRumor(truth, createdDay, source);
}

function injectRumor(truthFields, opts) {
  const truth = {
    threat: pick(threatPoolFor(state.day)),
    location: pick(LOCATIONS),
    numbers: pick(NUMBERS),
    timing: pick(TIMINGS),
    weakness: pick(WEAKNESSES),
    ...truthFields
  };
  return buildRumor(truth, (opts && opts.createdDay) || state.day, opts && opts.source, opts && opts.clueGap);
}

function buildRumor(truth, createdDay, source, clueGap) {
  const src = source || pick(SOURCES);
  const gap = clueGap || (Math.random() < 0.5 ? "threat" : "location");
  const title = gap === "threat"
    ? truth.threat + " Stir in the Region"
    : "Trouble at the " + truth.location;
  const initialClaim = {
    id: "init_" + Math.random().toString(36).slice(2, 8),
    gap: gap,
    value: truth[gap],
    text: "The initial report pins it down: " + truth[gap],
    source: "Initial report",
    reliability: 1,
    acc: 1,
    isTruth: true,
    noise: false,
    collected: true
  };
  return {
    id: uid("r"),
    title: title,
    source: src,
    narrative: src.intro,
    truth: truth,
    gaps: GAPS,
    claims: [initialClaim],
    locks: {},
    uses: {},
    posted: false,
    createdDay: createdDay,
    expiryDay: createdDay + RUMOR_WINDOW,
    hasSource: true
  };
}

function pickDistortion(gap, rumor) {
  const pool = BARS[gap];
  let v = pick(pool);
  while (v === rumor.truth[gap]) { v = pick(pool); }
  return v;
}

function claimText(methodId, gap, value, kind) {
  if (kind === "noise") {
    const pool = (METHOD_NOISE_LINES[methodId] && METHOD_NOISE_LINES[methodId].length) ? METHOD_NOISE_LINES[methodId] : NOISE_LINES;
    return pick(pool);
  }
  const pool = (METHOD_CLAIM_TEMPLATES[methodId] && METHOD_CLAIM_TEMPLATES[methodId][gap]) || CLAIM_TEMPLATES[gap];
  return pick(pool).replace("{v}", value);
}

function gossipText(gap, value, kind) {
  if (kind === "noise") return pick(NOISE_LINES);
  const intel = gap === "location" ? (LOCATION_SHORT[value] || value) : value;
  return pick(GOSSIP_LINES).replace(/<intel>/g, intel);
}

function rollMethod(method, weights) {
  const w = weights || method.weights;
  const total = w.truth + w.distortion + w.noise;
  let r = Math.random() * total;
  if (r < w.truth) return "truth";
  r -= w.truth;
  if (r < w.distortion) return "distortion";
  return "noise";
}

function pickTargetGap(method, rumor) {
  rumor = rumor || state.rumor;
  let pool = method.focus;
  if (method.targetUnlocked && Math.random() < method.targetUnlocked) {
    const unlocked = method.focus.filter(g => !rumor.locks[g]);
    if (unlocked.length > 0) pool = unlocked;
  }
  const collected = rumor.claims.filter(c => c.collected).map(c => c.gap);
  const counts = {};
  pool.forEach(g => { counts[g] = collected.filter(c => c === g).length; });
  const minCount = Math.min(...pool.map(g => counts[g]));
  const candidates = pool.filter(g => counts[g] === minCount);
  return pick(candidates);
}

function generateClaim(method, rumor, gapOverride, weights) {
  rumor = rumor || state.rumor;
  const gap = gapOverride || pickTargetGap(method, rumor);
  const kind = rollMethod(method, weights);
  let value;
  if (kind === "truth") {
    value = rumor.truth[gap];
  } else {
    value = pickDistortion(gap, rumor);
  }
  const kw = kind === "noise"
    ? null
    : (method.id === "gossip" && gap === "location" ? (LOCATION_SHORT[value] || value) : value);
  const claim = {
    id: "c" + rumor.claims.length + "_" + Math.random().toString(36).slice(2, 8),
    gap: gap,
    value: value,
    keyword: kw,
    text: method.id === "gossip" ? gossipText(gap, value, kind) : claimText(method.id, gap, value, kind),
    source: method.name,
    reliability: kind === "truth" ? 0.85 : kind === "distortion" ? 0.5 : 0.15,
    acc: method.weights.truth,
    isTruth: kind === "truth",
    noise: kind === "noise",
    collected: false
  };
  rumor.claims.push(claim);
  pushScrap(claim.text, rumor.id, claim.keyword, claim.acc, claim.id);
  return claim;
}

function useInvestigation(methodId) {
  if (state.gamePhase !== "investigating") return;
  const method = findMethod(methodId);
  if (state.tutorial && !tutorialAllowed(method.id)) return;
  if (!isMethodAvailable(method)) return;

  if (method.id === "scout") {
    advanceTutorial("scout");
    openScoutPartySelection();
    return;
  }

  state.resources -= method.resourceCost;

  if (method.timeCost > 0) {
    state.pendingOps.push({
      id: uid("op"),
      methodId: method.id,
      rumorId: state.rumor.id,
      arrivesDay: state.day + method.timeCost,
      dispatchedDay: state.day,
      cost: method.resourceCost
    });
    log("You set up the " + method.name + ". Results in " + method.timeCost + " " + plural(method.timeCost, "day") + ".");
    renderAll();
    advanceTutorial(method.id);
    return;
  }

  const step = currentTutorialStep();
  const usingOnUse = state.tutorial && step && step.onUse;
  if (usingOnUse) {
    step.onUse(state);
  } else if (method.gives) {
    const wrongThreat = method.id === "bestiary" && !!state.rumor.locks.threat && state.rumor.locks.threat !== state.rumor.truth.threat;
    if (wrongThreat) {
      log("You flip to the " + state.rumor.locks.threat + " entry and pore over it — the notes are thin and half of it reads like guesswork.");
    }
    const w = wrongThreat && method.wrongThreatWeights ? method.wrongThreatWeights : null;
    method.gives.forEach(g => generateClaim(method, state.rumor, g, w));
  } else {
    generateClaim(method);
  }

  if (!usingOnUse) {
    state.rumor.uses[method.id] = (state.rumor.uses[method.id] || 0) + 1;
    if (method.id === "question" && state.rumor.uses[method.id] >= 2) {
      log(state.rumor.source.name.split(" ")[0] + " rubs his temples. 'That's all I remember, innkeep. My head's spinning.'");
    }
  }

  checkExpiry();
  showNextQueuedModal();
  renderAll();
  advanceTutorial(method.id);
}

function endDay() {
  if (state.gamePhase !== "investigating") return;
  if (state.tutorial && !tutorialAllowed("endday")) return;
  fadeScraps(() => true, true);
  state.day += 1;
  checkExpiry();
  state.pendingOps = state.pendingOps.filter(keepLiveOp);
  const nothingFound = resolvePendingOps();
  state.rumors.forEach(r => {
    if (state.day - r.createdDay >= 2 && r.hasSource) {
      r.hasSource = false;
      log(r.source.name.split(" ")[0] + " finishes their drink and limps out, muttering. You can't question them anymore.");
    }
  });
  state.patrons = newPatrons();
  const results = resolveQuests();
  state.pendingResults = state.pendingResults.concat(results);
  resolveRecovery();
  rollRecruit();
  if (state.pendingResults.length > 0) {
    showNextResult();
  } else {
    if (nothingFound.length > 0) {
      const body = nothingFound.map(n => {
        const place = n.rumor.locks.location;
        return n.method.id === "scrying"
          ? "You peer into the dish, expecting the " + place + "... but the water stays murky. Whatever's out there, it isn't there."
          : "The scout returns hours later, shrugging. 'Nothing at " + place + ". Clean as a whistle. We must have the wrong place.'";
      }).join("</p><p>");
      queueModal(`
        <h2>Nothing Found</h2>
        <p>${body}</p>
        <div class="modalBtns"><button class="primary" data-act="dismiss">Damn.</button></div>
      `);
    }
    showNextQueuedModal();
  }
  renderAll();
  advanceTutorial("endday");
}

function showNextResult() {
  const item = state.pendingResults.shift();
  if (!item) return;
  state.gamePhase = "results";
  const { rumor, party, res, text } = item;
  const numbersMeta = {
    exact: { label: "correct", cls: "correct" },
    over: { label: "over (safe)", cls: "correct" },
    under: { label: "low", cls: "wrong" },
    unknown: { label: "unknown", cls: "info" }
  }[res.numbersStatus] || { label: "unknown", cls: "info" };
  const lines = rumor.gaps.map(g => {
    if (g === "numbers") {
      return `<div class="resultLine ${numbersMeta.cls}"><span>${gLabel(g)}</span><span class="tag">${numbersMeta.label}</span></div>`;
    }
    const correct = res.checks[g];
    return `<div class="resultLine ${correct ? "correct" : "wrong"}"><span>${gLabel(g)}</span><span class="tag">${correct ? "correct" : "wrong"}</span></div>`;
  }).join("");
  const bonusLines = [];
  if (res.checks.weakness) bonusLines.push('<div class="resultLine correct"><span>Weakness read</span><span class="tag">correct (+1)</span></div>');
  if (res.checks.timing) bonusLines.push('<div class="resultLine correct"><span>Ambush timing</span><span class="tag">correct (+1)</span></div>');
  if (text.exactBonus) bonusLines.push('<div class="resultLine correct"><span>Exact count</span><span class="tag">+' + (DATA.exactNumbers ? DATA.exactNumbers.gold : 5) + 'g</span></div>');
  const consLine = res.tier === "wipe"
    ? '<div class="resultLine wrong"><span>☠️ The party is lost</span><span class="tag">removed from roster</span></div>'
    : (res.recover ? `<div class="resultLine info"><span>❤️‍🩹 Recovery</span><span class="tag">${res.recover.days} days — ready Day ${res.recover.readyDay}</span></div>` : "");
  openModal(`
    <h2 class="${text.tone}">${text.title}</h2>
    <p>${text.body}</p>
    <div class="resultLine"><span>Party</span><span class="tag">${party.name} (Lv ${party.level})</span></div>
    ${lines}
    ${bonusLines.join("")}
    ${consLine}
    <div class="resultLine"><span>Difficulty</span><span class="tag">${res.difficulty}</span></div>
    <div class="resultLine"><span>Reward</span><span class="tag">+${text.gold} gold</span></div>
    <div class="resultLine"><span>Experience</span><span class="tag">+${res.xp} XP</span></div>
    ${res.leveled && res.leveled.leveled ? `<div class="resultLine correct"><span>⚔️ ${party.name} leveled up!</span><span class="tag">Lv ${res.leveled.to}</span></div>` : ""}
    <div class="modalBtns">
      <button class="primary" data-act="continue">Continue</button>
    </div>
  `);
}

function resolvePendingOps() {
  const due = state.pendingOps.filter(op => op.arrivesDay <= state.day);
  if (due.length === 0) return [];
  state.pendingOps = state.pendingOps.filter(op => !due.includes(op));
  const nothingFound = [];
  due.forEach(op => {
    if (op.methodId === "brew") {
      state.drinks += DRINK_BATCH;
      log("The mash has finished — a fresh batch of " + DRINK_BATCH + " 🍺 is in the cellar.");
      return;
    }
    const rumor = state.rumors.find(r => r.id === op.rumorId);
    if (!rumor || rumor.posted) return;
    const method = findMethod(op.methodId);
    if ((method.id === "scrying" || method.id === "scout") &&
        rumor.locks.location && rumor.locks.location !== rumor.truth.location) {
      nothingFound.push({ method, rumor });
      return;
    }
    const w = state.tutorial ? { truth: 1, distortion: 0, noise: 0 } : null;
    generateClaim(method, rumor, null, w);
    if (method.id === "scout") {
      const party = findParty(op.partyId);
      if (party) {
        const leveled = grantXp(party, SCOUT_XP);
        log("The scout returns from " + placePhrase(rumor.locks.location, "the area") + " with word. " + party.name + " gained " + SCOUT_XP + " XP.");
        if (leveled.leveled) toast("⚔️ " + party.name + " reached Lv " + leveled.to + "!");
      } else {
        log("The scout returns from " + placePhrase(rumor.locks.location, "the area") + " with word.");
      }
    }
  });
  return nothingFound;
}

function isMethodAvailable(method) {
  if (!state.rumor || state.rumor.posted) return false;
  if (method.needsSource && !state.rumor.hasSource) return false;
  if (method.maxUses && (state.rumor.uses[method.id] || 0) >= method.maxUses) return false;
  if (method.needsLocation) {
    const hasLocation = state.rumor.claims.some(c => c.collected && c.gap === "location");
    if (!hasLocation) return false;
  }
  if (method.needsLocationLock && !state.rumor.locks.location) return false;
  if (method.needsThreatLock && !state.rumor.locks.threat) return false;
  if (method.timeCost > 0 && method.id !== "scout" && state.pendingOps.some(op => op.methodId === method.id)) return false;
  if (method.id === "scout") {
    if (state.resources < scoutCostFor(state.rumor)) return false;
    if (!PARTIES.some(p => !partyAway(p.id))) return false;
  } else if (state.resources < method.resourceCost) {
    return false;
  }
  return true;
}

function canCancelOp(op) {
  if (state.gamePhase !== "investigating") return false;
  if (op.arrivesDay <= state.day) return false;
  if (op.methodId === "scrying" || op.methodId === "weathervane") return true;
  if (op.methodId === "scout") return state.day === op.dispatchedDay;
  return false;
}

function cancelOp(opId) {
  const op = state.pendingOps.find(o => o.id === opId);
  if (!op || !canCancelOp(op)) return;
  state.pendingOps = state.pendingOps.filter(o => o.id !== opId);
  const name = (findMethod(op.methodId) || { name: "investigation" }).name;
  if (op.cost > 0) {
    state.resources += op.cost;
    log("You called off the " + name + ". " + op.cost + "g refunded.");
  } else {
    log("You called off the " + name + ".");
  }
  renderAll();
}

function gapSummary(gap, rumor) {
  const claims = rumor.claims.filter(c => c.gap === gap && c.collected && !c.noise);
  if (claims.length === 0) {
    const hasNoise = rumor.claims.some(c => c.gap === gap && c.collected && c.noise);
    return { label: hasNoise ? "~" : "???", state: hasNoise ? "noisy" : "unknown", best: null, claims: [], distinct: [], locked: null };
  }
  const byValue = {};
  claims.forEach(c => {
    (byValue[c.value] = byValue[c.value] || []).push(c);
  });
  const entries = Object.entries(byValue).sort((a, b) => sumRel(b[1]) - sumRel(a[1]));
  const best = entries[0];
  const others = entries.slice(1);
  const bestCount = best[1].length;
  const locked = rumor.locks[gap] || null;
  let label, st;
  if (locked !== null) {
    label = locked + " (chosen)";
    st = "locked";
  } else if (others.length > 0) {
    label = "DISPUTED (" + best[0] + "? " + others[0][0] + "?)";
    st = "disputed";
  } else if (bestCount >= 3) {
    label = best[0] + " ✓";
    st = "agree";
  } else if (bestCount >= 2) {
    label = best[0] + " (Likely)";
    st = "agree";
  } else {
    label = best[0] + "?";
    st = "agree";
  }
  return { label, state: st, best: best[0], claims, distinct: entries.map(e => e[0]), locked };
}

function lockGap(rumor, gap, value) {
  if (state.gamePhase !== "investigating") return;
  if (state.rumor !== rumor && state.rumors.includes(rumor)) {
    state.rumor = rumor;
  }
  if (rumor.locks[gap] === value) {
    delete rumor.locks[gap];
  } else {
    rumor.locks[gap] = value;
  }
  renderAll();
  advanceTutorial("lock");
}

function sumRel(list) { return list.reduce((s, c) => s + c.reliability, 0); }

function accClass(acc) {
  if (acc >= 0.8) return "good";
  if (acc >= 0.4) return "warn";
  return "bad";
}

function calculateConfidence() {
  const gaps = state.rumor.gaps;
  let total = 0;
  gaps.forEach(g => {
    if (state.rumor.locks[g]) { total += 1; return; }
    const byValue = reliabilityByValue(g, state.rumor);
    const vals = Object.values(byValue);
    if (vals.length === 0) { total += 0; return; }
    const best = Math.max(...vals);
    const all = vals.reduce((a, b) => a + b, 0);
    total += best / all;
  });
  return total / gaps.length;
}

function answerFor(gap, rumor) {
  rumor = rumor || state.rumor;
  if (rumor.locks[gap]) return rumor.locks[gap];
  const entries = Object.entries(reliabilityByValue(gap, rumor));
  if (entries.length === 0) return null;
  entries.sort((a, b) => b[1] - a[1]);
  return entries[0][0];
}

function expectedDifficulty() {
  const threat = state.rumor.locks.threat || answerFor("threat");
  const numbers = state.rumor.locks.numbers || answerFor("numbers");
  if (!threat) return { known: false };
  if (!numbers) {
    const min = rumorDifficulty(threat, "3-5", state.day);
    const max = rumorDifficulty(threat, "Swarm (15+)", state.day);
    return { known: true, min, max, threat, numbers: null };
  }
  return { known: true, exact: rumorDifficulty(threat, numbers, state.day), threat, numbers };
}

function diffWord(n) {
  if (n <= 2) return "Easy";
  if (n <= 4) return "Rough";
  if (n <= 6) return "Terrifying";
  if (n <= 8) return "Nightmarish";
  return "Cataclysmic";
}

function partyFit(party, diff) {
  if (!diff.known) return null;
  const { exact, min, max } = diff;
  const enough = exact !== undefined ? party.level >= exact : party.level >= max;
  if (enough) return { text: "Likely enough", cls: "good" };
  const risky = exact !== undefined ? party.level === exact - 1 : party.level >= min;
  if (risky) return { text: "Risky", cls: "warn" };
  return { text: "Underleveled", cls: "bad" };
}

function riskFor(party, diff) {
  if (!diff.known) return null;
  const D = diff.exact !== undefined ? diff.exact : diff.max;
  if (D !== undefined && party.level <= D - 4) return { text: "☠️ Suicide", cls: "suicide" };
  return partyFit(party, diff);
}

function bestAvailableParty() {
  let best = null;
  PARTIES.forEach(p => {
    if (partyAway(p.id)) return;
    if (!best || p.level > best.level) best = p;
  });
  return best;
}

function bestPartyIsSuicide() {
  const diff = expectedDifficulty();
  if (!diff.known) return false;
  const best = bestAvailableParty();
  if (!best) return false;
  const r = riskFor(best, diff);
  return !!r && r.cls === "suicide";
}

function xpThreshold(level) {
  return LEVEL_XP_BASE * level * (level - 1) / 2;
}

function levelForXp(xp) {
  let lv = 1;
  while (lv < MAX_LEVEL && xp >= xpThreshold(lv + 1)) lv++;
  return lv;
}

function xpProgress(party) {
  const cur = xpThreshold(party.level);
  const next = xpThreshold(party.level + 1);
  return { current: party.xp - cur, needed: next - cur };
}

function xpLabel(party) {
  if (party.level >= MAX_LEVEL) return "Lv " + party.level + " · MAX";
  const { current, needed } = xpProgress(party);
  return "Lv " + party.level + " · " + current + "/" + needed + " XP";
}

function grantXp(party, amount) {
  party.xp += amount;
  const to = levelForXp(party.xp);
  const from = party.level;
  party.level = to;
  return to > from ? { leveled: true, from, to } : { leveled: false };
}

function numbersStatus(guess, truth) {
  if (!guess || !truth) return "unknown";
  const g = NUMBERS_MOD[guess];
  const t = NUMBERS_MOD[truth];
  if (g === undefined || t === undefined) return "unknown";
  return g > t ? "over" : g < t ? "under" : "exact";
}

function resolveQuest(party, rumor) {
  rumor = rumor || state.rumor;
  const truth = rumor.truth;
  const checks = {};
  const numSt = numbersStatus(answerFor("numbers", rumor), truth.numbers);
  rumor.gaps.forEach(g => {
    if (g === "numbers") {
      checks.numbers = numSt === "exact" || numSt === "over";
    } else {
      checks[g] = answerFor(g, rumor) === truth[g];
    }
  });
  const difficulty = rumorDifficulty(truth.threat, truth.numbers, state.day);
  const levelGap = party.level - difficulty;
  let eff = levelGap;
  if (checks.weakness) eff += 1;
  if (checks.timing) eff += 1;

  let tier;
  if (!checks.location) {
    tier = "misfire";
  } else {
    const allRight = checks.threat && checks.location && checks.numbers && checks.timing && checks.weakness;
    const allCore = checks.threat && checks.location;
    if (allRight) {
      tier = eff >= 0 ? "perfect" : eff === -1 ? "casualty" : "wipe";
    } else if (allCore) {
      tier = eff >= 0 ? "partial" : "wipe";
    } else if (!checks.threat) {
      tier = eff >= 0 ? "angry" : "wipe";
    }
  }

  let xp = difficulty * XP_PER_DIFF;
  if (checks.weakness) xp += WEAKNESS_XP;
  if (checks.timing) xp += TIMING_XP;
  if (levelGap < 0) xp += -levelGap * UNDERDOG_XP;
  if (tier === "partial") xp = Math.round(xp * 0.6);
  else if (tier === "angry") xp = Math.round(xp * 0.4);
  else if (tier === "misfire" || tier === "wipe") xp = 0;

  return {
    tier, checks, difficulty, levelGap, xp, party, rumor,
    numbersStatus: numSt,
    numbersExact: numSt === "exact",
    numbersUnder: numSt === "under"
  };
}

function interp(tpl, ctx) {
  return tpl.replace(/\{(\w+)\}/g, (_, k) => (k in ctx ? ctx[k] : "{" + k + "}"));
}

function outcomeText(res) {
  const p = res.party;
  const rumor = res.rumor;
  const truth = rumor.truth;
  const rec = { ...DATA.rewards[res.tier], ...DIALOG.rewards[res.tier] };
  const ctx = {
    party: p.name,
    threat: truth.threat,
    threatUpper: truth.threat.toUpperCase(),
    threatLower: truth.threat.toLowerCase(),
    threatPlural: pluralizeThreat(truth.threat),
    threatPluralLower: pluralizeThreat(truth.threat).toLowerCase(),
    location: truth.location,
    numbers: truth.numbers,
    weakness: truth.weakness,
    weaknessLower: truth.weakness.toLowerCase()
  };
  if (res.tier === "partial") {
    const guess = answerFor("numbers", rumor);
    ctx.numbersGuess = guess ? guess : "nothing reliable";
    const leadTpl = res.numbersUnder
      ? rec.numbersUnder
      : (!res.checks.timing ? rec.timingWrong : rec.weaknessWrong);
    ctx.lead = interp(leadTpl, ctx);
    ctx.weaknessFrag = res.checks.weakness ? interp(rec.weaknessFrag, ctx) : "";
    ctx.timingFrag = res.checks.timing ? interp(rec.timingFrag, ctx) : "";
  } else if (res.tier === "angry") {
    const expected = answerFor("threat", rumor);
    ctx.expectedThreat = expected || "that mess";
    ctx.expectedThreatUpper = ctx.expectedThreat.toUpperCase();
    ctx.expectedThreatLower = ctx.expectedThreat.toLowerCase();
    ctx.brought = pick(rec.brought).toLowerCase();
    ctx.preparedLine = rec.preparedLine;
  } else if (res.tier === "misfire") {
    const loc = answerFor("location", rumor);
    ctx.locationGuess = placePhrase(loc, "the spot you marked");
  }
  const exactBonus = res.tier === "perfect" && res.numbersExact ? DATA.exactNumbers : null;
  return {
    title: rec.title,
    body: interp(rec.body, ctx),
    tone: rec.tone,
    gold: rec.goldBase + rec.goldPerDiff * res.difficulty + (exactBonus ? exactBonus.gold : 0),
    trust: rec.trust + (exactBonus ? exactBonus.trust : 0),
    exactBonus: !!exactBonus
  };
}

function postQuest(fromWarning) {
  if (!state.rumor || state.rumor.posted) return;
  const confidence = calculateConfidence();
  if (!fromWarning && confidence < CONFIDENCE_THRESHOLD) {
    openModal(`
      <h2>Shaky Intel</h2>
      <p>Your evidence is thin. The party may walk in unprepared.</p>
      <p class="muted">Confidence: ${Math.round(confidence * 100)}%</p>
      <div class="modalBtns">
        <button data-act="keepInvestigating">Keep Investigating</button>
        <button class="primary" data-act="postAnyway">Post Anyway</button>
      </div>
    `);
    return;
  }
  openPartySelection();
  advanceTutorial("post");
}

function openPartySelection() {
  const diff = expectedDifficulty();
  const diffLine = diff.known
    ? (diff.numbers
      ? `<div class="diffLine"><span>Expected Difficulty</span><span class="diffVal">${diffWord(diff.exact)}</span></div><div class="diffDetail">${diff.threat}, ${diff.numbers}</div>`
      : `<div class="diffLine"><span>Expected Difficulty</span><span class="diffVal">${diffWord(diff.max)}</span></div><div class="diffDetail">${diff.threat}, numbers unclear (worst case)</div>`)
    : `<div class="diffLine"><span>Expected Difficulty</span><span class="diffVal unknown">Unknown</span></div><div class="diffDetail">Too little intel on the threat to judge.</div>`;
  const travel = travelTimeFor(state.rumor);
  const travelLine = `<div class="diffDetail">Travel: ${travel} ${plural(travel, "day")} to ${placePhrase(answerFor("location", state.rumor), "the spot you marked")}</div>`;
  openModal(`
    <h2>Choose Your Party</h2>
    <p class="muted">Which adventurers will you send into the dark?</p>
    ${diffLine}
    ${travelLine}
    ${recruitModalHtml()}
    ${PARTIES.map(p => {
      const fit = riskFor(p, diff);
      return partyRowHtml(p, fit ? `<span class="partyFit ${fit.cls}">${fit.text}</span>` : "", { attr: `data-party="${p.id}"` });
    }).join("")}
    ${bestPartyIsSuicide() ? `<p class="suicideBanner">☠️ Even with perfect intel, every party you can send ends in a wipe. You could let the militia handle this instead.</p>` : ""}
    <div class="modalBtns">
      <button data-act="dismiss">Back</button>
    </div>
  `);
}

function openAbandonConfirm() {
  if (!state.rumor || state.rumor.posted) return;
  const ops = state.pendingOps.filter(op => op.rumorId === state.rumor.id);
  const opNote = ops.length > 0
    ? `<p class="muted">${ops.map(o => {
        const m = findMethod(o.methodId);
        return m ? m.name : "investigation";
      }).join(", ")} is still in progress for this rumor — it will be lost.</p>`
    : "";
  openModal(`
    <h2>Abandon This Rumor</h2>
    <p>Pass <b>${state.rumor.title}</b> to the militia? Intel you've already paid for is spent, and you'll earn no reward — but no party risks the field.</p>
    ${opNote}
    <div class="modalBtns">
      <button data-act="keepInvestigating">Keep Working</button>
      <button class="primary" data-act="abandon">Let the Militia Handle It</button>
    </div>
  `);
}

function abandonRumor() {
  if (!state.rumor || state.rumor.posted || state.gamePhase !== "investigating") return;
  const rumor = state.rumor;
  state.pendingOps = state.pendingOps.filter(op => op.rumorId !== rumor.id);
  state.rumors = state.rumors.filter(r => r !== rumor);
  state.rumor = pickActiveRumor();
  expireRumor([rumor]);
  showNextQueuedModal();
  renderAll();
}

function partyRowHtml(p, rightHtml, opts) {
  const away = partyAway(p.id);
  const cls = (away && !(opts && opts.noDisable) ? " disabled" : "") + ((opts && opts.highlight) ? " tutHighlight" : "");
  const attrs = (opts && opts.attr) || "";
  const right = away
    ? `<span class="partyFit away">${awayLabel(away)}</span>`
    : rightHtml;
  return `
  <div class="partyOption${cls}" ${attrs}>
    <div>
      <div class="partyName">${p.emoji} ${p.name}</div>
      <div class="partyMeta">${p.flavor}</div>
    </div>
    <div class="partyRight">
      <div class="partyLevel">${xpLabel(p)}</div>
      ${right}
    </div>
  </div>`;
}

function recruitModalHtml() {
  if (!state.pendingRecruit) return "";
  const pr = state.pendingRecruit;
  const canPay = state.resources >= pr.recruitFee;
  return `
    <div class="partyOption recruitOption" data-recruit="${pr.id}" title="${canPay ? "Pay " + pr.recruitFee + "g to hire them" : "Not enough gold to hire them"}">
      <div>
        <div class="partyName">${pr.emoji} ${pr.name}</div>
        <div class="partyMeta">${pr.flavor}</div>
      </div>
      <div class="partyRight">
        <div class="partyLevel">Lv ${pr.level}</div>
        <span class="partyFit ${canPay ? "good" : "bad"}">Recruit — ${pr.recruitFee}g</span>
      </div>
    </div>
    <div class="partyOption declineOption" data-decline="${pr.id}">
      <span class="muted">Send ${pr.name} away</span>
    </div>`;
}

function openRoster() {
  const partyLines = PARTIES.map(p => partyRowHtml(p, '<span class="partyFit good">Ready</span>', { noDisable: true })).join("");
  const recruitSection = state.pendingRecruit
    ? recruitModalHtml()
    : (PARTIES.length < 3
      ? '<p class="muted">Your roster has room. Adventurers drift through looking for work — check back after a day or two.</p>'
      : "");
  openModal(`
    <h2>Party Roster</h2>
    ${partyLines || '<p class="muted">No parties in your roster.</p>'}
    ${recruitSection ? `<div class="cardSection">RECRUITMENT</div>${recruitSection}` : ""}
    <div class="modalBtns">
      <button data-act="dismiss">Close</button>
    </div>
  `);
}

function methodOwned(methodId) {
  return state.methodUpgrades[methodId] || 0;
}

function nextUpgrade(methodId) {
  const list = METHOD_UPGRADES[methodId];
  return list ? (list[methodOwned(methodId)] || null) : null;
}

function canBuyUpgrade(methodId) {
  const up = nextUpgrade(methodId);
  if (!up) return false;
  if (state.resources < up.cost) return false;
  return true;
}

function buyUpgrade(methodId) {
  const up = nextUpgrade(methodId);
  if (!up) return;
  if (state.resources < up.cost) {
    toast("Not enough gold (" + up.cost + "g needed).");
    return;
  }
  state.resources -= up.cost;
  state.methodUpgrades[methodId] = methodOwned(methodId) + 1;
  const method = findMethod(methodId);
  if (up.maxUses) method.maxUses = up.maxUses;
  if (up.resourceCost !== undefined) method.resourceCost = up.resourceCost;
  if (up.targetUnlocked !== undefined) method.targetUnlocked = up.targetUnlocked;
  if (up.truth) {
    const before = method.weights.truth;
    method.weights.truth += up.truth;
    const scale = (1 - method.weights.truth) / (1 - before);
    method.weights.distortion *= scale;
    method.weights.noise *= scale;
  }
  toast("🔧 " + method.name + " upgraded!");
  renderAll();
}

function resetMethods() {
  state.methodUpgrades = {};
  BASE_METHODS.forEach(base => {
    const m = findMethod(base.id);
    if (!m) return;
    m.maxUses = base.maxUses;
    m.timeCost = base.timeCost;
    m.resourceCost = base.resourceCost;
    m.targetUnlocked = base.targetUnlocked;
    m.weights.truth = base.weights.truth;
    m.weights.distortion = base.weights.distortion;
    m.weights.noise = base.weights.noise;
  });
}

function scoutCostFor(rumor, party) {
  if (!rumor) return 0;
  if (party) return travelTimeFor(rumor) * party.level;
  const available = PARTIES.filter(p => !partyAway(p.id));
  if (!available.length) return 0;
  return travelTimeFor(rumor) * Math.min(...available.map(p => p.level));
}

function travelTimeFor(rumor) {
  const loc = answerFor("location", rumor);
  return LOCATION_TRAVEL[loc] || 2;
}

function partyAway(partyId) {
  const q = state.activeQuests.find(q => q.partyId === partyId);
  if (q) return q;
  const s = state.pendingOps.find(op => op.methodId === "scout" && op.partyId === partyId);
  if (s) return { id: s.id, partyId: partyId, arrivesDay: s.arrivesDay };
  const r = state.recovering.find(r => r.partyId === partyId);
  return r ? { id: r.id, partyId: partyId, arrivesDay: r.readyDay, recovering: true } : null;
}

function pickActiveRumor() {
  return state.rumors.find(r => !r.posted) || state.rumors[0] || null;
}

function keepLiveOp(op) {
  return op.methodId === "brew" || state.rumors.some(r => r.id === op.rumorId && !r.posted);
}

function awayLabel(away) {
  return (away.recovering ? "Recovering — ready" : "Away — returns") + " Day " + away.arrivesDay;
}

function openScoutPartySelection() {
  state.pendingScout = true;
  const days = travelTimeFor(state.rumor);
  const loc = state.rumor.locks.location || "the area";
  const step = currentTutorialStep();
  const note = (state.tutorial && step && step.scoutNote)
    ? `<p class="tutorialNote">${step.scoutNote}</p>`
    : "";
  openModal(`
    <h2>Send a Scout</h2>
    <p class="muted">Who will recon ${loc}? ${days} ${plural(days, "day")} there and back · cost = a party's level × ${days}g, paid upfront.</p>
    ${note}
    ${recruitModalHtml()}
    ${PARTIES.map(p => partyRowHtml(p, `<span class="partyFit">${days * p.level}g</span>`, { attr: `data-party="${p.id}"`, highlight: isTutorialHighlighted(p.id) })).join("")}
    <div class="modalBtns">
      <button data-act="dismiss">Back</button>
    </div>
  `);
}

function dispatchScout(party) {
  if (!state.rumor || state.rumor.posted || partyAway(party.id)) return;
  const days = travelTimeFor(state.rumor);
  const cost = scoutCostFor(state.rumor, party);
  if (state.resources < cost) return;
  state.resources -= cost;
  state.pendingOps.push({
    id: uid("op"),
    methodId: "scout",
    rumorId: state.rumor.id,
    partyId: party.id,
    arrivesDay: state.day + days,
    dispatchedDay: state.day,
    cost: cost
  });
  const loc = state.rumor.locks.location;
  log(party.name + " sets out to scout " + placePhrase(loc, "the area") + ". " + days + " " + plural(days, "day") + " there and back, " + cost + "g paid upfront.");
  closeModal();
  renderAll();
  advanceTutorial("scoutDispatch");
}

function dispatchQuest(party) {
  if (!state.rumor || state.rumor.posted || partyAway(party.id)) return;
  const rumor = state.rumor;
  rumor.posted = true;
  fadeScraps(s => s.rumorId === rumor.id);
  state.party = party;
  const travel = travelTimeFor(rumor);
  state.activeQuests.push({
    id: uid("q"),
    rumorId: rumor.id,
    partyId: party.id,
    rumor: rumor,
    arrivesDay: state.day + travel
  });
  if (state.rumor === rumor) {
    const next = state.rumors.find(r => r !== rumor && !r.posted);
    state.rumor = next || null;
  }
  const place = answerFor("location", rumor);
  log(party.name + " set out toward " + placePhrase(place, "the spot you marked") + ". Expect them back in " + travel + " " + plural(travel, "day") + ".");
  closeModal();
  renderAll();
}

function recoveryDays(tier) {
  const range = DATA.recovery[tier];
  if (!range) return 0;
  return range[0] + Math.floor(Math.random() * (range[1] - range[0] + 1));
}

function resolveQuests() {
  const due = state.activeQuests.filter(q => q.arrivesDay <= state.day);
  if (due.length === 0) return [];
  state.activeQuests = state.activeQuests.filter(q => !due.includes(q));
  const results = [];
  due.forEach(q => {
    const party = findParty(q.partyId);
    if (!party) return;
    const res = resolveQuest(party, q.rumor);
    const text = outcomeText(res);
    if (res.tier === "wipe") {
      PARTIES = PARTIES.filter(p => p.id !== party.id);
      res.recover = null;
    } else {
      const days = recoveryDays(res.tier);
      res.recover = days > 0 ? { days, readyDay: state.day + days } : null;
      if (days > 0) {
        state.recovering.push({
          id: uid("rec"),
          partyId: party.id,
          days,
          readyDay: state.day + days
        });
      }
      state.resources += text.gold;
      res.leveled = grantXp(party, res.xp);
    }
    results.push({ rumor: q.rumor, party, res, text });
    state.rumors = state.rumors.filter(r => r !== q.rumor);
  });
  if (!state.rumors.includes(state.rumor)) {
    state.rumor = state.rumors.find(r => !r.posted) || null;
  }
  return results;
}

function resolveRecovery() {
  const done = state.recovering.filter(r => r.readyDay <= state.day);
  state.recovering = state.recovering.filter(r => r.readyDay > state.day);
  if (done.length > 0) {
    const names = done.map(r => {
      const p = findParty(r.partyId);
      return p ? p.name : "A party";
    });
    toast(names.join(", ") + " recovered and is ready.");
  }
}

function makeRecruit() {
  const base = pick(RECRUIT_POOL);
  const level = Math.random() < 0.5 ? 1 : 2;
  return {
    id: uid("recruit_"),
    name: base.name,
    level: level,
    xp: xpThreshold(level),
    cut: RECRUIT_CUT,
    flavor: base.flavor,
    emoji: base.emoji,
    recruitFee: RECRUIT_FEE_PER_LEVEL * level
  };
}

function rollRecruit() {
  if (PARTIES.length >= 3 || state.pendingRecruit) return;
  if (Math.random() >= 0.10) return;
  state.pendingRecruit = makeRecruit();
  toast("🔰 " + state.pendingRecruit.name + " have arrived looking for work (Lv " + state.pendingRecruit.level + ", " + state.pendingRecruit.recruitFee + "g).");
}

function gLabel(g) {
  return g.charAt(0).toUpperCase() + g.slice(1);
}

function expireRumor(expired, wasted) {
  fadeScraps(s => expired.some(r => r.id === s.rumorId));
  const bodies = expired.map(r => {
    const name = pluralizeThreat(r.truth.threat);
    return `'That ${r.truth.location} business is sorted. Few of the lads went up there. ${name}, as it turns out. Nothing we couldn't handle.'`;
  }).join("</p><p>");
  const wastedLine = wasted && wasted.length > 0
    ? `<p class="muted">The militia beat you to it — your ${wasted.map(w => {
        const m = findMethod(w.methodId);
        return m ? m.name : "investigation";
      }).join(", ")} results never came. The gold is spent.</p>`
    : "";
  queueModal(`
    <h2>${plural(expired.length, "Rumor")} Expired</h2>
    <p>The militia captain stops by for his usual pint. ${bodies}</p>
    <p>He slides a few copper across the bar. 'For the tip. Even if you didn't mean to give it.'</p>
    ${wastedLine}
    <div class="modalBtns">
      <button class="primary" data-act="continue">Continue</button>
    </div>
  `);
}

function checkExpiry() {
  if (state.gamePhase !== "investigating") return false;
  const expired = state.rumors.filter(r => !r.posted && state.day >= r.expiryDay);
  if (expired.length === 0) return false;
  const wasted = state.pendingOps.filter(op => expired.some(r => r.id === op.rumorId));
  state.rumors = state.rumors.filter(r => !expired.includes(r));
  if (!state.rumors.includes(state.rumor)) {
    state.rumor = pickActiveRumor();
  }
  expireRumor(expired, wasted);
  return true;
}

function continueGame() {
  if (state.pendingResults.length > 0) {
    showNextResult();
    return;
  }
  state.pendingOps = state.pendingOps.filter(keepLiveOp);
  state.rumor = pickActiveRumor();
  state.party = null;
  state.gamePhase = "investigating";
  if (state.rumor) log(state.rumor.narrative);
  renderAll();
}

function resetRumor() {
  state.day = 1;
  state.resources = STARTING_GOLD;
  state.drinks = STARTING_DRINKS;
  PARTIES = DEFAULT_ROSTER.map(p => ({ ...p }));
  state.rumors = [];
  state.rumor = null;
  state.party = null;
  state.pendingOps = [];
  state.activeQuests = [];
  state.pendingResults = [];
  state.pendingScout = false;
  state.patrons = newPatrons();
  state.pendingModals = [];
  state.recovering = [];
  state.pendingRecruit = null;
  state.pendingDispatch = null;
  state.scraps = [];
  resetMethods();
  state.gamePhase = "investigating";
  log("The board is quiet tonight. Serve your patrons — someone's bound to let a rumor slip.");
  renderAll();
}

function log(text) {
  $("logBox").textContent = text;
}

function toast(text) {
  const t = $("toast");
  t.textContent = text;
  t.classList.add("show");
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove("show"), 1200);
}

function tutorialQuestPending() {
  return state.rumors.some(r => r.tutorialRumor && !r.posted);
}

function gossipTarget() {
  const active = state.rumors.filter(r => !r.posted);
  if (active.length === 0) return null;
  const sorted = active.slice().sort((a, b) => {
    const ca = a.claims.filter(c => c.collected && !c.noise).length;
    const cb = b.claims.filter(c => c.collected && !c.noise).length;
    return ca - cb;
  });
  return sorted[0];
}

function spawnRumorFromGossip() {
  const exclude = state.rumors.map(r => r.truth.location);
  const r = generateRumor(state.day, exclude, pick(GOSSIP_SOURCES));
  state.rumors.push(r);
  state.rumor = r;
  log(r.narrative);
}

function serveDrink(patronId) {
  if (state.gamePhase !== "investigating") return;
  if (state.tutorial && !tutorialAllowed("serve")) return;
  const patron = state.patrons.find(p => p.id === patronId);
  if (!patron) return;
  if (patron.served) {
    toast("They've had their ale for today.");
    return;
  }
  if (state.drinks <= 0) {
    toast("Out of beer! Brew a batch (" + BREW_COST + "g).");
    return;
  }
  patron.served = true;
  state.drinks -= 1;
  state.resources += 1;
  if (!patron.gossiped) {
    patron.gossiped = true;
    if (state.tutorial) {
      const target = gossipTarget();
      if (target) {
        generateClaim(GOSSIP, target);
        toast("+1 coin — a patron lets a rumor slip");
      } else {
        toast("+1 coin");
      }
    } else {
      const rumorChance = state.rumors.length === 0 ? GOSSIP_RUMOR_CHANCE_EMPTY : GOSSIP_RUMOR_CHANCE;
      if (state.rumors.length < 2 && !tutorialQuestPending() && Math.random() < rumorChance) {
        spawnRumorFromGossip();
        toast("+1 coin — a patron lets slip a brand-new rumor");
      } else {
        const target = gossipTarget();
        if (target) {
          generateClaim(GOSSIP, target);
          toast("+1 coin — a patron lets a rumor slip");
        } else {
          toast("+1 coin");
        }
      }
    }
  } else {
    toast("+1 coin");
  }
  renderAll();
  advanceTutorial("serve");
}

function brewBeer() {
  if (state.gamePhase !== "investigating") return;
  if (state.tutorial && !tutorialAllowed("brew")) return;
  if (state.resources < BREW_COST) return;
  const brewing = state.pendingOps.find(op => op.methodId === "brew");
  if (brewing) {
    toast("A batch is already brewing — ready Day " + brewing.arrivesDay + ".");
    return;
  }
  state.resources -= BREW_COST;
  state.pendingOps.push({
    id: uid("brew"),
    methodId: "brew",
    arrivesDay: state.day + 2
  });
  toast("Brewing a batch of " + DRINK_BATCH + " 🍺 — ready in 2 days.");
  renderAll();
  advanceTutorial("brew");
}

function setActiveRumor(id) {
  const r = state.rumors.find(x => x.id === id);
  if (!r || r.posted) return;
  state.rumor = r;
  renderAll();
}

function renderAll() {
  renderRumorCard();
  renderMethods();
  renderScene();
  renderResources();
  renderDrinks();
  renderPatrons();
  renderPendingOps();
  renderScraps();
}

function renderRumorCard() {
  $("dayCounter").textContent = "Day " + state.day + " · ⚠ " + dangerName(state.day);

  const list = $("rumorCards");
  list.innerHTML = "";
  if (state.rumors.length === 0) {
    const empty = document.createElement("div");
    empty.className = "boardEmpty";
    empty.textContent = "The board is empty — serve your patrons to dig up a rumor.";
    list.appendChild(empty);
    return;
  }
  state.rumors.forEach(r => {
    list.appendChild(buildRumorCardEl(r));
  });
}

function buildRumorCardEl(r) {
  const card = document.createElement("div");
  const quest = r.posted ? state.activeQuests.find(q => q.rumorId === r.id) : null;
  card.className = "rumorCardEl" + (r === state.rumor ? " active" : "") + (r.posted ? " infield" : "") + (r === state.rumor && isTutorialHighlighted("rumorCard") ? " tutHighlight" : "");
  card.title = r.posted ? r.title + " (party in the field)" : (r === state.rumor ? r.title + " (active)" : "Work on: " + r.title);

  const header = document.createElement("div");
  header.className = "cardHeader";
  const title = document.createElement("div");
  title.className = "cardTitle";
  title.textContent = r.title.toUpperCase();
  const daysLeft = Math.max(0, r.expiryDay - state.day);
  const days = document.createElement("div");
  days.className = "cardDays" + (daysLeft <= 2 ? " urgent" : "");
  days.textContent = daysLeft + "d";
  days.title = daysLeft + " " + plural(daysLeft, "day") + " left";
  header.appendChild(title);
  header.appendChild(days);
  card.appendChild(header);

  const src = document.createElement("div");
  src.className = "cardSource";
  src.textContent = "Source: " + r.source.name;
  card.appendChild(src);

  if (r.posted) {
    const field = document.createElement("div");
    field.className = "infieldBox";
    const party = quest ? (findParty(quest.partyId) || null) : null;
    field.textContent = "⚔️ " + (party ? party.name : "A party") + " dispatched — returns Day " + (quest ? quest.arrivesDay : "?");
    card.appendChild(field);
    return card;
  }

  const sec = document.createElement("div");
  sec.className = "cardSection";
  sec.textContent = "Intel";
  card.appendChild(sec);

  const gl = document.createElement("div");
  gl.className = "gapListEl";
  r.gaps.forEach(g => {
    const s = gapSummary(g, r);
    const row = document.createElement("div");
    row.className = "gapRow" + (isTutorialHighlighted(g) ? " tutHighlight" : "");
    const label = document.createElement("div");
    label.className = "gapLabel " + s.state;
    label.textContent = gLabel(g) + ": " + s.label;
    row.appendChild(label);
    if (s.claims.length > 0 || hasNoise(g, r)) {
      const pills = document.createElement("div");
      pills.className = "claimList";
      r.claims.filter(c => c.gap === g && c.collected).forEach(c => {
        const pill = document.createElement("span");
        const cls = c.noise ? "noise" : accClass(c.acc);
        pill.className = "claimPill " + cls;
        pill.title = c.source + (c.noise ? " (idle chatter)" : " — " + Math.round(c.acc * 100) + "% reliable");
        pill.textContent = (c.noise ? "~" : "") + c.value;
        pills.appendChild(pill);
      });
      row.appendChild(pills);
    }
    if (s.claims.length > 0) {
      const lockBox = document.createElement("div");
      lockBox.className = "lockBox";
      const prompt = document.createElement("div");
      prompt.className = "lockPrompt";
      prompt.textContent = s.locked ? "Committed — click to change" : (s.state === "disputed" ? "Pick which you believe:" : "Commit an answer:");
      lockBox.appendChild(prompt);
      s.distinct.forEach(v => {
        const chip = document.createElement("button");
        chip.className = "lockChip" + (v === s.locked ? " locked" : "") + (isTutorialLockHighlighted(g, v) ? " tutHighlight" : "");
        chip.textContent = v + (v === s.locked ? " 🔒" : "");
        chip.title = v === s.locked ? "Click to unlock" : "Lock this as the answer";
        chip.addEventListener("click", (e) => {
          e.stopPropagation();
          lockGap(r, g, v);
        });
        lockBox.appendChild(chip);
      });
      row.appendChild(lockBox);
    }
    gl.appendChild(row);
  });
  card.appendChild(gl);

  if (r === state.rumor) {
    if (bestPartyIsSuicide()) {
      const banner = document.createElement("div");
      banner.className = "suicideBanner";
      banner.textContent = "☠️ Based on your beliefs, fighting this is beyond any party you can field — even perfect intel ends in a wipe. Scouting it stays safe; posting a quest would not.";
      card.appendChild(banner);
    }
    const postRow = document.createElement("div");
    postRow.className = "cardPostRow";
    const post = document.createElement("button");
    post.className = "primaryBtn postBtnEl";
    post.textContent = "POST QUEST";
    post.disabled = state.gamePhase !== "investigating";
    post.addEventListener("click", (e) => {
      e.stopPropagation();
      postQuest(false);
    });
    const abandon = document.createElement("button");
    abandon.className = "abandonBtn";
    abandon.textContent = "ABANDON";
    abandon.title = "Let the militia handle this rumor. Intel already paid is spent; no party risks the field.";
    abandon.disabled = state.gamePhase !== "investigating";
    abandon.addEventListener("click", (e) => {
      e.stopPropagation();
      openAbandonConfirm();
    });
    postRow.appendChild(post);
    postRow.appendChild(abandon);
    card.appendChild(postRow);
  }

  card.addEventListener("click", () => setActiveRumor(r.id));
  return card;
}

function hasNoise(g, rumor) {
  return rumor.claims.some(c => c.gap === g && c.collected && c.noise);
}

function renderResources() {
  $("barGold").textContent = state.resources;
  const brewing = state.pendingOps.some(op => op.methodId === "brew");
  $("brewBtn").disabled = state.gamePhase !== "investigating" || state.resources < BREW_COST || brewing || !tutorialAllowed("brew");
  $("brewBtn").textContent = brewing ? "🍺 BREWING…" : "BREW · " + BREW_COST + "g";
  $("endDayBtn").disabled = !tutorialAllowed("endday");
  $("endDayBtn").classList.toggle("tutHighlight", isTutorialHighlighted("endday"));
}

function renderDrinks() {
  const el = $("barDrinks");
  el.textContent = state.drinks;
  el.classList.toggle("low", state.drinks < 10);
}

function renderPendingOps() {
  const el = $("pendingOps");
  const parts = [];
  state.pendingOps.forEach(op => {
    if (op.methodId === "brew") {
      const label = "🍺 Brewing → Day " + op.arrivesDay;
      parts.push(`<span class="opChip" title="${label}">${label}</span>`);
      return;
    }
    const method = findMethod(op.methodId);
    const rumor = state.rumors.find(r => r.id === op.rumorId);
    const label = method.name + " → Day " + op.arrivesDay;
    const cancel = canCancelOp(op) ? `<button class="opCancel" data-cancel-op="${op.id}" title="Cancel ${method.name}">✕</button>` : "";
    parts.push(`<span class="opChip" title="${label}${rumor ? " · " + rumor.title : ""}">${cancel}${label}${rumor ? " · " + rumor.title : ""}</span>`);
  });
  state.activeQuests.forEach(q => {
    const party = findParty(q.partyId);
    const label = "⚔️ " + (party ? party.name : "Party") + " → Day " + q.arrivesDay;
    parts.push(`<span class="opChip" title="${label} · ${q.rumor.title}">${label}</span>`);
  });
  state.recovering.forEach(r => {
    const party = findParty(r.partyId);
    const label = "❤️‍🩹 " + (party ? party.name : "A party") + " recovering → Day " + r.readyDay;
    parts.push(`<span class="opChip" title="${label}">${label}</span>`);
  });
  if (state.pendingRecruit) {
    parts.push(`<span class="opChip" title="Hire them for ${state.pendingRecruit.recruitFee}g in the party modal">🔰 ${state.pendingRecruit.name} waiting — recruit in party modal</span>`);
  }
  el.innerHTML = parts.length === 0 ? "" : "<span class=\"opsLabel\">⏳ In progress</span> " + parts.join(" ");
}

function renderMethods() {
  const row = $("methodRow");
  row.innerHTML = "";
  METHODS.forEach(m => {
    const col = document.createElement("div");
    col.className = "methodCol";

    const hasChain = !!METHOD_UPGRADES[m.id];
    const up = hasChain ? nextUpgrade(m.id) : null;
    if (hasChain) {
      const upBtn = document.createElement("button");
      upBtn.className = "methodUpgradeBtn";
      const can = up && state.resources >= up.cost;
      upBtn.textContent = up ? "UPGRADE · " + up.cost + "g" : "MAX";
      upBtn.disabled = !up || !can || state.gamePhase !== "investigating" || !tutorialAllowed("upgrade");
      upBtn.title = up
        ? up.label + (can ? "" : " — need " + up.cost + "g")
        : "Fully upgraded.";
      upBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        buyUpgrade(m.id);
      });
      col.appendChild(upBtn);
    }

    const avail = isMethodAvailable(m);
    const inFlight = state.pendingOps.find(op => op.methodId === m.id);
    const btn = document.createElement("button");
    btn.className = "methodBtn" + (isTutorialHighlighted(m.id) ? " tutHighlight" : "");
    btn.disabled = !avail || state.gamePhase !== "investigating" || !tutorialAllowed(m.id);
    btn.title = inFlight ? "Already in progress — arrives Day " + inFlight.arrivesDay : "";
    const isScout = m.id === "scout";
    const days = isScout ? (state.rumor ? travelTimeFor(state.rumor) : 2) : m.timeCost;
    const cost = isScout ? scoutCostFor(state.rumor) : m.resourceCost;
    const costLabel = isScout
      ? (cost > 0 ? "from " + cost + " " + plural(cost, "coin") : "—")
      : (cost > 0 ? cost + " " + plural(cost, "coin") : "");
    btn.innerHTML = `
      <span class="methodIcon">${m.icon || ""}</span>
      <span class="methodName">${m.name}</span>
      <span class="methodCost">${days > 0 ? days + " " + plural(days, "day") : "Instant"}${costLabel ? " · " + costLabel : ""}</span>
      <span class="methodDesc">${m.desc}</span>`;
    btn.addEventListener("click", () => useInvestigation(m.id));
    col.appendChild(btn);

    row.appendChild(col);
  });
}

function renderScene() {
  const scene = $("barScene");
  scene.classList.toggle("night", state.day % 2 === 0);
}

function renderPatrons() {
  const hlPatrons = isTutorialHighlighted("patrons");
  document.querySelectorAll(".seat").forEach(seat => {
    const id = parseInt(seat.dataset.patron, 10);
    const p = state.patrons.find(x => x.id === id);
    seat.classList.toggle("absent", !p);
    seat.classList.toggle("tutHighlight", hlPatrons);
    const status = seat.querySelector(".seatStatus");
    seat.classList.toggle("served", !!(p && p.served));
    seat.classList.toggle("gossiped", !!(p && p.gossiped));
    if (status) {
      status.textContent = p && p.served ? (p.gossiped ? "💤" : "🍺") : "";
      status.title = !p ? "" : (p.gossiped ? "Gossiped out for today" : (p.served ? "Served for today" : "Serve them a drink"));
    }
  });
}

function collectScrapClaims(scraps) {
  scraps.forEach(s => {
    if (!s || !s.claimId) return;
    state.rumors.forEach(r => {
      const c = r.claims.find(x => x.id === s.claimId);
      if (c && !c.collected) c.collected = true;
    });
  });
}

function pushScrap(text, rumorId, keyword, acc, claimId) {
  state.scraps.unshift({ id: uid("gs"), text, rumorId: rumorId || null, keyword: keyword || null, acc: acc || 0, claimId: claimId || null, fading: false, zipping: false, zipX: null, zipY: null });
  const active = state.scraps.filter(s => !s.fading);
  if (active.length > MAX_GOSSIP_SCRAPS) {
    const oldest = active[active.length - 1];
    if (oldest) {
      collectScrapClaims([oldest]);
      zipAway(oldest, null);
    }
  }
  renderScraps();
}

function zipAway(s, done) {
  s.fading = true;
  s.zipping = true;
  const card = $("rumorCard");
  const cr = card && card.getBoundingClientRect ? card.getBoundingClientRect() : null;
  const el = document.querySelector('#scraps .scrap[data-id="' + s.id + '"]');
  const sr = el && el.getBoundingClientRect ? el.getBoundingClientRect() : null;
  if (cr && sr) {
    s.zipX = ((cr.left + cr.width * 0.5) - (sr.left + sr.width / 2)) + "px";
    s.zipY = ((cr.top + cr.height * 0.35) - (sr.top + sr.height / 2)) + "px";
  }
  if (el) {
    if (el.style.setProperty) {
      el.style.setProperty("--zip-x", s.zipX || "45vw");
      el.style.setProperty("--zip-y", s.zipY || "-4vh");
    }
    el.classList.add("zipping");
  }
  setTimeout(() => {
    s.zipping = false;
    state.scraps = state.scraps.filter(x => x.id !== s.id);
    if (done) done();
    renderScraps();
  }, ZIP_MS + 20);
}

function fadeScraps(predicate, collect) {
  const matches = state.scraps.filter(s => !s.fading && predicate(s));
  if (matches.length === 0) return;
  if (collect) {
    collectScrapClaims(matches);
    matches.forEach(s => zipAway(s, null));
  } else {
    matches.forEach(s => { s.fading = true; });
    scheduleScrapPrune();
    renderScraps();
  }
}

function scheduleScrapPrune() {
  clearTimeout(scheduleScrapPrune._t);
  scheduleScrapPrune._t = setTimeout(() => {
    scheduleScrapPrune._t = null;
    const before = state.scraps.length;
    state.scraps = state.scraps.filter(s => !(s.fading && !s.zipping));
    if (state.scraps.length !== before) renderScraps();
  }, SCRAP_FADE_MS);
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function scrapHtml(text, keyword, cls) {
  if (!keyword) return esc(text);
  return text.split(keyword)
    .map((p, i) => (i > 0 ? `<span class="scrapKeyword ${cls}">${esc(keyword)}</span>` : "") + esc(p))
    .join("");
}

function renderScraps() {
  const el = $("scraps");
  el.innerHTML = "";
  el.classList.toggle("tutHighlight", isTutorialHighlighted("scraps"));
  state.scraps.forEach(s => {
    const div = document.createElement("div");
    div.className = "scrap" + (s.zipping ? " zipping" : s.fading ? " fading" : "");
    div.dataset.id = s.id;
    if (s.zipping && div.style.setProperty) {
      div.style.setProperty("--zip-x", s.zipX || "45vw");
      div.style.setProperty("--zip-y", s.zipY || "-4vh");
    }
    div.innerHTML = scrapHtml(s.text, s.keyword, s.keyword ? accClass(s.acc) : "");
    el.appendChild(div);
  });
}

function openModal(html) {
  $("modal").innerHTML = html;
  $("overlay").classList.remove("hidden");
}

function queueModal(html) {
  state.pendingModals.push(html);
}

function showNextQueuedModal() {
  if (state.pendingModals.length === 0) return false;
  openModal(state.pendingModals.shift());
  return true;
}

function closeModal() {
  state.pendingScout = false;
  $("overlay").classList.add("hidden");
}

function currentTutorialStep() {
  if (!state.tutorial) return null;
  return TUTORIAL[state.tutorial.step] || null;
}

function tutorialAllowed(action) {
  if (!state.tutorial) return true;
  const step = currentTutorialStep();
  return !!(step && step.allowed && step.allowed.includes(action));
}

function tutorialHighlights() {
  if (!state.tutorial) return [];
  const step = currentTutorialStep();
  if (!step || !step.highlight) return [];
  return Array.isArray(step.highlight) ? step.highlight : [step.highlight];
}

function isTutorialHighlighted(target) {
  return tutorialHighlights().includes(target);
}

function isTutorialLockHighlighted(g, v) {
  if (!state.tutorial) return false;
  const step = currentTutorialStep();
  return !!(step && step.highlightLock && step.highlightLock.gap === g && step.highlightLock.value === v);
}

function enterTutorialStep(step) {
  if (!step) return;
  if (step.patrons) {
    state.patrons = Array.from({ length: step.patrons }, (_, i) => ({ id: i, served: false, gossiped: false }));
  }
  if (step.onEnter) step.onEnter(state);
}

function startTutorial() {
  if (!TUTORIAL || TUTORIAL.length === 0) return;
  state.tutorial = { step: 0 };
  enterTutorialStep(currentTutorialStep());
  showTutorialStep();
}

function showTutorialStep() {
  const step = currentTutorialStep();
  if (!step) { endTutorial(); return; }
  const hint = $("tutorialHint");
  hint.textContent = step.hint || "";
  hint.classList.toggle("show", !!step.hint);
  renderAll();
  if (step.noModal) return;
  openModal(`
    <h2>${step.title}</h2>
    ${step.body}
    <div class="modalBtns">
      <button data-act="tutorialSkip">Skip Tutorial</button>
      ${step.trigger
        ? `<button class="primary" data-act="tutorialGotIt">Got It</button>`
        : `<button class="primary" data-act="tutorialNext">Continue</button>`}
    </div>
  `);
}

function advanceTutorial(trigger) {
  if (!state.tutorial) return;
  const step = currentTutorialStep();
  if (!step) { endTutorial(); return; }
  if (trigger && step.trigger !== trigger) return;
  if (step.complete && !step.complete(state)) return;
  state.tutorial.step += 1;
  enterTutorialStep(currentTutorialStep());
  showTutorialStep();
}

function skipTutorial() {
  endTutorial();
}

function endTutorial() {
  state.tutorial = null;
  $("tutorialHint").classList.remove("show");
  renderAll();
}

$("newRumorBtn").addEventListener("click", () => { resetRumor(); startTutorial(); });
$("rosterBtn").addEventListener("click", () => openRoster());
$("endDayBtn").addEventListener("click", () => endDay());
$("brewBtn").addEventListener("click", () => brewBeer());

$("scraps").addEventListener("click", (e) => {
  const el = e.target.closest(".scrap");
  if (!el) return;
  const s = state.scraps.find(x => x.id === el.dataset.id);
  if (s && !s.fading) {
    collectScrapClaims([s]);
    renderRumorCard();
    zipAway(s, () => {
      scheduleScrapPrune();
      advanceTutorial("intel");
      renderAll();
    });
  }
});

document.querySelectorAll(".seat").forEach(seat => {
  seat.addEventListener("click", () => serveDrink(parseInt(seat.dataset.patron, 10)));
});

$("pendingOps").addEventListener("click", (e) => {
  const cancelEl = e.target.closest("[data-cancel-op]");
  if (!cancelEl) return;
  cancelOp(cancelEl.dataset.cancelOp);
});

function dispatchParty(party, scout) {
  if (!party || partyAway(party.id)) return;
  if (scout) {
    state.pendingScout = false;
    dispatchScout(party);
  } else {
    dispatchQuest(party);
  }
}

$("overlay").addEventListener("click", (e) => {
  const act = e.target.closest("[data-act]")?.dataset.act;
  if (!act) return;
  closeModal();
  if (act === "dismiss" || act === "keepInvestigating") {
    state.pendingDispatch = null;
  } else if (act === "postAnyway") {
    state.pendingDispatch = null;
    postQuest(true);
    return;
  } else if (act === "newRumor") {
    resetRumor();
    startTutorial();
    return;
  } else if (act === "abandon") {
    abandonRumor();
    return;
  } else if (act === "confirmSuicide") {
    const pd = state.pendingDispatch;
    state.pendingDispatch = null;
    dispatchParty(pd ? findParty(pd.partyId) : null, pd ? pd.scout : false);
    return;
  } else if (act === "continue") {
    continueGame();
  } else if (act === "tutorialNext") {
    advanceTutorial();
  } else if (act === "tutorialGotIt") {
    // stays on the step until the hooked action fires
  } else if (act === "tutorialSkip") {
    skipTutorial();
  }
  if (state.pendingResults.length === 0) showNextQueuedModal();
});

$("overlay").addEventListener("click", (e) => {
  const partyEl = e.target.closest("[data-party]");
  if (!partyEl) return;
  const party = findParty(partyEl.dataset.party);
  if (!party || partyAway(party.id)) return;
  const risk = !state.pendingScout ? riskFor(party, expectedDifficulty()) : null;
  if (risk && risk.cls === "suicide") {
    state.pendingDispatch = { partyId: party.id, scout: state.pendingScout };
    openModal(`
      <h2>Suicide Run</h2>
      <p>Even with perfect intel, ${party.name} (Lv ${party.level}) cannot survive this encounter — it will end in a wipe.</p>
      <p class="muted">Letting the militia handle the rumor costs nothing but the intel already paid.</p>
      <div class="modalBtns">
        <button data-act="keepInvestigating">Let the Militia Handle It</button>
        <button class="primary" data-act="confirmSuicide">Send Them Anyway</button>
      </div>
    `);
    return;
  }
  dispatchParty(party, state.pendingScout);
});

$("overlay").addEventListener("click", (e) => {
  const recEl = e.target.closest("[data-recruit]");
  if (recEl && state.pendingRecruit) {
    const pr = state.pendingRecruit;
    if (state.resources < pr.recruitFee) {
      toast("Not enough gold to hire " + pr.name + " (" + pr.recruitFee + "g needed).");
      return;
    }
    state.resources -= pr.recruitFee;
    PARTIES.push(pr);
    toast("🔰 " + pr.name + " joined your roster!");
    state.pendingRecruit = null;
    closeModal();
    renderAll();
    return;
  }
  const decEl = e.target.closest("[data-decline]");
  if (decEl && state.pendingRecruit) {
    toast(state.pendingRecruit.name + " left. Maybe next time.");
    state.pendingRecruit = null;
    closeModal();
    renderAll();
    return;
  }
});

resetRumor();
renderAll();
startTutorial();