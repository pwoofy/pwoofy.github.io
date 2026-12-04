import {
  ASCENSION_ENTROPY_REQ,
  ASCENSION_POINTS_REQ,
  ASCENSION_PP_REQ,
  ASCENSION_UPGRADES,
  CHARSET,
  COMPILER_CONDITIONS,
  MAX_LENGTH,
  MILESTONES,
  MIN_LENGTH,
  MUTATOR_UPGRADES,
  PRESTIGE_THRESHOLD,
  PRESTIGE_UPGRADES,
  RARITY_RANK,
  REASCENSION_AP_REQ,
  REASCENSION_CB_REQ,
  REASCENSION_UPGRADES,
  REBIRTH_THRESHOLD,
  REBIRTH_UPGRADES,
  RULES,
  SLOT_FILTERS,
  SYNTH_TIERS,
  TRIALS,
  UPGRADES,
  FIREWALL_UPGRADES
} from './data.js';

export function getUpgradeCost(upgradeId, level) {
  const upg = UPGRADES.find((u) => u.id === upgradeId);
  if (!upg) return Infinity;
  return Math.floor(upg.baseCost * Math.pow(upg.costScale, level));
}

export function getMutatorUpgradeCost(upgradeId, level) {
  const upg = MUTATOR_UPGRADES.find((u) => u.id === upgradeId);
  if (!upg) return Infinity;
  return Math.floor(upg.baseCost * Math.pow(upg.costScale, level));
}

export function getRebirthUpgradeCost(upgradeId, level) {
  const upg = REBIRTH_UPGRADES.find((u) => u.id === upgradeId);
  if (!upg) return Infinity;
  return Math.floor(upg.baseCost * Math.pow(upg.costScale, level));
}

export function getPrestigeUpgradeCost(upgradeId, level) {
  const upg = PRESTIGE_UPGRADES.find((u) => u.id === upgradeId);
  if (!upg) return Infinity;
  return Math.floor(upg.baseCost * Math.pow(upg.costScale, level));
}

export function getAscensionUpgradeCost(upgradeId, level) {
  const upg = ASCENSION_UPGRADES.find((u) => u.id === upgradeId);
  if (!upg) return Infinity;
  return Math.floor(upg.baseCost * Math.pow(upg.costScale, level));
}

export function getReAscensionUpgradeCost(upgradeId, level) {
  const upg = REASCENSION_UPGRADES.find((u) => u.id === upgradeId);
  if (!upg) return Infinity;
  return Math.floor(upg.baseCost * Math.pow(upg.costScale, level));
}

export function getAPMultiplier(state) {
  let mult = 1;
  if (state.completedTrials.includes('t_no_filters')) mult *= 2;
  if (state.completedTrials.includes('t_high_only')) mult *= 1.5;
  mult *= Math.pow(2.5, state.ascensionUpgrades.apAmplifier || 0);
  mult *= Math.pow(5, state.reAscensionUpgrades.rapApSurge || 0);
  return mult;
}

export function getPendingAP(state) {
  if (
    state.points < ASCENSION_POINTS_REQ ||
    state.entropy < ASCENSION_ENTROPY_REQ ||
    state.prestigePoints < ASCENSION_PP_REQ
  ) {
    return 0;
  }
  const pFactor = Math.pow(state.points / ASCENSION_POINTS_REQ, 0.2);
  const eFactor = Math.pow(state.entropy / ASCENSION_ENTROPY_REQ, 0.12);
  const ppFactor = Math.pow(state.prestigePoints / ASCENSION_PP_REQ, 0.35);
  return Math.max(1, Math.floor(pFactor * eFactor * ppFactor * getAPMultiplier(state)));
}

export function getPendingRAP(state) {
  if (state.totalReAscensions === 0) {
    if (state.ascensionPoints < REASCENSION_AP_REQ) return 0;
    return Math.max(1, Math.floor(Math.pow(state.ascensionPoints / REASCENSION_AP_REQ, 0.25)));
  }
  if ((state.compiledBytes || 0) < REASCENSION_CB_REQ) return 0;
  return Math.floor(Math.sqrt(state.compiledBytes / REASCENSION_CB_REQ) * getFirewallSynergyMult(state));
}

export function getMutatorDiscountFactor(state) {
  return Math.pow(0.8, state.mutatorUpgrades.mutDiscount || 0);
}

export function getMutatorPayoutMult(state, edits) {
  const base = 3 * (1 + (state.mutatorUpgrades.mutPayout || 0) * 0.5);
  const perEdit = 0.25 + (state.mutatorUpgrades.mutSynergy || 0) * 0.15;
  return base * (1 + edits * perEdit);
}

export function getMutatorChargeMult(state) {
  return 1 + (state.mutatorUpgrades.mutCharges || 0) * 0.25;
}

export function getSynthCost(tierIdx, bought) {
  const t = SYNTH_TIERS[tierIdx];
  return Math.floor(t.baseCost * Math.pow(t.costScale, bought));
}

export function getSynthTickCost(level) {
  return Math.floor(100 * Math.pow(4, level));
}

export function getSynthTickMult(state) {
  const trialBonus = state.completedTrials.includes('t_no_synths') ? 4 : 1;
  const apBoost = Math.pow(10, state.ascensionUpgrades.synthOverdrive || 0);
  return Math.pow(1.25, state.synthTickLevel || 0) * trialBonus * apBoost;
}

export function getSynthTierMult(state, tierIdx) {
  return Math.pow(2.5, state.synthBought[tierIdx] || 0) * getSynthTickMult(state);
}

export function getEntropyPerSec(state) {
  if ((state.prestigeUpgrades.synthesizers || 0) <= 0 || state.activeTrial === 't_no_synths') return 0;
  return (state.synths[0] || 0) * getSynthTierMult(state, 0);
}

export function getEntropyBoost(state) {
  if (state.activeTrial === 't_no_synths') return 1;
  const e = state.entropy || 0;
  if (e <= 0) return 1;
  const exp = 2.6 + (state.ascensionUpgrades.entropyExp || 0) * 0.35;
  return 1 + Math.pow(Math.log10(1 + e), exp) * 1.2;
}

export function tickSynths(state, dtSec) {
  if ((state.prestigeUpgrades.synthesizers || 0) <= 0 || state.activeTrial === 't_no_synths' || dtSec <= 0) return;
  const tickMult = getSynthTickMult(state);
  state.entropy += (state.synths[0] || 0) * Math.pow(2.5, state.synthBought[0] || 0) * tickMult * dtSec;
  for (let i = 1; i < SYNTH_TIERS.length; i++) {
    const prod = (state.synths[i] || 0) * Math.pow(2.5, state.synthBought[i] || 0) * tickMult * 0.5 * dtSec;
    state.synths[i - 1] += prod;
  }
}

export function getOverclockCost(state) {
  return Math.floor(500000 * Math.pow(2.5, state.overclockCount || 0));
}

export function isOverclockActive(state) {
  return Date.now() < (state.overclockUntil || 0);
}

export function getMaxSlotFilters(state) {
  if (state.activeTrial === 't_no_filters') return 0;
  return state.prestigeUpgrades.slotFilters || 0;
}

export function getActiveFilterCount(state) {
  if (state.activeTrial === 't_no_filters') return 0;
  return (state.slotFilters || []).filter(Boolean).length;
}

export function getFilterMultiplier(state) {
  const count = getActiveFilterCount(state);
  return Math.pow(0.85, count);
}

export function getMutationMultiplier(state) {
  const c = state.mutationCharges || 0;
  if (c <= 0) return 1;
  return 1 + Math.pow(c, 0.55) * 0.2;
}

export function getTrialPointMultiplier(state) {
  let mult = 1;
  if (state.completedTrials.includes('t_no_void')) mult *= 3;
  if (state.completedTrials.includes('t_high_only')) mult *= 5;
  return mult;
}

export function getRPMultiplier(state) {
  const rbMult = 1 + (state.rebirthUpgrades.rpGain || 0) * 0.25;
  const ppMult = 1 + (state.prestigeUpgrades.rpSurge || 0) * 0.5;
  const compMult = 1 + (state.upgrades.pointCompress || 0) * 0.15;
  return rbMult * ppMult * compMult;
}

export function getPendingRP(state) {
  if (state.points < REBIRTH_THRESHOLD) return 0;
  return Math.floor(Math.sqrt(state.points / REBIRTH_THRESHOLD) * getRPMultiplier(state));
}

export function getNextRPRequirement(state) {
  const current = getPendingRP(state);
  const mult = getRPMultiplier(state);
  const nextRaw = (current + 1) / mult;
  return Math.ceil(nextRaw * nextRaw * REBIRTH_THRESHOLD);
}

export function getPPMultiplier(state) {
  return Math.pow(3, state.ascensionUpgrades.ppCascade || 0);
}

export function getPendingPP(state) {
  if (state.rebirthPoints < PRESTIGE_THRESHOLD) return 0;
  return Math.floor(Math.sqrt(state.rebirthPoints / PRESTIGE_THRESHOLD) * getPPMultiplier(state));
}

export function getNextPPRequirement(state) {
  const current = getPendingPP(state);
  const mult = getPPMultiplier(state);
  const nextRaw = (current + 1) / mult;
  return Math.ceil(nextRaw * nextRaw * PRESTIGE_THRESHOLD);
}

export function getActiveCharset(state) {
  const trim = (state.prestigeUpgrades.narrowPool || 0) * 2;
  return CHARSET.slice(0, Math.max(52, CHARSET.length - trim));
}

export function getCritMultiplier(state) {
  return 2 + (state.prestigeUpgrades.critAmp || 0);
}

export function getDiscoveredCount(state) {
  return RULES.filter((r) => (state.ruleHits[r.id] || 0) > 0).length;
}

export function checkMilestones(state) {
  const discovered = getDiscoveredCount(state);
  let changed = false;
  for (const m of MILESTONES) {
    if (state.completedMilestones.includes(m.id)) continue;
    if (m.check(state, discovered)) {
      state.completedMilestones.push(m.id);
      changed = true;
    }
  }
  return changed;
}

export function getMilestoneBonus(state) {
  let sum = 0;
  for (const m of MILESTONES) {
    if (state.completedMilestones.includes(m.id)) {
      sum += m.bonus;
    }
  }
  return sum;
}

export function getRuleRarityBoost(rule, state) {
  if (rule.rarity === 'rare') return 1 + (state.upgrades.boostRare || 0) * 0.25;
  if (rule.rarity === 'epic') return 1 + (state.upgrades.boostEpic || 0) * 0.25;
  if (rule.rarity === 'legendary' || rule.rarity === 'mythic' || rule.rarity === 'unknown') {
    return 1 + (state.upgrades.boostHigh || 0) * 0.3;
  }
  return 1;
}

export function getMultiplierBreakdown(state) {
  const pointBonus = (state.upgrades.pointMulti || 0) * 0.25;
  const discovered = getDiscoveredCount(state);
  const indexBonus = (state.upgrades.indexBonus || 0) * discovered * 0.05;
  const milestoneBonus = getMilestoneBonus(state);
  const rpBonus = (state.rebirthUpgrades.rpPower || 0) * 1.0;
  const additive = 1 + pointBonus + indexBonus + milestoneBonus + rpBonus;
  const prestigeMult = Math.pow(1.5, state.prestigeUpgrades.prestigePower || 0);
  const ascensionMult = Math.pow(2.5, state.ascensionUpgrades.ascensionPower || 0);
  const mutMult = getMutationMultiplier(state);
  const entropyMult = getEntropyBoost(state);
  const trialMult = getTrialPointMultiplier(state);
  const filterMult = getFilterMultiplier(state);
  const ocMult = isOverclockActive(state) ? 2 : 1;
  const rawTotal = additive * prestigeMult * ascensionMult * mutMult * entropyMult * trialMult * filterMult * ocMult;
  const foldExp = 1 + (state.reAscensionUpgrades.realityFold || 0) * 0.08;
  const total = Math.pow(rawTotal, foldExp);

  const sources = [
    { label: 'base', value: '1.00x' },
    { label: `more points (lvl ${state.upgrades.pointMulti || 0})`, value: `+${pointBonus.toFixed(2)}x` },
    { label: `index mastery (lvl ${state.upgrades.indexBonus || 0} × ${discovered} rules)`, value: `+${indexBonus.toFixed(2)}x` },
    { label: `milestones (${state.completedMilestones.length}/${MILESTONES.length})`, value: `+${milestoneBonus.toFixed(2)}x` }
  ];

  if (state.totalRebirths > 0 || rpBonus > 0) {
    sources.push({ label: `rebirth power (lvl ${state.rebirthUpgrades.rpPower || 0})`, value: `+${rpBonus.toFixed(2)}x` });
  }
  if (state.totalPrestiges > 0 || (state.prestigeUpgrades.prestigePower || 0) > 0) {
    sources.push({ label: `prestige power (lvl ${state.prestigeUpgrades.prestigePower || 0})`, value: `×${prestigeMult.toFixed(2)}` });
  }
  if (state.totalAscensions > 0 || (state.ascensionUpgrades.ascensionPower || 0) > 0) {
    sources.push({ label: `ascension power (lvl ${state.ascensionUpgrades.ascensionPower || 0})`, value: `×${ascensionMult.toFixed(2)}` });
  }
  if ((state.mutationCharges || 0) > 0) {
    sources.push({ label: `mutation charges (${state.mutationCharges})`, value: `×${mutMult.toFixed(2)}` });
  }
  if (entropyMult > 1) {
    sources.push({ label: 'synth entropy boost', value: `×${entropyMult.toFixed(2)}` });
  }
  if (trialMult > 1) {
    sources.push({ label: 'trial rewards', value: `×${trialMult.toFixed(2)}` });
  }
  if (getActiveFilterCount(state) > 0) {
    sources.push({ label: `slot filter tax (${getActiveFilterCount(state)} active)`, value: `×${filterMult.toFixed(2)}` });
  }
  if (ocMult > 1) {
    sources.push({ label: 'overclock surge', value: '×2.00' });
  }
  if (foldExp > 1) {
    sources.push({ label: `reality fold (lvl ${state.reAscensionUpgrades.realityFold})`, value: `^${foldExp.toFixed(2)}` });
  }
  if ((state.upgrades.comboBonus || 0) > 0) {
    sources.push({ label: `multi-match bonus (lvl ${state.upgrades.comboBonus})`, value: `+${(state.upgrades.comboBonus * 0.1).toFixed(2)}x / extra match` });
  }

  return { total, sources };
}

export function getMultiplier(state) {
  return getMultiplierBreakdown(state).total;
}

export function getCooldownMs(state) {
  const permFactor = Math.pow(0.85, state.rebirthUpgrades.permCooldown || 0);
  const basicFactor = Math.pow(0.88, state.upgrades.cooldown || 0);
  const ocFactor = isOverclockActive(state) ? 0.5 : 1;
  return Math.max(90, Math.floor(2000 * permFactor * basicFactor * ocFactor));
}

export function getRevealStepMs(state) {
  return Math.max(18, Math.floor(90 * Math.pow(0.84, state.upgrades.revealSpeed || 0)));
}

export function getVoidChance(state) {
  if (state.activeTrial === 't_no_void') return 0;
  return Math.min(0.73, 0.25 + (state.upgrades.voidBias || 0) * 0.04);
}

export function getCritChance(state) {
  return Math.min(0.5, (state.upgrades.luckyCrit || 0) * 0.05);
}

export function randomChar(state, filterKey = null) {
  if (filterKey && SLOT_FILTERS[filterKey]) {
    const fPool = SLOT_FILTERS[filterKey].chars;
    return fPool[Math.floor(Math.random() * fPool.length)];
  }
  const pool = state ? getActiveCharset(state) : CHARSET;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function generateRoll(state) {
  const maxNones = MAX_LENGTH - MIN_LENGTH;
  const voidChance = getVoidChance(state);
  const useFilters = state.activeTrial !== 't_no_filters';
  const slots = [];
  let noneCount = 0;
  let stillLeading = true;

  for (let i = 0; i < MAX_LENGTH; i++) {
    if (stillLeading && noneCount < maxNones && Math.random() < voidChance) {
      slots.push(null);
      noneCount++;
    } else {
      stillLeading = false;
      const filterKey = useFilters && state.slotFilters ? state.slotFilters[i] : null;
      slots.push(randomChar(state, filterKey));
    }
  }

  const activeString = slots.filter((c) => c !== null).join('');
  return { slots, activeString, noneCount };
}

export function evaluateRoll(roll, state, options = {}) {
  const baseMult = getMultiplier(state);
  const rawMatches = [];
  let rawPoints = 0;

  for (const rule of RULES) {
    if (!state.unlockedRules.includes(rule.id)) continue;
    if (state.activeTrial === 't_high_only' && RARITY_RANK[rule.rarity] < 3) continue;
    if (rule.check(roll.activeString, roll.noneCount)) {
      const boostedPts = rule.points * getRuleRarityBoost(rule, state);
      rawMatches.push({ ...rule, boostedPts });
      rawPoints += boostedPts;
    }
  }

  const extraMatches = Math.max(0, rawMatches.length - 1);
  const comboAdd = extraMatches * (state.upgrades.comboBonus || 0) * 0.1;
  const critMult = getCritMultiplier(state);
  const allowCrit = options.allowCrit !== false;
  const isCrit = allowCrit && rawMatches.length > 0 && Math.random() < getCritChance(state);
  const bonusMult = options.bonusMult || 1;
  const finalMult = (baseMult + comboAdd) * (isCrit ? critMult : 1) * bonusMult;

  const matches = rawMatches
    .map((rule) => ({
      ...rule,
      earned: Math.round(rule.boostedPts * finalMult)
    }))
    .sort((a, b) => (RARITY_RANK[b.rarity] - RARITY_RANK[a.rarity]) || (b.earned - a.earned));

  const totalEarned = Math.round(rawPoints * finalMult);
  return { matches, totalEarned, isCrit, critMult, finalMult };
}

export function runAutobuyers(state) {
  let boughtAnything = false;

  if (state.autobuyers.autoRollUpg && state.autobuyerEnabled.autoRollUpg) {
    for (const upg of UPGRADES) {
      const level = state.upgrades[upg.id] || 0;
      if (level >= upg.maxLevel) continue;
      const cost = getUpgradeCost(upg.id, level);
      if (state.points >= cost) {
        state.points -= cost;
        state.upgrades[upg.id] = level + 1;
        if (upg.id === 'autoRoll') state.autoEnabled = true;
        boughtAnything = true;
      }
    }
  }

  if (state.autobuyers.autoMutUpg && state.autobuyerEnabled.autoMutUpg && (state.prestigeUpgrades.mutator || 0) > 0) {
    for (const upg of MUTATOR_UPGRADES) {
      const level = state.mutatorUpgrades[upg.id] || 0;
      if (level >= upg.maxLevel) continue;
      const cost = getMutatorUpgradeCost(upg.id, level);
      if (state.points >= cost) {
        state.points -= cost;
        state.mutatorUpgrades[upg.id] = level + 1;
        boughtAnything = true;
      }
    }
  }

  if (state.autobuyers.autoSynths && state.autobuyerEnabled.autoSynths && (state.prestigeUpgrades.synthesizers || 0) > 0 && state.activeTrial !== 't_no_synths') {
    for (const t of SYNTH_TIERS) {
      const bought = state.synthBought[t.id] || 0;
      const cost = getSynthCost(t.id, bought);
      if (state.points >= cost) {
        state.points -= cost;
        state.synthBought[t.id] = bought + 1;
        state.synths[t.id] = (state.synths[t.id] || 0) + 1;
        boughtAnything = true;
      }
    }
    const tickCost = getSynthTickCost(state.synthTickLevel || 0);
    if ((state.entropy || 0) >= tickCost) {
      state.entropy -= tickCost;
      state.synthTickLevel = (state.synthTickLevel || 0) + 1;
      boughtAnything = true;
    }
  }

  if (state.autobuyers.autoRules && state.autobuyerEnabled.autoRules) {
    for (const r of RULES) {
      if (r.requiresAscension) continue;
      if (state.unlockedRules.includes(r.id)) continue;
      if (r.requires && !state.unlockedRules.includes(r.requires)) continue;
      if (r.requiresRebirth && state.totalRebirths <= 0) continue;
      if (r.requiresPrestige && state.totalPrestiges <= 0) continue;
      const ptsCost = r.cost || 0;
      const rpCost = r.rpCost || 0;
      const ppCost = r.ppCost || 0;
      if (state.points >= ptsCost && state.rebirthPoints >= rpCost && state.prestigePoints >= ppCost) {
        state.points -= ptsCost;
        state.rebirthPoints -= rpCost;
        state.prestigePoints -= ppCost;
        state.unlockedRules.push(r.id);
        boughtAnything = true;
      }
    }
  }

  return boughtAnything;
}

export function startTrial(state, trialId) {
  if (!state.trialBackup) {
    state.trialBackup = {
      points: state.points,
      rebirthPoints: state.rebirthPoints,
      overclockCount: state.overclockCount,
      overclockUntil: state.overclockUntil,
      upgrades: { ...state.upgrades },
      mutatorUpgrades: { ...state.mutatorUpgrades },
      rebirthUpgrades: { ...state.rebirthUpgrades },
      unlockedRules: state.unlockedRules.slice(),
      history: state.history.slice()
    };
  }

  state.activeTrial = trialId;
  state.points = 0;
  state.rebirthPoints = 0;
  state.overclockCount = 0;
  state.overclockUntil = 0;

  const instantStart = (state.prestigeUpgrades.instantStart || 0) > 0;
  state.upgrades = {
    pointMulti: 0,
    cooldown: 0,
    revealSpeed: 0,
    voidBias: 0,
    indexBonus: 0,
    comboBonus: 0,
    luckyCrit: 0,
    autoRoll: instantStart ? 1 : 0,
    boostRare: 0,
    boostEpic: 0,
    boostHigh: 0,
    pointCompress: 0
  };
  state.mutatorUpgrades = {
    mutDiscount: 0,
    mutPayout: 0,
    mutCharges: 0,
    mutSynergy: 0
  };
  state.rebirthUpgrades = {
    rpPower: 0,
    rpGain: 0,
    headStart: 0,
    permCooldown: 0,
    keepAuto: instantStart ? 1 : 0,
    instantReveal: instantStart ? 1 : 0
  };
  state.unlockedRules = RULES
    .filter((r) => r.starter || ((r.requiresPrestige || r.requiresAscension) && state.unlockedRules.includes(r.id)))
    .map((r) => r.id);
  state.history = [];
}

export function exitTrial(state, completed = false) {
  if (completed && state.activeTrial && !state.completedTrials.includes(state.activeTrial)) {
    state.completedTrials.push(state.activeTrial);
  }
  if (state.trialBackup) {
    const b = state.trialBackup;
    state.points = b.points;
    state.rebirthPoints = b.rebirthPoints;
    state.overclockCount = b.overclockCount;
    state.overclockUntil = b.overclockUntil;
    state.upgrades = { ...b.upgrades };
    state.mutatorUpgrades = { ...b.mutatorUpgrades };
    state.rebirthUpgrades = { ...b.rebirthUpgrades };
    state.unlockedRules = b.unlockedRules.slice();
    state.history = b.history.slice();
    state.trialBackup = null;
  }
  state.activeTrial = null;
  checkMilestones(state);
}

export function checkActiveTrialCompletion(state) {
  if (!state.activeTrial) return false;
  const trial = TRIALS.find((t) => t.id === state.activeTrial);
  if (!trial) return false;
  if (state.points >= trial.goal) {
    exitTrial(state, true);
    return true;
  }
  return false;
}

export function performRebirth(state) {
  const gained = getPendingRP(state);
  if (gained <= 0) return false;

  state.rebirthPoints += gained;
  state.totalRebirths += 1;
  state.overclockCount = 0;
  state.overclockUntil = 0;

  const keepAuto = (state.rebirthUpgrades.keepAuto || 0) > 0 || (state.prestigeUpgrades.instantStart || 0) > 0;
  const hadAuto = (state.upgrades.autoRoll || 0) > 0;

  state.points = (state.rebirthUpgrades.headStart || 0) * 250;
  state.upgrades = {
    pointMulti: 0,
    cooldown: 0,
    revealSpeed: 0,
    voidBias: 0,
    indexBonus: 0,
    comboBonus: 0,
    luckyCrit: 0,
    autoRoll: keepAuto && hadAuto ? 1 : 0,
    boostRare: 0,
    boostEpic: 0,
    boostHigh: 0,
    pointCompress: 0
  };

  state.mutatorUpgrades = {
    mutDiscount: 0,
    mutPayout: 0,
    mutCharges: 0,
    mutSynergy: 0
  };

  if (!keepAuto) state.autoEnabled = false;

  state.unlockedRules = RULES
    .filter((r) => r.starter || ((r.requiresRebirth || r.requiresPrestige || r.requiresAscension) && state.unlockedRules.includes(r.id)))
    .map((r) => r.id);

  state.history = [];
  checkMilestones(state);
  return true;
}

export function performPrestige(state) {
  const gained = getPendingPP(state);
  if (gained <= 0) return false;

  state.prestigePoints += gained;
  state.totalPrestiges += 1;
  state.activeTrial = null;
  state.trialBackup = null;
  state.overclockCount = 0;
  state.overclockUntil = 0;
  state.entropy = 0;
  state.synths = [0, 0, 0, 0];
  state.synthBought = [0, 0, 0, 0];
  state.synthTickLevel = 0;

  const instantStart = (state.prestigeUpgrades.instantStart || 0) > 0;
  const keepRpRules = (state.prestigeUpgrades.keepRpRules || 0) > 0;

  state.points = 0;
  state.rebirthPoints = 0;
  state.upgrades = {
    pointMulti: 0,
    cooldown: 0,
    revealSpeed: 0,
    voidBias: 0,
    indexBonus: 0,
    comboBonus: 0,
    luckyCrit: 0,
    autoRoll: instantStart ? 1 : 0,
    boostRare: 0,
    boostEpic: 0,
    boostHigh: 0,
    pointCompress: 0
  };

  state.mutatorUpgrades = {
    mutDiscount: 0,
    mutPayout: 0,
    mutCharges: 0,
    mutSynergy: 0
  };

  state.rebirthUpgrades = {
    rpPower: 0,
    rpGain: 0,
    headStart: 0,
    permCooldown: 0,
    keepAuto: instantStart ? 1 : 0,
    instantReveal: instantStart ? 1 : 0
  };

  if (!instantStart) {
    state.autoEnabled = false;
    state.instantEnabled = false;
  }

  state.unlockedRules = RULES
    .filter((r) => {
      if (r.starter) return true;
      if ((r.requiresPrestige || r.requiresAscension) && state.unlockedRules.includes(r.id)) return true;
      if (keepRpRules && r.requiresRebirth && state.unlockedRules.includes(r.id)) return true;
      return false;
    })
    .map((r) => r.id);

  state.history = [];
  checkMilestones(state);
  return true;
}

export function performAscension(state) {
  const gained = getPendingAP(state);
  if (gained <= 0) return false;

  state.ascensionPoints += gained;
  state.totalAscensions += 1;
  state.activeTrial = null;
  state.trialBackup = null;
  state.overclockCount = 0;
  state.overclockUntil = 0;
  state.points = 0;
  state.rebirthPoints = 0;
  state.prestigePoints = 0;
  state.entropy = 0;
  state.synths = [0, 0, 0, 0];
  state.synthBought = [0, 0, 0, 0];
  state.synthTickLevel = 0;
  state.slotFilters = Array(MAX_LENGTH).fill(null);

  const keepPrestige = (state.ascensionUpgrades.keepPrestige || 0) > 0;

  state.upgrades = {
    pointMulti: 0,
    cooldown: 0,
    revealSpeed: 0,
    voidBias: 0,
    indexBonus: 0,
    comboBonus: 0,
    luckyCrit: 0,
    autoRoll: keepPrestige ? 1 : 0,
    boostRare: 0,
    boostEpic: 0,
    boostHigh: 0,
    pointCompress: 0
  };

  state.mutatorUpgrades = {
    mutDiscount: 0,
    mutPayout: 0,
    mutCharges: 0,
    mutSynergy: 0
  };

  state.rebirthUpgrades = {
    rpPower: 0,
    rpGain: 0,
    headStart: 0,
    permCooldown: 0,
    keepAuto: keepPrestige ? 1 : 0,
    instantReveal: keepPrestige ? 1 : 0
  };

  state.prestigeUpgrades = {
    prestigePower: 0,
    rpSurge: 0,
    narrowPool: 0,
    critAmp: 0,
    keepRpRules: 0,
    instantStart: 0,
    mutator: keepPrestige ? 1 : 0,
    synthesizers: keepPrestige ? 1 : 0,
    slotFilters: 0
  };

  if (!keepPrestige) {
    state.autoEnabled = false;
    state.instantEnabled = false;
  }

  state.unlockedRules = RULES
    .filter((r) => r.starter || (r.requiresAscension && state.unlockedRules.includes(r.id)))
    .map((r) => r.id);

  state.history = [];
  checkMilestones(state);
  return true;
}

export function getCompilerMaxSpecs(state) {
  if (state.totalReAscensions <= 0) return 0;
  return 1 + (state.reAscensionUpgrades.parallelCompiler || 0);
}

export function generateCompilerSpec(state) {
  const pool = COMPILER_CONDITIONS.slice();
  const picked = [];
  while (picked.length < 2 && pool.length > 0) {
    const idx = Math.floor(Math.random() * pool.length);
    const c = pool.splice(idx, 1)[0];
    if (c.id === 'no_digit' && picked.some((p) => p.id === 'has_digit' || p.id === 'two_digits')) continue;
    if ((c.id === 'has_digit' || c.id === 'two_digits') && picked.some((p) => p.id === 'no_digit')) continue;
    if (c.id === 'len_le_10' && picked.some((p) => p.id === 'len_ge_12')) continue;
    if (c.id === 'len_ge_12' && picked.some((p) => p.id === 'len_le_10')) continue;
    picked.push(c);
  }
  const baseReward = Math.floor(15 * Math.pow(2, state.reAscensionUpgrades.byteAmp || 0) * getFirewallSynergyMult(state));
  return {
    ids: picked.map((p) => p.id),
    labels: picked.map((p) => p.label),
    reward: baseReward
  };
}

export function ensureCompilerSpecs(state) {
  const max = getCompilerMaxSpecs(state);
  if (!Array.isArray(state.compilerSpecs)) state.compilerSpecs = [];
  while (state.compilerSpecs.length < max) {
    state.compilerSpecs.push(generateCompilerSpec(state));
  }
  if (state.compilerSpecs.length > max) {
    state.compilerSpecs.length = max;
  }
}

export function rerollCompilerSpecs(state) {
  state.compilerSpecs = [];
  ensureCompilerSpecs(state);
}

export function checkCompilerSpecs(state, str) {
  if (state.totalReAscensions <= 0) return 0;
  ensureCompilerSpecs(state);
  let gained = 0;
  for (let i = 0; i < state.compilerSpecs.length; i++) {
    const spec = state.compilerSpecs[i];
    const ok = spec.ids.every((id) => {
      const cond = COMPILER_CONDITIONS.find((c) => c.id === id);
      return cond ? cond.check(str) : true;
    });
    if (ok) {
      gained += spec.reward;
      state.compilerSpecs[i] = generateCompilerSpec(state);
    }
  }
  state.compiledBytes = (state.compiledBytes || 0) + gained;
  return gained;
}

export function performReAscension(state) {
  const gained = getPendingRAP(state);
  if (gained <= 0) return false;

  state.reAscensionPoints += gained;
  state.totalReAscensions += 1;
  state.compiledBytes = 0;
  state.activeTrial = null;
  state.trialBackup = null;
  state.points = 0;
  state.rebirthPoints = 0;
  state.prestigePoints = 0;
  state.ascensionPoints = 0;
  state.entropy = 0;
  state.synths = [0, 0, 0, 0];
  state.synthBought = [0, 0, 0, 0];
  state.synthTickLevel = 0;
  state.slotFilters = Array(MAX_LENGTH).fill(null);

  const keepAsc = (state.reAscensionUpgrades.eternalAscension || 0) > 0;
  if (!keepAsc) {
    state.ascensionUpgrades = {
      ascendedRules: 0,
      ascensionPower: 0,
      autobuyers: 0,
      keepPrestige: 0,
      theCrucible: 0,
      apAmplifier: 0,
      synthOverdrive: 0,
      ppCascade: 0,
      entropyExp: 0,
      passiveRp: 0
    };
  }

  state.upgrades = {
    pointMulti: 0, cooldown: 0, revealSpeed: 0, voidBias: 0,
    indexBonus: 0, comboBonus: 0, luckyCrit: 0, autoRoll: keepAsc ? 1 : 0,
    boostRare: 0, boostEpic: 0, boostHigh: 0, pointCompress: 0
  };
  state.mutatorUpgrades = { mutDiscount: 0, mutPayout: 0, mutCharges: 0, mutSynergy: 0 };
  state.rebirthUpgrades = { rpPower: 0, rpGain: 0, headStart: 0, permCooldown: 0, keepAuto: keepAsc ? 1 : 0, instantReveal: keepAsc ? 1 : 0 };
  state.prestigeUpgrades = {
    prestigePower: 0, rpSurge: 0, narrowPool: 0, critAmp: 0,
    keepRpRules: 0, instantStart: 0, mutator: keepAsc ? 1 : 0, synthesizers: keepAsc ? 1 : 0, slotFilters: 0
  };
  state.unlockedRules = RULES.filter((r) => r.starter).map((r) => r.id);
  state.history = [];
  rerollCompilerSpecs(state);
  checkMilestones(state);
  return true;
}

function buyMaxGeneric(list, getCurrency, setCurrency, levelMap, costFn, onBuy) {
  let bought = false;
  for (let guard = 0; guard < 500; guard++) {
    let best = null;
    let bestCost = Infinity;
    for (const upg of list) {
      const lvl = levelMap[upg.id] || 0;
      if (lvl >= upg.maxLevel) continue;
      const cost = costFn(upg.id, lvl);
      if (cost <= getCurrency() && cost < bestCost) {
        best = upg;
        bestCost = cost;
      }
    }
    if (!best) break;
    setCurrency(getCurrency() - bestCost);
    levelMap[best.id] = (levelMap[best.id] || 0) + 1;
    if (onBuy) onBuy(best.id);
    bought = true;
  }
  return bought;
}

export function buyMaxRollUpgrades(state) {
  return buyMaxGeneric(UPGRADES, () => state.points, (v) => { state.points = v; }, state.upgrades, getUpgradeCost, (id) => {
    if (id === 'autoRoll') state.autoEnabled = true;
  });
}

export function buyMaxMutatorUpgrades(state) {
  return buyMaxGeneric(MUTATOR_UPGRADES, () => state.points, (v) => { state.points = v; }, state.mutatorUpgrades, getMutatorUpgradeCost);
}

export function buyMaxRebirthUpgrades(state) {
  return buyMaxGeneric(REBIRTH_UPGRADES, () => state.rebirthPoints, (v) => { state.rebirthPoints = v; }, state.rebirthUpgrades, getRebirthUpgradeCost, (id) => {
    if (id === 'instantReveal') state.instantEnabled = true;
  });
}

export function buyMaxPrestigeUpgrades(state) {
  return buyMaxGeneric(PRESTIGE_UPGRADES, () => state.prestigePoints, (v) => { state.prestigePoints = v; }, state.prestigeUpgrades, getPrestigeUpgradeCost, (id) => {
    if (id === 'instantStart') {
      state.upgrades.autoRoll = 1;
      state.rebirthUpgrades.keepAuto = 1;
      state.rebirthUpgrades.instantReveal = 1;
      state.autoEnabled = true;
    }
  });
}

export function buyMaxAscensionUpgrades(state) {
  return buyMaxGeneric(ASCENSION_UPGRADES, () => state.ascensionPoints, (v) => { state.ascensionPoints = v; }, state.ascensionUpgrades, getAscensionUpgradeCost);
}

export function buyMaxReAscensionUpgrades(state) {
  return buyMaxGeneric(REASCENSION_UPGRADES, () => state.reAscensionPoints, (v) => { state.reAscensionPoints = v; }, state.reAscensionUpgrades, getReAscensionUpgradeCost);
}

export function buyMaxSynths(state) {
  if (state.activeTrial === 't_no_synths') return false;
  let bought = false;
  for (let guard = 0; guard < 200; guard++) {
    let picked = -1;
    let bestCost = Infinity;
    for (const t of SYNTH_TIERS) {
      const cost = getSynthCost(t.id, state.synthBought[t.id] || 0);
      if (cost <= state.points && cost < bestCost) {
        picked = t.id;
        bestCost = cost;
      }
    }
    if (picked === -1) break;
    state.points -= bestCost;
    state.synthBought[picked] = (state.synthBought[picked] || 0) + 1;
    state.synths[picked] = (state.synths[picked] || 0) + 1;
    bought = true;
  }
  while ((state.entropy || 0) >= getSynthTickCost(state.synthTickLevel || 0)) {
    state.entropy -= getSynthTickCost(state.synthTickLevel || 0);
    state.synthTickLevel = (state.synthTickLevel || 0) + 1;
    bought = true;
  }
  return bought;
}

export function getFirewallUpgradeCost(upgradeId, level) {
  const upg = FIREWALL_UPGRADES.find((u) => u.id === upgradeId);
  if (!upg) return Infinity;
  return Math.floor(upg.baseCost * Math.pow(upg.costScale, level));
}

export function getFirewallMaxHp(state) {
  return 100 + (state.firewallUpgrades.maxHp || 0) * 30;
}

export function getFirewallEnemyStats(stage) {
  const s = Math.max(1, stage || 1);
  return {
    hp: Math.floor(40 * Math.pow(1.65, s - 1)),
    atk: Math.floor(12 * Math.pow(1.45, s - 1)),
    def: Math.floor(4 * Math.pow(1.4, s - 1)),
    fpReward: Math.floor(10 * Math.pow(1.8, s - 1))
  };
}

export function getFirewallSynergyMult(state) {
  return 1 + Math.max(0, (state.firewallMaxStage || 1) - 1) * 0.5;
}

export function startFirewallStage(state, stageNum) {
  const clamped = Math.max(1, Math.min(state.firewallMaxStage || 1, stageNum));
  state.firewallStage = clamped;
  state.firewallWinsOnStage = 0;
  state.firewallPlayerHp = getFirewallMaxHp(state);
  state.firewallEnemyHp = getFirewallEnemyStats(clamped).hp;
}

export function executeFirewallStrike(state) {
  let str = '';
  for (let i = 0; i < MAX_LENGTH; i++) {
    str += CHARSET[Math.floor(Math.random() * CHARSET.length)];
  }

  let rawAtk = 0;
  let rawDef = 0;
  let matchCount = 0;

  for (const rule of RULES) {
    if (!state.unlockedRules.includes(rule.id)) continue;
    if (rule.check(str, 0)) {
      const rank = RARITY_RANK[rule.rarity] || 1;
      rawAtk += rank * 6;
      rawDef += rank * 3;
      matchCount += 1;
    }
  }

  const atk = Math.floor((10 + (state.firewallUpgrades.baseAtk || 0) * 5 + rawAtk) * (1 + (state.firewallUpgrades.atkMult || 0) * 0.25));
  const def = Math.floor((2 + (state.firewallUpgrades.baseDef || 0) * 3 + rawDef) * (1 + (state.firewallUpgrades.defMult || 0) * 0.25));
  const enemy = getFirewallEnemyStats(state.firewallStage);
  const dmgToEnemy = Math.max(1, atk - enemy.def);

  state.firewallEnemyHp -= dmgToEnemy;

  if (state.firewallEnemyHp <= 0) {
    state.firewallPoints += enemy.fpReward;
    state.firewallWinsOnStage += 1;
    state.firewallEnemyHp = enemy.hp;

    if (state.firewallWinsOnStage >= 5) {
      let unlockedNew = false;
      if (state.firewallStage === state.firewallMaxStage) {
        state.firewallMaxStage += 1;
        unlockedNew = true;
      }
      state.firewallWinsOnStage = 0;
      state.firewallPlayerHp = getFirewallMaxHp(state);
      return {
        str,
        stageCleared: true,
        log: `matched ${matchCount} rules (ATK ${atk} / DEF ${def}) -> dealt ${dmgToEnemy}. STAGE ${state.firewallStage} CLEARED! +${enemy.fpReward} FP.${unlockedNew ? ` stage ${state.firewallMaxStage} unlocked!` : ''}`
      };
    }

    return {
      str,
      stageCleared: false,
      log: `matched ${matchCount} rules (ATK ${atk} / DEF ${def}) -> dealt ${dmgToEnemy}. enemy defeated! +${enemy.fpReward} FP (${state.firewallWinsOnStage}/5).`
    };
  }

  const dmgToPlayer = Math.max(0, enemy.atk - def);
  state.firewallPlayerHp -= dmgToPlayer;

  if (state.firewallPlayerHp <= 0) {
    startFirewallStage(state, state.firewallStage);
    return {
      str,
      stageCleared: false,
      log: `matched ${matchCount} rules (ATK ${atk} / DEF ${def}) -> dealt ${dmgToEnemy}, took ${dmgToPlayer}. defeated! stage ${state.firewallStage} reset & HP restored.`
    };
  }

  return {
    str,
    stageCleared: false,
    log: `matched ${matchCount} rules (ATK ${atk} / DEF ${def}) -> dealt ${dmgToEnemy}, took ${dmgToPlayer} dmg.`
  };
}

export function buyMaxFirewallUpgrades(state) {
  return buyMaxGeneric(
    FIREWALL_UPGRADES,
    () => state.firewallPoints,
    (v) => { state.firewallPoints = v; },
    state.firewallUpgrades,
    getFirewallUpgradeCost,
    (id) => { if (id === 'maxHp') state.firewallPlayerHp += 30; }
  );
}

export function getPassiveRPPerSec(state) {
  const lvl = state.ascensionUpgrades.passiveRp || 0;
  if (lvl <= 0) return 0;
  return getPendingRP(state) * (lvl * 0.02);
}

export function tickPassiveRP(state, dtSec) {
  const rate = getPassiveRPPerSec(state);
  if (rate <= 0 || dtSec <= 0) return 0;
  const gain = rate * dtSec;
  state.rebirthPoints += gain;
  return gain;
}

export function processOfflineProgress(state) {
  const now = Date.now();
  const last = state.lastSaveTime || now;
  const elapsedSec = Math.min(86400, Math.floor((now - last) / 1000));
  if (elapsedSec < 10) return null;

  const startPts = state.points;
  const startEnt = state.entropy || 0;
  const startRp = state.rebirthPoints;

  if (state.upgrades.autoRoll > 0 && state.autoEnabled) {
    const cdMs = getCooldownMs(state);
    const estRolls = Math.floor((elapsedSec * 1000) / cdMs);
    const avgPerRoll = Math.max(getMultiplier(state) * 18, state.bestRoll * 0.12);
    const ptsGain = Math.floor(estRolls * avgPerRoll * 0.5);
    state.points += ptsGain;
    state.totalPointsEarned += ptsGain;
  }

  if ((state.prestigeUpgrades.synthesizers || 0) > 0 && state.activeTrial !== 't_no_synths') {
    const steps = 10;
    const dt = elapsedSec / steps;
    for (let i = 0; i < steps; i++) {
      tickSynths(state, dt);
    }
  }

  tickPassiveRP(state, elapsedSec);
  state.lastSaveTime = now;

  const ptsGained = state.points - startPts;
  const entropyGained = (state.entropy || 0) - startEnt;
  const rpGained = state.rebirthPoints - startRp;

  if (ptsGained <= 0 && entropyGained <= 0 && rpGained <= 0) return null;
  return { elapsedSec, ptsGained, entropyGained, rpGained };
}
