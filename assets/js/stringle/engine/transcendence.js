import { D } from '../bignum.js';
import { DEFEAT_HIM_COST, MAX_LENGTH, RULES, TRANSCENDENCE_UPGRADES } from '../data.js';
import { rerollCompilerSpecs } from './mechanics.js';
import { getEpBoost } from './numerator.js';
import { getDilatedTimeExp } from './singularity.js';
import { getPlasmaTpSpMult } from './fusion.js';
import { getPendingAP } from './resets.js';

export function getTranscendenceUpgradeCost(upgradeId, level) {
  const upg = TRANSCENDENCE_UPGRADES.find((u) => u.id === upgradeId);
  if (!upg) return D(1, 1e15);
  return D(upg.baseCost).mul(D(upg.costScale).pow(level)).floor();
}

export function getCosmicScaleMult(state) {
  return D(4).pow(state.transcendenceUpgrades?.cosmicScale || 0);
}

export function getLoomMaxThreads(state) {
  if ((state.totalTranscendences || 0) <= 0) return 0;
  return 1 + (state.transcendenceUpgrades?.loomThreads || 0);
}

export function hasLoomThread(state, threadId) {
  return Array.isArray(state.activeLoomThreads) && state.activeLoomThreads.includes(threadId);
}

export function toggleLoomThread(state, threadId) {
  if (!Array.isArray(state.activeLoomThreads)) state.activeLoomThreads = [];
  const idx = state.activeLoomThreads.indexOf(threadId);
  if (idx !== -1) {
    state.activeLoomThreads.splice(idx, 1);
    return true;
  }
  if (state.activeLoomThreads.length >= getLoomMaxThreads(state)) return false;
  state.activeLoomThreads.push(threadId);
  return true;
}

export function getPendingTP(state) {
  const mc = D(state.matrixCores || 0);
  const canFirst = state.architectDefeated && (state.totalTranscendences || 0) === 0;
  const canNext = state.architectDefeated && mc.gte(DEFEAT_HIM_COST);
  if (!canFirst && !canNext) return D(0);

  const base = mc.gte(DEFEAT_HIM_COST) ? mc.div(DEFEAT_HIM_COST).sqrt() : D(1);
  const mult = D(1 + (state.totalTranscendences || 0) * 0.5)
    .mul(D(2.5).pow(state.transcendenceUpgrades?.tpAmplifier || 0))
    .mul(getEpBoost(state))
    .mul(getPlasmaTpSpMult(state));
  const dtExp = 1 + (getDilatedTimeExp(state) - 1) * 0.35;
  const res = base.mul(mult).pow(dtExp).floor();
  return res.lt(1) ? D(1) : res;
}

export function performTranscendence(state) {
  const gained = getPendingTP(state);
  if (gained.lte(0)) return false;

  state.transcendencePoints = D(state.transcendencePoints || 0).add(gained);
  state.totalTranscendences = (state.totalTranscendences || 0) + 1;

  const keepLayers = (state.transcendenceUpgrades?.eternalLayers || 0) > 0;

  // Reset all lower currencies
  state.points = D(0);
  state.pointsThisRebirth = D(0);
  state.rebirthPoints = D(0);
  state.prestigePoints = D(0);
  state.ascensionPoints = D(0);
  state.reAscensionPoints = D(0);
  state.compiledBytes = D(0);
  state.entropy = D(0);
  state.synths = [D(0), D(0), D(0), D(0)];
  state.synthBought = [0, 0, 0, 0];
  state.synthTickLevel = 0;
  state.mutationCharges = 0;
  state.overclockCount = 0;
  state.overclockUntil = 0;
  state.activeTrial = null;
  state.trialBackup = null;
  state.slotFilters = Array(MAX_LENGTH).fill(null);

  // Reset all lower upgrades
  state.upgrades = {
    pointMulti: 0, cooldown: 0, revealSpeed: 0, voidBias: 0,
    indexBonus: 0, comboBonus: 0, luckyCrit: 0, autoRoll: keepLayers ? 1 : 0,
    boostRare: 0, boostEpic: 0, boostHigh: 0, pointCompress: 0
  };
  state.mutatorUpgrades = { mutDiscount: 0, mutPayout: 0, mutCharges: 0, mutSynergy: 0 };
  state.rebirthUpgrades = {
    rpPower: 0, rpGain: 0, headStart: 0, permCooldown: 0,
    keepAuto: keepLayers ? 1 : 0, instantReveal: keepLayers ? 1 : 0, rpPointSynergy: 0
  };
  state.prestigeUpgrades = {
    prestigePower: 0, rpSurge: 0, narrowPool: 0, critAmp: 0,
    keepRpRules: 0, instantStart: 0, mutator: keepLayers ? 1 : 0,
    synthesizers: keepLayers ? 1 : 0, slotFilters: 0, ppRpSynergy: 0
  };
  state.ascensionUpgrades = {
    ascendedRules: 0, ascensionPower: 0, autobuyers: 0, keepPrestige: 0,
    theCrucible: 0, apAmplifier: 0, synthOverdrive: 0, ppCascade: 0,
    entropyExp: 0, passiveRp: 0, apPpSynergy: 0
  };
  state.reAscensionUpgrades = {
    realityFold: 0, rapApSurge: 0, byteAmp: 0, parallelCompiler: 0,
    eternalAscension: 0, theFirewall: keepLayers ? 1 : 0,
    rapApSynergy: 0, passivePp: 0, fwOverdrive: 0, fwSingularity: 0, rcHyperdrive: 0
  };

  // Reset Firewall, Research, and Matrix
  state.firewallPoints = D(0);
  state.firewallStage = 1;
  state.firewallMaxStage = 1;
  state.firewallEverMaxStage = keepLayers ? 100 : 1;
  state.firewallWinsOnStage = 0;
  state.firewallPlayerHp = D(100);
  state.firewallEnemyHp = D(40);
  state.firewallUpgrades = {
    baseAtk: 0, baseDef: 0, atkMult: 0, defMult: 0, maxHp: 0,
    rapBoost: 0, rcBoost: 0, rcPower: 0, atkDefExp: 0
  };
  state.rebootCycles = D(0);
  state.rebootUpgrades = {
    kernelOverclock: 0, exploitScaling: 0, gauntletCompress: 0,
    warmBoot: 0, wallBreaker: 0, fluxSync: 0, omegaKernel: 0
  };
  state.flux = D(0);
  state.pipelineStreak = 0;
  state.pipelineContract = null;
  state.researchUpgrades = { pipelineSlots: 0, unlockOps: 0, streakShield: 0, fluxAmp: 0 };

  state.matrixCores = D(0);
  state.matrixCarvedRules = [];
  state.matrixUpgrades = { diagonalTrace: 0, wildcardTiles: 0, boardRerolls: 0, mcAmp: 0, defeatHim: 0 };

  state.unlockedRules = RULES.filter((r) => r.starter).map((r) => r.id);
  state.history = [];
  rerollCompilerSpecs(state);
  return true;
}

export function buyMaxTranscendenceUpgrades(state) {
  let bought = false;
  for (let guard = 0; guard < 200; guard++) {
    let best = null;
    let bestCost = null;
    for (const upg of TRANSCENDENCE_UPGRADES) {
      const lvl = state.transcendenceUpgrades?.[upg.id] || 0;
      if (lvl >= upg.maxLevel) continue;
      const cost = getTranscendenceUpgradeCost(upg.id, lvl);
      if (D(state.transcendencePoints || 0).gte(cost) && (!bestCost || cost.lt(bestCost))) {
        best = upg;
        bestCost = cost;
      }
    }
    if (!best) break;
    state.transcendencePoints = D(state.transcendencePoints).sub(bestCost);
    state.transcendenceUpgrades[best.id] = (state.transcendenceUpgrades[best.id] || 0) + 1;
    bought = true;
  }
  return bought;
}

export function tickPassiveAP(state, dtSec) {
  const lvl = state.transcendenceUpgrades?.passiveAp || 0;
  if (lvl <= 0 || dtSec <= 0) return D(0);
  const rate = getPendingAP(state).mul(lvl * 0.02);
  if (rate.lte(0)) return D(0);
  const gain = rate.mul(dtSec);
  state.ascensionPoints = D(state.ascensionPoints || 0).add(gain);
  return gain;
}
