import { D } from '../bignum.js';
import {
  ASCENSION_ENTROPY_REQ,
  ASCENSION_POINTS_REQ,
  ASCENSION_PP_REQ,
  MAX_LENGTH,
  PRESTIGE_THRESHOLD,
  REASCENSION_AP_REQ,
  REASCENSION_CB_REQ,
  REBIRTH_THRESHOLD,
  RULES,
  TRIALS
} from '../data.js';
import {
  checkMilestones,
  getAPMultiplier,
  getCooldownMs,
  getMultiplier,
  getPPMultiplier,
  getRPMultiplier
} from './core.js';
import { getFirewallRapMult, getFirewallSynergyMult } from './firewall.js';
import { rerollCompilerSpecs, tickSynths } from './mechanics.js';
import { getFluxCbMult } from './research.js';
import { getCosmicScaleMult, hasLoomThread } from './transcendence.js';

export function getPendingRP(state) {
  const pts = D(state.pointsThisRebirth || 0);
  if (pts.lt(REBIRTH_THRESHOLD)) return D(0);
  return pts.div(REBIRTH_THRESHOLD).sqrt().mul(getRPMultiplier(state)).floor();
}

export function getNextRPRequirement(state) {
  const current = getPendingRP(state);
  const mult = getRPMultiplier(state);
  const nextRaw = current.add(1).div(mult);
  return nextRaw.mul(nextRaw).mul(REBIRTH_THRESHOLD).ceil();
}

export function getPendingPP(state) {
  const rp = D(state.rebirthPoints);
  if (rp.lt(PRESTIGE_THRESHOLD)) return D(0);
  return rp.div(PRESTIGE_THRESHOLD).sqrt().mul(getPPMultiplier(state)).floor();
}

export function getNextPPRequirement(state) {
  const current = getPendingPP(state);
  const mult = getPPMultiplier(state);
  const nextRaw = current.add(1).div(mult);
  return nextRaw.mul(nextRaw).mul(PRESTIGE_THRESHOLD).ceil();
}

export function getPendingAP(state) {
  const pts = D(state.points);
  const ent = D(state.entropy);
  const pp = D(state.prestigePoints);
  if (pts.lt(ASCENSION_POINTS_REQ) || ent.lt(ASCENSION_ENTROPY_REQ) || pp.lt(ASCENSION_PP_REQ)) {
    return D(0);
  }
  const pLog = Math.max(0, pts.div(ASCENSION_POINTS_REQ).log10());
  const eLog = Math.max(0, ent.div(ASCENSION_ENTROPY_REQ).log10());
  const ppLog = Math.max(0, pp.div(ASCENSION_PP_REQ).log10());
  const minLog = Math.min(pLog, eLog, ppLog);
  const cap = minLog * 1.5 + 3;
  const pCapped = Math.min(pLog, cap);
  const eCapped = Math.min(eLog, cap);
  const ppCapped = Math.min(ppLog, cap);
  const combinedExp = pCapped * 0.25 + eCapped * 0.2 + ppCapped * 0.55;
  const base = D(10).pow(combinedExp);
  const res = base.mul(getAPMultiplier(state)).floor();
  return res.lt(1) ? D(1) : res;
}

export function getPendingRAP(state) {
  if (state.totalReAscensions === 0) {
    const ap = D(state.ascensionPoints);
    if (ap.lt(REASCENSION_AP_REQ)) return D(0);
    const res = ap.div(REASCENSION_AP_REQ).pow(0.25).floor();
    return res.lt(1) ? D(1) : res;
  }
  const cb = D(state.compiledBytes || 0);
  if (cb.lt(REASCENSION_CB_REQ)) return D(0);
  return cb.div(REASCENSION_CB_REQ)
    .pow(0.75)
    .mul(getFirewallSynergyMult(state))
    .mul(getFirewallRapMult(state))
    .mul(getFluxCbMult(state))
    .mul(getCosmicScaleMult(state))
    .mul(hasLoomThread(state, 'byte') ? 10 : 1)
    .floor();
}

export function startTrial(state, trialId) {
  if (!state.trialBackup) {
    state.trialBackup = {
      points: D(state.points),
      pointsThisRebirth: D(state.pointsThisRebirth || 0),
      rebirthPoints: D(state.rebirthPoints),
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
  state.points = D(0);
  state.pointsThisRebirth = D(0);
  state.rebirthPoints = D(0);
  state.overclockCount = 0;
  state.overclockUntil = 0;

  const instantStart = (state.prestigeUpgrades.instantStart || 0) > 0;
  state.upgrades = {
    pointMulti: 0, cooldown: 0, revealSpeed: 0, voidBias: 0,
    indexBonus: 0, comboBonus: 0, luckyCrit: 0, autoRoll: instantStart ? 1 : 0,
    boostRare: 0, boostEpic: 0, boostHigh: 0, pointCompress: 0
  };
  state.mutatorUpgrades = { mutDiscount: 0, mutPayout: 0, mutCharges: 0, mutSynergy: 0 };
  state.rebirthUpgrades = {
    rpPower: 0, rpGain: 0, headStart: 0, permCooldown: 0,
    keepAuto: instantStart ? 1 : 0, instantReveal: instantStart ? 1 : 0, rpPointSynergy: 0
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
    state.points = D(b.points);
    state.pointsThisRebirth = D(b.pointsThisRebirth || b.points);
    state.rebirthPoints = D(b.rebirthPoints);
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
  if (D(state.points).gte(trial.goal)) {
    exitTrial(state, true);
    return true;
  }
  return false;
}

export function performRebirth(state) {
  const gained = getPendingRP(state);
  if (gained.lte(0)) return false;

  state.rebirthPoints = D(state.rebirthPoints).add(gained);
  state.totalRebirths += 1;
  state.overclockCount = 0;
  state.overclockUntil = 0;

  const keepAuto = (state.rebirthUpgrades.keepAuto || 0) > 0 || (state.prestigeUpgrades.instantStart || 0) > 0;
  const hadAuto = (state.upgrades.autoRoll || 0) > 0;

  state.points = D((state.rebirthUpgrades.headStart || 0) * 250);
  state.pointsThisRebirth = D(0);
  state.upgrades = {
    pointMulti: 0, cooldown: 0, revealSpeed: 0, voidBias: 0,
    indexBonus: 0, comboBonus: 0, luckyCrit: 0, autoRoll: keepAuto && hadAuto ? 1 : 0,
    boostRare: 0, boostEpic: 0, boostHigh: 0, pointCompress: 0
  };
  state.mutatorUpgrades = { mutDiscount: 0, mutPayout: 0, mutCharges: 0, mutSynergy: 0 };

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
  if (gained.lte(0)) return false;

  state.prestigePoints = D(state.prestigePoints).add(gained);
  state.totalPrestiges += 1;
  state.activeTrial = null;
  state.trialBackup = null;
  state.overclockCount = 0;
  state.overclockUntil = 0;
  state.entropy = D(0);
  state.synths = [D(0), D(0), D(0), D(0)];
  state.synthBought = [0, 0, 0, 0];
  state.synthTickLevel = 0;

  const instantStart = (state.prestigeUpgrades.instantStart || 0) > 0;
  const keepRpRules = (state.prestigeUpgrades.keepRpRules || 0) > 0;

  state.points = D(0);
  state.pointsThisRebirth = D(0);
  state.rebirthPoints = D(0);
  state.upgrades = {
    pointMulti: 0, cooldown: 0, revealSpeed: 0, voidBias: 0,
    indexBonus: 0, comboBonus: 0, luckyCrit: 0, autoRoll: instantStart ? 1 : 0,
    boostRare: 0, boostEpic: 0, boostHigh: 0, pointCompress: 0
  };
  state.mutatorUpgrades = { mutDiscount: 0, mutPayout: 0, mutCharges: 0, mutSynergy: 0 };
  state.rebirthUpgrades = {
    rpPower: 0, rpGain: 0, headStart: 0, permCooldown: 0,
    keepAuto: instantStart ? 1 : 0, instantReveal: instantStart ? 1 : 0, rpPointSynergy: 0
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
  if (gained.lte(0)) return false;

  state.ascensionPoints = D(state.ascensionPoints).add(gained);
  state.totalAscensions += 1;
  state.activeTrial = null;
  state.trialBackup = null;
  state.overclockCount = 0;
  state.overclockUntil = 0;
  state.points = D(0);
  state.pointsThisRebirth = D(0);
  state.rebirthPoints = D(0);
  state.prestigePoints = D(0);
  state.entropy = D(0);
  state.synths = [D(0), D(0), D(0), D(0)];
  state.synthBought = [0, 0, 0, 0];
  state.synthTickLevel = 0;
  state.slotFilters = Array(MAX_LENGTH).fill(null);

  const keepPrestige = (state.ascensionUpgrades.keepPrestige || 0) > 0;

  state.upgrades = {
    pointMulti: 0, cooldown: 0, revealSpeed: 0, voidBias: 0,
    indexBonus: 0, comboBonus: 0, luckyCrit: 0, autoRoll: keepPrestige ? 1 : 0,
    boostRare: 0, boostEpic: 0, boostHigh: 0, pointCompress: 0
  };
  state.mutatorUpgrades = { mutDiscount: 0, mutPayout: 0, mutCharges: 0, mutSynergy: 0 };
  state.rebirthUpgrades = {
    rpPower: 0, rpGain: 0, headStart: 0, permCooldown: 0,
    keepAuto: keepPrestige ? 1 : 0, instantReveal: keepPrestige ? 1 : 0, rpPointSynergy: 0
  };
  state.prestigeUpgrades = {
    prestigePower: 0, rpSurge: 0, narrowPool: 0, critAmp: 0,
    keepRpRules: 0, instantStart: 0, mutator: keepPrestige ? 1 : 0,
    synthesizers: keepPrestige ? 1 : 0, slotFilters: 0, ppRpSynergy: 0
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

export function performReAscension(state) {
  const gained = getPendingRAP(state);
  if (gained.lte(0)) return false;

  state.reAscensionPoints = D(state.reAscensionPoints).add(gained);
  state.totalReAscensions += 1;
  state.compiledBytes = D(0);
  state.activeTrial = null;
  state.trialBackup = null;
  state.points = D(0);
  state.pointsThisRebirth = D(0);
  state.rebirthPoints = D(0);
  state.prestigePoints = D(0);
  state.ascensionPoints = D(0);
  state.entropy = D(0);
  state.synths = [D(0), D(0), D(0), D(0)];
  state.synthBought = [0, 0, 0, 0];
  state.synthTickLevel = 0;
  state.slotFilters = Array(MAX_LENGTH).fill(null);

  const keepAsc = (state.reAscensionUpgrades.eternalAscension || 0) > 0;
  if (!keepAsc) {
    state.ascensionUpgrades = {
      ascendedRules: 0, ascensionPower: 0, autobuyers: 0, keepPrestige: 0,
      theCrucible: 0, apAmplifier: 0, synthOverdrive: 0, ppCascade: 0,
      entropyExp: 0, passiveRp: 0, apPpSynergy: 0
    };
  }

  state.upgrades = {
    pointMulti: 0, cooldown: 0, revealSpeed: 0, voidBias: 0,
    indexBonus: 0, comboBonus: 0, luckyCrit: 0, autoRoll: keepAsc ? 1 : 0,
    boostRare: 0, boostEpic: 0, boostHigh: 0, pointCompress: 0
  };
  state.mutatorUpgrades = { mutDiscount: 0, mutPayout: 0, mutCharges: 0, mutSynergy: 0 };
  state.rebirthUpgrades = {
    rpPower: 0, rpGain: 0, headStart: 0, permCooldown: 0,
    keepAuto: keepAsc ? 1 : 0, instantReveal: keepAsc ? 1 : 0, rpPointSynergy: 0
  };
  state.prestigeUpgrades = {
    prestigePower: 0, rpSurge: 0, narrowPool: 0, critAmp: 0,
    keepRpRules: 0, instantStart: 0, mutator: keepAsc ? 1 : 0,
    synthesizers: keepAsc ? 1 : 0, slotFilters: 0, ppRpSynergy: 0
  };
  state.unlockedRules = RULES.filter((r) => r.starter).map((r) => r.id);
  state.history = [];
  rerollCompilerSpecs(state);
  checkMilestones(state);
  return true;
}

export function getPassiveRPPerSec(state) {
  const lvl = state.ascensionUpgrades.passiveRp || 0;
  if (lvl <= 0) return D(0);
  return getPendingRP(state).mul(lvl * 0.02);
}

export function tickPassiveRP(state, dtSec) {
  const rate = getPassiveRPPerSec(state);
  if (rate.lte(0) || dtSec <= 0) return D(0);
  const gain = rate.mul(dtSec);
  state.rebirthPoints = D(state.rebirthPoints).add(gain);
  return gain;
}

export function getPassivePPPerSec(state) {
  const lvl = state.reAscensionUpgrades?.passivePp || 0;
  if (lvl <= 0) return D(0);
  return getPendingPP(state).mul(lvl * 0.02);
}

export function tickPassivePP(state, dtSec) {
  const rate = getPassivePPPerSec(state);
  if (rate.lte(0) || dtSec <= 0) return D(0);
  const gain = rate.mul(dtSec);
  state.prestigePoints = D(state.prestigePoints).add(gain);
  return gain;
}

export function processOfflineProgress(state) {
  const now = Date.now();
  const last = state.lastSaveTime || now;
  const elapsedSec = Math.min(86400, Math.floor((now - last) / 1000));
  if (elapsedSec < 10) return null;

  const startPts = D(state.points);
  const startEnt = D(state.entropy || 0);
  const startRp = D(state.rebirthPoints);
  const startPp = D(state.prestigePoints);

  if (state.upgrades.autoRoll > 0 && state.autoEnabled) {
    const cdMs = getCooldownMs(state);
    const estRolls = Math.floor((elapsedSec * 1000) / cdMs);
    const estA = getMultiplier(state).mul(18);
    const estB = D(state.bestRoll).mul(0.12);
    const avgPerRoll = estA.gte(estB) ? estA : estB;
    const ptsGain = avgPerRoll.mul(estRolls * 0.5).floor();
    state.points = D(state.points).add(ptsGain);
    state.pointsThisRebirth = D(state.pointsThisRebirth || 0).add(ptsGain);
    state.totalPointsEarned = D(state.totalPointsEarned).add(ptsGain);
  }

  if ((state.prestigeUpgrades.synthesizers || 0) > 0 && state.activeTrial !== 't_no_synths') {
    const steps = 10;
    const dt = elapsedSec / steps;
    for (let i = 0; i < steps; i++) {
      tickSynths(state, dt);
    }
  }

  tickPassiveRP(state, elapsedSec);
  tickPassivePP(state, elapsedSec);
  state.lastSaveTime = now;

  const ptsGained = D(state.points).sub(startPts);
  const entropyGained = D(state.entropy || 0).sub(startEnt);
  const rpGained = D(state.rebirthPoints).sub(startRp);
  const ppGained = D(state.prestigePoints).sub(startPp);

  if (ptsGained.lte(0) && entropyGained.lte(0) && rpGained.lte(0) && ppGained.lte(0)) return null;
  return { elapsedSec, ptsGained, entropyGained, rpGained, ppGained };
}
