import { D } from '../bignum.js';
import { IGNITION_SP_REQ, IGNITION_UPGRADES, QUARRY_ORES, QUARRY_UPGRADES } from '../data.js';
import { performSingularity } from './singularity.js';
import { getPendingTP } from './transcendence.js';
import { getGardenBoosts } from './crystallize.js';

export const QUARRY_COLS = 6;
export const QUARRY_ROWS = 5;
export const QUARRY_SIZE = QUARRY_COLS * QUARRY_ROWS;

export function getIgnitionUpgradeCost(upgradeId, level) {
  const upg = IGNITION_UPGRADES.find((u) => u.id === upgradeId);
  if (!upg) return D(1, 1e15);
  return D(upg.baseCost).mul(D(upg.costScale).pow(level)).floor();
}

export function getQuarryUpgradeCost(upgradeId, level) {
  const upg = QUARRY_UPGRADES.find((u) => u.id === upgradeId);
  if (!upg) return D(1, 1e15);
  return D(upg.baseCost).mul(D(upg.costScale).pow(level)).floor();
}

export function getPickaxePower(state) {
  const pickLvl = state.quarryUpgrades?.pickPower || 0;
  const forgeLvl = state.ignitionUpgrades?.pickaxeForge || 0;
  return D(5 + pickLvl * 5)
    .mul(D(1.45).pow(pickLvl))
    .mul(D(3).pow(forgeLvl))
    .mul(getGardenBoosts(state).ptsPickMult)
    .floor();
}

export function getOreYieldMult(state) {
  const fortune = D(2).pow(state.quarryUpgrades?.oreFortune || 0);
  const depthBonus = 1 + ((state.quarryDepth || 1) - 1) * 0.25;
  const shaftBonus = 1 + (state.ignitionUpgrades?.deepShaft || 0) * 0.5;
  return fortune.mul(depthBonus).mul(shaftBonus).mul(getGardenBoosts(state).oreScMult);
}

export function getAutoDrillIntervalMs(state) {
  const lvl = state.quarryUpgrades?.autoDrill || 0;
  if (lvl <= 0) return 0;
  return Math.max(150, Math.floor(1500 / (1 + (lvl - 1) * 0.45)));
}

// Ore + Garden passive boosts (aliased to existing engine hook names)
export function getPlasmaPointMult(state) {
  const c = D(state.ores?.cobalt || 0);
  const base = c.lte(0) ? D(1) : c.add(1).pow(0.85);
  return base.mul(getGardenBoosts(state).ptsPickMult);
}

export function getPlasmaTpSpMult(state) {
  const cr = D(state.ores?.crimsonite || 0);
  const base = cr.lte(0) ? D(1) : cr.add(1).pow(0.65);
  return base.mul(getGardenBoosts(state).tpSpMult);
}

export function getPlasmaDtEpMult(state) {
  const ae = D(state.ores?.aether || 0);
  const base = ae.lte(0) ? D(1) : ae.add(1).pow(0.75);
  return base.mul(getGardenBoosts(state).dtEpMult);
}

export function getPlasmaGlobalExp(state) {
  const sol = D(state.ores?.solarium || 0);
  const upgBonus = (state.quarryUpgrades?.solariumExp || 0) * 0.025;
  const gardenAdd = getGardenBoosts(state).globalExpAdd;
  if (sol.lte(0) && upgBonus <= 0 && gardenAdd <= 0) return 1;
  return 1 + (sol.gt(0) ? sol.add(1).log10() * 0.05 : 0) + upgBonus + gardenAdd;
}

export function getPlasmaScMult(state) {
  const sol = D(state.ores?.solarium || 0);
  const base = sol.lte(0) ? D(1) : sol.add(1).pow(0.45);
  return base.mul(getGardenBoosts(state).oreScMult);
}

function pickRandomOre(state) {
  const depth = state.quarryDepth || 1;
  const deep = state.ignitionUpgrades?.deepShaft || 0;
  const rareBoost = 1 + (depth - 1) * 0.12 + deep * 0.35;

  const eligible = QUARRY_ORES.filter((o) => !o.minDepth || depth >= o.minDepth);
  const weights = eligible.map((o, i) => (i === 0 ? o.weight : o.weight * Math.pow(rareBoost, i * 0.6)));
  const total = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < eligible.length; i++) {
    r -= weights[i];
    if (r <= 0) return eligible[i];
  }
  return eligible[0];
}

export const QUARRY_REGEN_MS = 8000;

function makeQuarryBlock(idx, state) {
  const depth = state.quarryDepth || 1;
  if (depth === 1 && idx < QUARRY_COLS * 2) {
    return {
      oreId: 'grass',
      color: '#4ade80',
      hp: D(5),
      maxHp: D(5),
      broken: false,
      brokenAt: 0,
      isGrass: true
    };
  }
  const depthHpScale = D(1.22).pow(depth - 1);
  const ore = pickRandomOre(state);
  const maxHp = D(ore.baseHp).mul(depthHpScale).floor();
  return {
    oreId: ore.id,
    color: ore.color,
    hp: maxHp.clone(),
    maxHp,
    broken: false,
    brokenAt: 0,
    isGrass: false
  };
}

export function generateQuarryShaft(state) {
  const depth = state.quarryDepth || 1;
  const blocks = [];
  for (let i = 0; i < QUARRY_SIZE; i++) {
    blocks.push(makeQuarryBlock(i, state));
  }
  return { blocks, depth };
}

export function regenQuarryBlocks(shaft, state, now) {
  if (!shaft || !shaft.blocks) return false;
  let changed = false;
  for (let i = 0; i < shaft.blocks.length; i++) {
    const b = shaft.blocks[i];
    if (b.broken && b.brokenAt > 0 && now - b.brokenAt >= QUARRY_REGEN_MS) {
      shaft.blocks[i] = makeQuarryBlock(i, state);
      changed = true;
    }
  }
  return changed;
}

function getOrthogonalNeighbors(idx) {
  const r = Math.floor(idx / QUARRY_COLS);
  const c = idx % QUARRY_COLS;
  const out = [];
  if (r > 0) out.push((r - 1) * QUARRY_COLS + c);
  if (r < QUARRY_ROWS - 1) out.push((r + 1) * QUARRY_COLS + c);
  if (c > 0) out.push(r * QUARRY_COLS + (c - 1));
  if (c < QUARRY_COLS - 1) out.push(r * QUARRY_COLS + (c + 1));
  return out;
}

export function mineQuarryBlock(shaft, idx, state) {
  if (!shaft || !shaft.blocks || idx < 0 || idx >= shaft.blocks.length) return null;
  const target = shaft.blocks[idx];
  if (target.broken) return null;

  const dmg = getPickaxePower(state);
  const cleaveCount = state.quarryUpgrades?.cleave || 0;
  const hitIndices = [idx];

  if (cleaveCount > 0) {
    const neighbors = getOrthogonalNeighbors(idx).filter((n) => !shaft.blocks[n].broken);
    for (let i = 0; i < Math.min(cleaveCount, neighbors.length); i++) {
      hitIndices.push(neighbors[i]);
    }
  }

  const yieldMult = getOreYieldMult(state);
  const gained = {};
  let brokenCount = 0;

  for (const hi of hitIndices) {
    const b = shaft.blocks[hi];
    if (b.broken) continue;
    b.hp = b.hp.sub(dmg);
    if (b.hp.lte(0)) {
      b.hp = D(0);
      b.broken = true;
      b.brokenAt = Date.now();
      brokenCount++;
      if (!b.isGrass) {
        const oreDef = QUARRY_ORES.find((o) => o.id === b.oreId);
        const amt = D(oreDef ? oreDef.yield : 1).mul(yieldMult).floor();
        const finalAmt = amt.lt(1) ? D(1) : amt;
        if (!state.ores) state.ores = { iron: D(0), cobalt: D(0), crimsonite: D(0), aether: D(0), solarium: D(0) };
        state.ores[b.oreId] = D(state.ores[b.oreId] || 0).add(finalAmt);
        gained[b.oreId] = D(gained[b.oreId] || 0).add(finalAmt);
      }
    }
  }

  const allCleared = shaft.blocks.every((b) => b.broken);
  if (allCleared) {
    const curDepth = state.quarryDepth || 1;
    const maxDepth = Math.max(curDepth, state.quarryMaxDepth || 1);
    if (curDepth >= maxDepth) {
      state.quarryDepth = curDepth + 1;
      state.quarryMaxDepth = state.quarryDepth;
    }
  }

  return { dmg, brokenCount, gained, allCleared };
}

export function tickFusion() {
  // Handled by ui/fusion.js auto-drill tick
  return false;
}

export function getPendingSC(state) {
  const sp = D(state.singularityPoints || 0);
  if (sp.lt(IGNITION_SP_REQ)) return D(0);
  const mult = D(3).pow(state.ignitionUpgrades?.scAmplifier || 0).mul(getPlasmaScMult(state));
  const res = sp.div(IGNITION_SP_REQ).pow(0.45).mul(mult).floor();
  return res.lt(1) ? D(1) : res;
}

export function performIgnition(state) {
  const gained = getPendingSC(state);
  if (gained.lte(0)) return false;

  state.stellarCores = D(state.stellarCores || 0).add(gained);
  state.totalIgnitions = (state.totalIgnitions || 0) + 1;

  const keepSing = (state.ignitionUpgrades?.eternalSingularity || 0) > 0;

  state.singularityPoints = D(0);
  state.tachyonShards = D(0);
  state.dilatedTime = D(0);
  state.isDilated = false;
  state.singularityUpgrades = {
    eternalLoom: keepSing ? 1 : 0,
    tachyonAmp: 0,
    dilationPower: 0,
    spMultiplier: 0
  };
  state.essencePoints = D(0);
  state.numeratorUpgrades = { opSteps: 0, chainAmp: 0, numEpMult: 0, handSize: 0, spSynergy: 0 };

  const prevSp = D(state.singularityPoints);
  const prevTotalS = state.totalSingularities;
  state.transcendencePoints = D(1e6);
  performSingularity(state);
  state.singularityPoints = prevSp;
  state.totalSingularities = keepSing ? Math.max(1, prevTotalS) : 0;
  return true;
}

export function buyMaxIgnitionUpgrades(state) {
  let bought = false;
  for (let guard = 0; guard < 200; guard++) {
    let best = null;
    let bestCost = null;
    for (const upg of IGNITION_UPGRADES) {
      const lvl = state.ignitionUpgrades?.[upg.id] || 0;
      if (lvl >= upg.maxLevel) continue;
      const cost = getIgnitionUpgradeCost(upg.id, lvl);
      if (D(state.stellarCores || 0).gte(cost) && (!bestCost || cost.lt(bestCost))) {
        best = upg;
        bestCost = cost;
      }
    }
    if (!best) break;
    state.stellarCores = D(state.stellarCores).sub(bestCost);
    state.ignitionUpgrades[best.id] = (state.ignitionUpgrades[best.id] || 0) + 1;
    bought = true;
  }
  return bought;
}

export function tickPassiveTP(state, dtSec) {
  const lvl = state.ignitionUpgrades?.passiveTp || 0;
  if (lvl <= 0 || dtSec <= 0) return D(0);
  const rate = getPendingTP(state).mul(lvl * 0.02);
  if (rate.lte(0)) return D(0);
  const gain = rate.mul(dtSec);
  state.transcendencePoints = D(state.transcendencePoints || 0).add(gain);
  return gain;
}
