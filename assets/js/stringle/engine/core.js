import { D } from '../bignum.js';
import { pickR1BiasedChar } from './rift.js';
import {
  ASCENSION_UPGRADES,
  CHARSET,
  MAX_LENGTH,
  MILESTONES,
  MIN_LENGTH,
  MUTATOR_UPGRADES,
  PRESTIGE_UPGRADES,
  RARITY_RANK,
  REASCENSION_UPGRADES,
  REBIRTH_UPGRADES,
  RULES,
  SLOT_FILTERS,
  SYNTH_TIERS,
  UPGRADES
} from '../data.js';
import { formatMult } from '../format.js';
import { getEntropyBoost, getSynthCost, getSynthTickCost } from './mechanics.js';
import { getMatrixFoldBonus, getRuleOverdriveMult } from './matrix.js';
import { getCosmicScaleMult, hasLoomThread } from './transcendence.js';
import { getDilatedTimeExp } from './singularity.js';
import { getPlasmaGlobalExp, getPlasmaPointMult } from './fusion.js';

export function clampNum(v) {
  const d = D(v);
  return d.lt(0) ? D(0) : d;
}

export function getUpgradeCost(upgradeId, level) {
  const upg = UPGRADES.find((u) => u.id === upgradeId);
  if (!upg) return D(1, 1e15);
  return D(upg.baseCost).mul(D(upg.costScale).pow(level)).floor();
}

export function getMutatorUpgradeCost(upgradeId, level) {
  const upg = MUTATOR_UPGRADES.find((u) => u.id === upgradeId);
  if (!upg) return D(1, 1e15);
  return D(upg.baseCost).mul(D(upg.costScale).pow(level)).floor();
}

export function getRebirthUpgradeCost(upgradeId, level) {
  const upg = REBIRTH_UPGRADES.find((u) => u.id === upgradeId);
  if (!upg) return D(1, 1e15);
  return D(upg.baseCost).mul(D(upg.costScale).pow(level)).floor();
}

export function getPrestigeUpgradeCost(upgradeId, level) {
  const upg = PRESTIGE_UPGRADES.find((u) => u.id === upgradeId);
  if (!upg) return D(1, 1e15);
  return D(upg.baseCost).mul(D(upg.costScale).pow(level)).floor();
}

export function getAscensionUpgradeCost(upgradeId, level) {
  const upg = ASCENSION_UPGRADES.find((u) => u.id === upgradeId);
  if (!upg) return D(1, 1e15);
  return D(upg.baseCost).mul(D(upg.costScale).pow(level)).floor();
}

export function getReAscensionUpgradeCost(upgradeId, level) {
  const upg = REASCENSION_UPGRADES.find((u) => u.id === upgradeId);
  if (!upg) return D(1, 1e15);
  return D(upg.baseCost).mul(D(upg.costScale).pow(level)).floor();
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

export function getOverclockCost(state) {
  return D(500000).mul(D(2.5).pow(state.overclockCount || 0)).floor();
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
  return Math.pow(0.85, getActiveFilterCount(state));
}

export function getMutationMultiplier(state) {
  const c = state.mutationCharges || 0;
  if (c <= 0) return D(1);
  return D(c).pow(0.55).mul(0.2).add(1);
}

export function getTrialPointMultiplier(state) {
  let mult = 1;
  if (state.completedTrials.includes('t_no_void')) mult *= 3;
  if (state.completedTrials.includes('t_high_only')) mult *= 5;
  return mult;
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
    if (state.completedMilestones.includes(m.id)) sum += m.bonus;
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

export function getRpPointSynergy(state) {
  const lvl = state.rebirthUpgrades.rpPointSynergy || 0;
  const rp = D(state.rebirthPoints || 0);
  if (lvl <= 0 || rp.lte(0)) return D(1);
  return D(rp.add(1).log10()).pow(1.8).mul(0.5 * lvl).add(1);
}

export function getPpRpSynergy(state) {
  const lvl = state.prestigeUpgrades.ppRpSynergy || 0;
  const pp = D(state.prestigePoints || 0);
  if (lvl <= 0 || pp.lte(0)) return D(1);
  return D(pp.add(1).log10()).pow(1.6).mul(0.5 * lvl).add(1);
}

export function getApPpSynergy(state) {
  const lvl = state.ascensionUpgrades.apPpSynergy || 0;
  const ap = D(state.ascensionPoints || 0);
  if (lvl <= 0 || ap.lte(0)) return D(1);
  return D(ap.add(1).log10()).pow(1.5).mul(0.6 * lvl).add(1);
}

export function getRapApSynergy(state) {
  const lvl = state.reAscensionUpgrades.rapApSynergy || 0;
  const rap = D(state.reAscensionPoints || 0);
  if (lvl <= 0 || rap.lte(0)) return D(1);
  return D(rap.add(1).log10()).pow(1.5).mul(0.8 * lvl).add(1);
}

export function getAPMultiplier(state) {
  let mult = D(1);
  if (state.completedTrials.includes('t_no_filters')) mult = mult.mul(2);
  if (state.completedTrials.includes('t_high_only')) mult = mult.mul(1.5);
  mult = mult.mul(D(2.5).pow(state.ascensionUpgrades.apAmplifier || 0));
  mult = mult.mul(D(5).pow(state.reAscensionUpgrades.rapApSurge || 0));
  mult = mult.mul(getRapApSynergy(state));
  mult = mult.mul(getCosmicScaleMult(state));
  if (hasLoomThread(state, 'entropy')) mult = mult.mul(25);
  return mult;
}

export function getRPMultiplier(state) {
  const rbMult = 1 + (state.rebirthUpgrades.rpGain || 0) * 0.25;
  const ppMult = 1 + (state.prestigeUpgrades.rpSurge || 0) * 0.5;
  const compMult = 1 + (state.upgrades.pointCompress || 0) * 0.15;
  return D(rbMult * ppMult * compMult)
    .mul(getPpRpSynergy(state))
    .mul(getCosmicScaleMult(state))
    .mul(hasLoomThread(state, 'gilded') ? 25 : 1);
}

export function getPPMultiplier(state) {
  return D(3).pow(state.ascensionUpgrades.ppCascade || 0)
    .mul(getApPpSynergy(state))
    .mul(getCosmicScaleMult(state))
    .mul(hasLoomThread(state, 'gilded') ? 25 : 1);
}

export function getMultiplierBreakdown(state) {
  const pointBonus = (state.upgrades.pointMulti || 0) * 0.25;
  const discovered = getDiscoveredCount(state);
  const indexBonus = (state.upgrades.indexBonus || 0) * discovered * 0.05;
  const milestoneBonus = getMilestoneBonus(state);
  const rpBonus = (state.rebirthUpgrades.rpPower || 0) * 1.0;
  const additive = D(1 + pointBonus + indexBonus + milestoneBonus + rpBonus);
  const prestigeMult = D(1.5).pow(state.prestigeUpgrades.prestigePower || 0);
  const ascensionMult = D(2.5).pow(state.ascensionUpgrades.ascensionPower || 0);
  const mutMult = getMutationMultiplier(state);
  const entropyMult = getEntropyBoost(state);
  const trialMult = getTrialPointMultiplier(state);
  const filterMult = getFilterMultiplier(state);
  const ocMult = isOverclockActive(state) ? 2 : 1;
  const rpSyn = getRpPointSynergy(state);

  const rawTotal = additive
    .mul(prestigeMult)
    .mul(ascensionMult)
    .mul(mutMult)
    .mul(entropyMult)
    .mul(trialMult)
    .mul(filterMult)
    .mul(ocMult)
    .mul(rpSyn)
    .mul(getCosmicScaleMult(state))
    .mul(getPlasmaPointMult(state))
    .mul(hasLoomThread(state, 'gilded') ? 25 : 1);

  const matrixFold = getMatrixFoldBonus(state);
  const dtExp = getDilatedTimeExp(state);
  const foldExp = (1 + (state.reAscensionUpgrades.realityFold || 0) * 0.08 + matrixFold) * dtExp * getPlasmaGlobalExp(state);
  let total = rawTotal.pow(foldExp);
  if (state.isDilated) {
    total = total.pow(0.55);
  }
  const softcapThreshold = D(1, 120);
  const softcapped = total.gt(softcapThreshold);
  if (softcapped) {
    total = softcapThreshold.mul(total.div(softcapThreshold).pow(0.35));
  }

  const sources = [
    { label: 'base', value: '1.00x' },
    { label: `more points (lvl ${state.upgrades.pointMulti || 0})`, value: `+${pointBonus.toFixed(2)}x` },
    { label: `index mastery (lvl ${state.upgrades.indexBonus || 0} × ${discovered} rules)`, value: `+${indexBonus.toFixed(2)}x` },
    { label: `milestones (${state.completedMilestones.length}/${MILESTONES.length})`, value: `+${milestoneBonus.toFixed(2)}x` }
  ];

  if (state.totalRebirths > 0 || rpBonus > 0) {
    sources.push({ label: `rebirth power (lvl ${state.rebirthUpgrades.rpPower || 0})`, value: `+${rpBonus.toFixed(2)}x` });
  }
  if (rpSyn.gt(1)) {
    sources.push({ label: 'rebirth resonance (RP → pts)', value: `×${formatMult(rpSyn)}` });
  }
  if (state.totalPrestiges > 0 || (state.prestigeUpgrades.prestigePower || 0) > 0) {
    sources.push({ label: `prestige power (lvl ${state.prestigeUpgrades.prestigePower || 0})`, value: `×${formatMult(prestigeMult)}` });
  }
  if (state.totalAscensions > 0 || (state.ascensionUpgrades.ascensionPower || 0) > 0) {
    sources.push({ label: `ascension power (lvl ${state.ascensionUpgrades.ascensionPower || 0})`, value: `×${formatMult(ascensionMult)}` });
  }
  if ((state.mutationCharges || 0) > 0) {
    sources.push({ label: `mutation charges (${state.mutationCharges})`, value: `×${formatMult(mutMult)}` });
  }
  if (entropyMult.gt(1)) {
    sources.push({ label: 'synth entropy boost', value: `×${formatMult(entropyMult)}` });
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
    sources.push({ label: `reality fold (lvl ${state.reAscensionUpgrades.realityFold || 0}${matrixFold > 0 ? ` + matrix +${matrixFold.toFixed(3)}` : ''})`, value: `^${foldExp.toFixed(3)}` });
  }
  if (softcapped) {
    sources.push({ label: 'softcap (>1e120)', value: '^0.35' });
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
  const sfFactor = Math.pow(0.85, state.sfUpgrades?.sfCooldown || 0);
  const ocFactor = isOverclockActive(state) ? 0.5 : 1;
  return Math.max(90, Math.floor(2000 * permFactor * basicFactor * sfFactor * ocFactor));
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
      slots.push((state.reincarnations || 0) > 0 && !filterKey ? pickR1BiasedChar(state) : randomChar(state, filterKey));
    }
  }

  return { slots, activeString: slots.filter((c) => c !== null).join(''), noneCount };
}

export function evaluateRoll(roll, state, options = {}) {
  const baseMult = getMultiplier(state);
  const rawMatches = [];
  let rawPoints = D(0);

  for (const rule of RULES) {
    if (!state.unlockedRules.includes(rule.id)) continue;
    if (state.activeTrial === 't_high_only' && RARITY_RANK[rule.rarity] < 3) continue;
    if (rule.check(roll.activeString, roll.noneCount)) {
      const boostedPts = D(rule.points).mul(getRuleRarityBoost(rule, state)).mul(getRuleOverdriveMult(rule.id, state));
      rawMatches.push({ ...rule, boostedPts });
      rawPoints = rawPoints.add(boostedPts);
    }
  }

  const extraMatches = Math.max(0, rawMatches.length - 1);
  const comboAdd = extraMatches * (state.upgrades.comboBonus || 0) * 0.1;
  const critMult = getCritMultiplier(state);
  const allowCrit = options.allowCrit !== false;
  const isCrit = allowCrit && rawMatches.length > 0 && Math.random() < getCritChance(state);
  const bonusMult = options.bonusMult || 1;
  const finalMult = baseMult.add(comboAdd).mul(isCrit ? critMult : 1).mul(bonusMult);

  const matches = rawMatches
    .map((rule) => ({ ...rule, earned: rule.boostedPts.mul(finalMult).round() }))
    .sort((a, b) => (RARITY_RANK[b.rarity] - RARITY_RANK[a.rarity]) || b.earned.cmp(a.earned));

  return { matches, totalEarned: rawPoints.mul(finalMult).round(), isCrit, critMult, finalMult };
}

function buyMaxGeneric(list, getCurrency, setCurrency, levelMap, costFn, onBuy) {
  let bought = false;
  for (let guard = 0; guard < 500; guard++) {
    let best = null;
    let bestCost = null;
    const curr = D(getCurrency());
    for (const upg of list) {
      const lvl = levelMap[upg.id] || 0;
      if (lvl >= upg.maxLevel) continue;
      const cost = costFn(upg.id, lvl);
      if (curr.gte(cost) && (!bestCost || cost.lt(bestCost))) {
        best = upg;
        bestCost = cost;
      }
    }
    if (!best) break;
    setCurrency(curr.sub(bestCost));
    levelMap[best.id] = (levelMap[best.id] || 0) + 1;
    if (onBuy) onBuy(best.id);
    bought = true;
  }
  return bought;
}

export function buyMaxRollUpgrades(state) {
  const hasInstant = (state.rebirthUpgrades?.instantReveal || 0) > 0;
  const list = hasInstant ? UPGRADES.filter((u) => u.id !== 'revealSpeed') : UPGRADES;
  return buyMaxGeneric(list, () => state.points, (v) => { state.points = v; }, state.upgrades, getUpgradeCost, (id) => {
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

export function isItemAutoOn(state, key) {
  return !(state.autoItemDisabled && state.autoItemDisabled[key]);
}

export function toggleItemAuto(state, key) {
  if (!state.autoItemDisabled) state.autoItemDisabled = {};
  state.autoItemDisabled[key] = !state.autoItemDisabled[key];
}

export function setCategoryAuto(state, keys, enabled) {
  if (!state.autoItemDisabled) state.autoItemDisabled = {};
  for (const k of keys) {
    state.autoItemDisabled[k] = !enabled;
  }
}

export function runAutobuyers(state) {
  let bought = false;
  const has = (id) => Boolean(state.autobuyers && state.autobuyers[id]);
  const ruleOn = (id) => has(id) && (!state.autobuyerEnabled || state.autobuyerEnabled[id] !== false);
  const itemOn = (catId, key) => has(catId) && isItemAutoOn(state, key);

  const buyRulesByTier = (filterFn) => {
    let boughtRule = true;
    while (boughtRule) {
      boughtRule = false;
      for (const r of RULES) {
        if (state.unlockedRules.includes(r.id)) continue;
        if (r.requires && !state.unlockedRules.includes(r.requires)) continue;
        if (!filterFn(r)) continue;
        const pts = D(r.cost || 0);
        const rp = D(r.rpCost || 0);
        const pp = D(r.ppCost || 0);
        const ap = D(r.apCost || 0);
        if (D(state.points).gte(pts) && D(state.rebirthPoints).gte(rp) && D(state.prestigePoints).gte(pp) && D(state.ascensionPoints).gte(ap)) {
          state.points = D(state.points).sub(pts);
          state.rebirthPoints = D(state.rebirthPoints).sub(rp);
          state.prestigePoints = D(state.prestigePoints).sub(pp);
          state.ascensionPoints = D(state.ascensionPoints).sub(ap);
          state.unlockedRules.push(r.id);
          bought = true;
          boughtRule = true;
        }
      }
    }
  };

  if (ruleOn('autoPtRules')) buyRulesByTier((r) => !r.requiresRebirth && !r.requiresPrestige && !r.requiresAscension);
  if (ruleOn('autoRpRules') && (state.totalRebirths > 0 || D(state.rebirthPoints).gt(0))) buyRulesByTier((r) => r.requiresRebirth);
  if (ruleOn('autoPpRules') && (state.totalPrestiges > 0 || D(state.prestigePoints).gt(0))) buyRulesByTier((r) => r.requiresPrestige);
  if (ruleOn('autoApRules') && (state.ascensionUpgrades.ascendedRules || 0) > 0) buyRulesByTier((r) => r.requiresAscension);

  if (has('autoRollUpg')) {
    const hasInstant = (state.rebirthUpgrades?.instantReveal || 0) > 0;
    for (const upg of UPGRADES) {
      if (hasInstant && upg.id === 'revealSpeed') continue;
      if (!itemOn('autoRollUpg', `roll:${upg.id}`)) continue;
      const lvl = state.upgrades[upg.id] || 0;
      if (lvl >= upg.maxLevel) continue;
      const cost = getUpgradeCost(upg.id, lvl);
      if (D(state.points).gte(cost)) {
        state.points = D(state.points).sub(cost);
        state.upgrades[upg.id] = lvl + 1;
        if (upg.id === 'autoRoll') state.autoEnabled = true;
        bought = true;
      }
    }
  }

  if (has('autoRpUpg') && (state.totalRebirths > 0 || D(state.rebirthPoints).gt(0))) {
    for (const upg of REBIRTH_UPGRADES) {
      if (!itemOn('autoRpUpg', `rp:${upg.id}`)) continue;
      const lvl = state.rebirthUpgrades[upg.id] || 0;
      if (lvl >= upg.maxLevel) continue;
      const cost = getRebirthUpgradeCost(upg.id, lvl);
      if (D(state.rebirthPoints).gte(cost)) {
        state.rebirthPoints = D(state.rebirthPoints).sub(cost);
        state.rebirthUpgrades[upg.id] = lvl + 1;
        if (upg.id === 'instantReveal') state.instantEnabled = true;
        bought = true;
      }
    }
  }

  if (has('autoMutUpg') && (state.prestigeUpgrades.mutator || 0) > 0) {
    for (const upg of MUTATOR_UPGRADES) {
      if (!itemOn('autoMutUpg', `mut:${upg.id}`)) continue;
      const lvl = state.mutatorUpgrades[upg.id] || 0;
      if (lvl >= upg.maxLevel) continue;
      const cost = getMutatorUpgradeCost(upg.id, lvl);
      if (D(state.points).gte(cost)) {
        state.points = D(state.points).sub(cost);
        state.mutatorUpgrades[upg.id] = lvl + 1;
        bought = true;
      }
    }
  }

  if (has('autoSynths') && (state.prestigeUpgrades.synthesizers || 0) > 0 && state.activeTrial !== 't_no_synths') {
    for (const t of SYNTH_TIERS) {
      if (!itemOn('autoSynths', `synth:${t.id}`)) continue;
      const b = state.synthBought[t.id] || 0;
      const cost = getSynthCost(t.id, b);
      if (D(state.points).gte(cost)) {
        state.points = D(state.points).sub(cost);
        state.synthBought[t.id] = b + 1;
        state.synths[t.id] = D(state.synths[t.id] || 0).add(1);
        bought = true;
      }
    }
    if (itemOn('autoSynths', 'synth:tick')) {
      const tickCost = getSynthTickCost(state.synthTickLevel || 0);
      if (D(state.entropy || 0).gte(tickCost)) {
        state.entropy = D(state.entropy || 0).sub(tickCost);
        state.synthTickLevel = (state.synthTickLevel || 0) + 1;
        bought = true;
      }
    }
  }

  if (has('autoPpUpg') && (state.totalPrestiges > 0 || D(state.prestigePoints).gt(0))) {
    for (const upg of PRESTIGE_UPGRADES) {
      if (!itemOn('autoPpUpg', `pp:${upg.id}`)) continue;
      const lvl = state.prestigeUpgrades[upg.id] || 0;
      if (lvl >= upg.maxLevel) continue;
      const cost = getPrestigeUpgradeCost(upg.id, lvl);
      if (D(state.prestigePoints).gte(cost)) {
        state.prestigePoints = D(state.prestigePoints).sub(cost);
        state.prestigeUpgrades[upg.id] = lvl + 1;
        if (upg.id === 'instantStart') {
          state.upgrades.autoRoll = 1;
          state.rebirthUpgrades.keepAuto = 1;
          state.rebirthUpgrades.instantReveal = 1;
          state.autoEnabled = true;
        }
        bought = true;
      }
    }
  }

  if (has('autoApUpg') && (state.totalAscensions > 0 || D(state.ascensionPoints).gt(0))) {
    for (const upg of ASCENSION_UPGRADES) {
      if (!itemOn('autoApUpg', `ap:${upg.id}`)) continue;
      const lvl = state.ascensionUpgrades[upg.id] || 0;
      if (lvl >= upg.maxLevel) continue;
      const cost = getAscensionUpgradeCost(upg.id, lvl);
      if (D(state.ascensionPoints).gte(cost)) {
        state.ascensionPoints = D(state.ascensionPoints).sub(cost);
        state.ascensionUpgrades[upg.id] = lvl + 1;
        bought = true;
      }
    }
  }

  return bought;
}
