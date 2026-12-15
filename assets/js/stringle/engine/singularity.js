import { D } from '../bignum.js';
import { SINGULARITY_TP_REQ, SINGULARITY_UPGRADES } from '../data.js';
import { getEpBoost, getEpSpBoost } from './numerator.js';
import { getPlasmaDtEpMult, getPlasmaTpSpMult } from './fusion.js';
import { getPendingRAP } from './resets.js';
import { performTranscendence } from './transcendence.js';

export function getSingularityUpgradeCost(upgradeId, level) {
  const upg = SINGULARITY_UPGRADES.find((u) => u.id === upgradeId);
  if (!upg) return D(1, 1e15);
  return D(upg.baseCost).mul(D(upg.costScale).pow(level)).floor();
}

export function getTachyonMult(state) {
  return D(3).pow(state.singularityUpgrades?.tachyonAmp || 0)
    .mul(1 + (state.totalSingularities || 0) * 0.5)
    .mul(getEpBoost(state))
    .mul(getPlasmaDtEpMult(state));
}

export function getDilatedTimePerSec(state) {
  const ts = D(state.tachyonShards || 0);
  if (ts.lte(0)) return D(0);
  return ts.mul(getTachyonMult(state));
}

export function getDilatedTimeExp(state) {
  const dt = D(state.dilatedTime || 0);
  if (dt.lte(0)) return 1;
  const logDt = dt.add(1).log10();
  const scale = 0.12 + (state.singularityUpgrades?.dilationPower || 0) * 0.05;
  return 1 + Math.log10(1 + logDt) * scale;
}

export function getPendingTachyonShards(state) {
  if (!state.isDilated) return D(0);
  const pts = D(state.points || 0);
  if (pts.lt(1e6)) return D(0);
  const logPts = pts.log10();
  const base = D(logPts / 6).pow(2.2).mul(getTachyonMult(state)).floor();
  const current = D(state.tachyonShards || 0);
  return base.gt(current) ? base.sub(current) : D(0);
}

export function toggleDilation(state) {
  if (state.isDilated) {
    const gain = getPendingTachyonShards(state);
    if (gain.gt(0)) {
      state.tachyonShards = D(state.tachyonShards || 0).add(gain);
    }
    state.isDilated = false;
    return gain;
  }
  state.isDilated = true;
  state.points = D(0);
  return D(0);
}

export function tickSingularity(state, dtSec) {
  if ((state.totalSingularities || 0) <= 0 || dtSec <= 0) return D(0);
  const rate = getDilatedTimePerSec(state);
  if (rate.lte(0)) return D(0);
  const gain = rate.mul(dtSec);
  state.dilatedTime = D(state.dilatedTime || 0).add(gain);
  return gain;
}

export function getPendingSP(state) {
  const tp = D(state.transcendencePoints || 0);
  if (tp.lt(SINGULARITY_TP_REQ)) return D(0);
  const mult = D(3).pow(state.singularityUpgrades?.spMultiplier || 0)
    .mul(getEpSpBoost(state))
    .mul(getPlasmaTpSpMult(state));
  const res = tp.div(SINGULARITY_TP_REQ).pow(0.4).mul(mult).floor();
  return res.lt(1) ? D(1) : res;
}

export function performSingularity(state) {
  const gained = getPendingSP(state);
  if (gained.lte(0)) return false;

  state.singularityPoints = D(state.singularityPoints || 0).add(gained);
  state.totalSingularities = (state.totalSingularities || 0) + 1;
  state.isDilated = false;

  const keepLoom = (state.singularityUpgrades?.eternalLoom || 0) > 0;

  // Reset Transcendence and all lower layers
  state.transcendencePoints = D(0);
  state.transcendenceUpgrades = {
    eternalLayers: keepLoom ? 1 : 0,
    cosmicScale: 0,
    loomThreads: keepLoom ? 4 : 0,
    tpAmplifier: 0
  };
  if (!keepLoom) {
    state.activeLoomThreads = [];
  }

  // Reuse Transcendence reset logic for everything below
  const prevTp = D(state.transcendencePoints);
  const prevTotalT = state.totalTranscendences;
  state.architectDefeated = true;
  state.matrixCores = D(1e6); // ensure performTranscendence runs cleanly
  performTranscendence(state);
  state.transcendencePoints = prevTp;
  state.totalTranscendences = keepLoom ? Math.max(1, prevTotalT) : 0;
  return true;
}

export function buyMaxSingularityUpgrades(state) {
  let bought = false;
  for (let guard = 0; guard < 200; guard++) {
    let best = null;
    let bestCost = null;
    for (const upg of SINGULARITY_UPGRADES) {
      const lvl = state.singularityUpgrades?.[upg.id] || 0;
      if (lvl >= upg.maxLevel) continue;
      const cost = getSingularityUpgradeCost(upg.id, lvl);
      if (D(state.singularityPoints || 0).gte(cost) && (!bestCost || cost.lt(bestCost))) {
        best = upg;
        bestCost = cost;
      }
    }
    if (!best) break;
    state.singularityPoints = D(state.singularityPoints).sub(bestCost);
    state.singularityUpgrades[best.id] = (state.singularityUpgrades[best.id] || 0) + 1;
    bought = true;
  }
  return bought;
}

export function tickPassiveRAP(state, dtSec) {
  const lvl = state.singularityUpgrades?.passiveRap || 0;
  if (lvl <= 0 || dtSec <= 0) return D(0);
  const rate = getPendingRAP(state).mul(lvl * 0.02);
  if (rate.lte(0)) return D(0);
  const gain = rate.mul(dtSec);
  state.reAscensionPoints = D(state.reAscensionPoints || 0).add(gain);
  return gain;
}
