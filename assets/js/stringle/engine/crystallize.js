import { D } from '../bignum.js';
import { CRYSTALLIZE_PRISMITE_REQ, CRYSTALLIZE_UPGRADES, CRYSTAL_SPECIES } from '../data.js';
import { performIgnition } from './fusion.js';
import { getPendingSP } from './singularity.js';

export const GARDEN_SIZE = 5;

export function getCrystallizeUpgradeCost(upgradeId, level) {
  const upg = CRYSTALLIZE_UPGRADES.find((u) => u.id === upgradeId);
  if (!upg) return D(1, 1e15);
  return D(upg.baseCost).mul(D(upg.costScale).pow(level)).floor();
}

export function getGardenSpeedMult(state) {
  return Math.pow(2, state.crystallizeUpgrades?.gardenSpeed || 0);
}

export function getMatureCrystalCount(state, speciesId) {
  if (!Array.isArray(state.gardenPlots)) return 0;
  const spec = CRYSTAL_SPECIES.find((s) => s.id === speciesId);
  if (!spec) return 0;
  let count = 0;
  for (const plot of state.gardenPlots) {
    if (plot && plot.id === speciesId && plot.age >= spec.growSec) count++;
  }
  return count;
}

export function isFacetForgeUnlocked(state) {
  return Array.isArray(state.unlockedCrystals) && state.unlockedCrystals.length >= CRYSTAL_SPECIES.length;
}

export function getGemEffectivePower(gem) {
  return Math.round((gem.power || 1) * (1 + (gem.polish || 0) * 0.5));
}

export function getGemPolishCost(gem) {
  return D(10).mul(D(2.5).pow(gem.polish || 0)).floor();
}

export function polishGem(state, gemId) {
  const gem = (state.facetGems || []).find((g) => g.id === gemId);
  if (!gem || (gem.polish || 0) >= 10) return false;
  const cost = getGemPolishCost(gem);
  if (D(state.crystalPoints || 0).lt(cost)) return false;
  state.crystalPoints = D(state.crystalPoints).sub(cost);
  gem.polish = (gem.polish || 0) + 1;
  return true;
}

export function getFacetCombatStats(state) {
  const equipped = (state.facetGems || []).filter((g) => g.equipped);
  let atk = 0;
  let def = 0;
  let maxHp = 100;
  for (const g of equipped) {
    const p = getGemEffectivePower(g);
    atk += p * 12;
    def += p * 5;
    maxHp += p * 15;
  }
  return { atk: D(atk), def: D(def), maxHp: D(maxHp) };
}

export function getFacetGemBoosts(state) {
  const equipped = (state.facetGems || []).filter((g) => g.equipped);
  let ptsPick = 1;
  let csMult = 1;
  for (const g of equipped) {
    const p = getGemEffectivePower(g);
    ptsPick *= (1 + p * 0.5);
    csMult *= (1 + p * 0.2);
  }
  const glBonus = 1 + Math.max(0, (state.grasslandsMaxStage || 1) - 1) * 0.35;
  return { ptsPick: D(ptsPick), csMult: D(csMult * glBonus) };
}

export function transmuteStringToGem(str, state) {
  if (!str || str.length < 4) return null;
  if (!Array.isArray(state.facetGems)) state.facetGems = [];
  if (state.facetGems.length >= 12) return null;

  const unique = new Set(str).size;
  const digits = (str.match(/\d/g) || []).length;
  const isPal = str === str.split('').reverse().join('');
  const hasTriple = /(.)\1\1/.test(str);
  let score = unique * 2 + (digits >= 4 ? 10 : 0) + (isPal ? 40 : 0) + (hasTriple ? 25 : 0);
  if (str.length === 16) score += 8;

  let rarity = 'common';
  let power = 2;
  if (score >= 70) { rarity = 'unknown'; power = 25; }
  else if (score >= 55) { rarity = 'mythic'; power = 14; }
  else if (score >= 42) { rarity = 'legendary'; power = 8; }
  else if (score >= 34) { rarity = 'epic'; power = 5; }
  else if (score >= 26) { rarity = 'rare'; power = 3; }

  const gem = {
    id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    str,
    rarity,
    power,
    equipped: false
  };
  state.facetGems.push(gem);
  return gem;
}

export function toggleEquipGem(state, gemId) {
  const gems = state.facetGems || [];
  const gem = gems.find((g) => g.id === gemId);
  if (!gem) return false;
  if (gem.equipped) {
    gem.equipped = false;
    return true;
  }
  if (gems.filter((g) => g.equipped).length >= 3) return false;
  gem.equipped = true;
  return true;
}

export function salvageGem(state, gemId) {
  const gems = state.facetGems || [];
  const idx = gems.findIndex((g) => g.id === gemId);
  if (idx === -1) return D(0);
  const gem = gems.splice(idx, 1)[0];
  const reward = D(gem.power || 1).mul(2);
  state.crystalPoints = D(state.crystalPoints || 0).add(reward);
  return reward;
}

export function getGardenBoosts(state) {
  const q = getMatureCrystalCount(state, 'quartz');
  const am = getMatureCrystalCount(state, 'amethyst');
  const em = getMatureCrystalCount(state, 'emerald');
  const ru = getMatureCrystalCount(state, 'ruby');
  const sa = getMatureCrystalCount(state, 'sapphire');
  const pr = getMatureCrystalCount(state, 'prism');
  const facet = getFacetGemBoosts(state);
  return {
    ptsPickMult: D(1 + q * 1.5).mul(facet.ptsPick),
    oreScMult: D(1 + am * 1.2),
    tpSpMult: D(1 + em * 1.5),
    globalExpAdd: ru * 0.008,
    dtEpMult: D(1 + sa * 1.5),
    prismCpMult: D(1 + pr * 0.8).mul(facet.csMult)
  };
}

export function plantCrystal(state, idx, speciesId) {
  if (!Array.isArray(state.gardenPlots) || idx < 0 || idx >= 25) return false;
  if (state.gardenPlots[idx]) return false;
  if (!Array.isArray(state.unlockedCrystals) || !state.unlockedCrystals.includes(speciesId)) return false;
  state.gardenPlots[idx] = { id: speciesId, age: 0 };
  return true;
}

export function harvestOrClearPlot(state, idx) {
  if (!Array.isArray(state.gardenPlots) || idx < 0 || idx >= 25) return D(0);
  const plot = state.gardenPlots[idx];
  if (!plot) return D(0);
  const spec = CRYSTAL_SPECIES.find((s) => s.id === plot.id);
  let reward = D(0);
  if (spec && plot.age >= spec.growSec) {
    const rank = CRYSTAL_SPECIES.indexOf(spec) + 1;
    reward = D(rank).mul(D(3).pow(state.crystallizeUpgrades?.cpAmplifier || 0)).floor();
    state.crystalPoints = D(state.crystalPoints || 0).add(reward);
  }
  state.gardenPlots[idx] = null;
  return reward;
}

function getNeighbors5(idx) {
  const r = Math.floor(idx / GARDEN_SIZE);
  const c = idx % GARDEN_SIZE;
  const out = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = r + dr, nc = c + dc;
      if (nr >= 0 && nr < GARDEN_SIZE && nc >= 0 && nc < GARDEN_SIZE) {
        out.push(nr * GARDEN_SIZE + nc);
      }
    }
  }
  return out;
}

let mutationAccum = 0;

export function tickGarden(state, dtSec) {
  if ((state.totalCrystallizations || 0) <= 0 || dtSec <= 0) return false;
  if (!Array.isArray(state.gardenPlots) || state.gardenPlots.length !== 25) {
    state.gardenPlots = Array(25).fill(null);
  }
  const speed = getGardenSpeedMult(state);
  let changed = false;

  for (const plot of state.gardenPlots) {
    if (!plot) continue;
    const spec = CRYSTAL_SPECIES.find((s) => s.id === plot.id);
    if (!spec) continue;
    if (plot.age < spec.growSec) {
      plot.age = Math.min(spec.growSec, plot.age + dtSec * speed);
      changed = true;
    }
  }

  mutationAccum += dtSec * Math.min(8, speed);
  if (mutationAccum >= 2.0) {
    mutationAccum = 0;
    for (let i = 0; i < 25; i++) {
      if (state.gardenPlots[i]) continue;
      const matureNeighbors = getNeighbors5(i)
        .map((n) => state.gardenPlots[n])
        .filter((p) => {
          if (!p) return false;
          const sp = CRYSTAL_SPECIES.find((s) => s.id === p.id);
          return sp && p.age >= sp.growSec;
        })
        .map((p) => p.id);

      if (matureNeighbors.length < 2) continue;

      for (const spec of CRYSTAL_SPECIES) {
        if (!spec.parents) continue;
        const [p1, p2] = spec.parents;
        if (matureNeighbors.includes(p1) && matureNeighbors.includes(p2) && Math.random() < 0.18) {
          state.gardenPlots[i] = { id: spec.id, age: 0 };
          if (!state.unlockedCrystals.includes(spec.id)) {
            state.unlockedCrystals.push(spec.id);
          }
          changed = true;
          break;
        }
      }
    }
  }

  return changed;
}

export function getPendingCP(state) {
  const pr = D(state.ores?.prismite || 0);
  if (pr.lt(CRYSTALLIZE_PRISMITE_REQ)) return D(0);
  const boosts = getGardenBoosts(state);
  const mult = D(3).pow(state.crystallizeUpgrades?.cpAmplifier || 0).mul(boosts.prismCpMult);
  const res = pr.div(CRYSTALLIZE_PRISMITE_REQ).sqrt().mul(mult).floor();
  return res.lt(1) ? D(1) : res;
}

export function performCrystallize(state) {
  const gained = getPendingCP(state);
  if (gained.lte(0)) return false;

  state.crystalPoints = D(state.crystalPoints || 0).add(gained);
  state.totalCrystallizations = (state.totalCrystallizations || 0) + 1;

  const keepQuarry = (state.crystallizeUpgrades?.eternalQuarry || 0) > 0;

  state.stellarCores = D(0);
  state.ignitionUpgrades = {
    eternalSingularity: keepQuarry ? 1 : 0,
    pickaxeForge: 0,
    deepShaft: 0,
    scAmplifier: 0,
    passiveTp: 0
  };
  state.quarryDepth = 1;
  state.quarryMaxDepth = 1;
  state.ores = { iron: D(0), cobalt: D(0), crimsonite: D(0), aether: D(0), solarium: D(0), prismite: D(0) };
  state.quarryUpgrades = { pickPower: 0, cleave: 0, autoDrill: 0, oreFortune: 0, solariumExp: 0 };

  const prevSc = D(state.stellarCores);
  const prevTotalI = state.totalIgnitions;
  state.singularityPoints = D(1e6);
  performIgnition(state);
  state.stellarCores = prevSc;
  state.totalIgnitions = keepQuarry ? Math.max(1, prevTotalI) : 0;
  return true;
}

export function buyMaxCrystallizeUpgrades(state) {
  let bought = false;
  for (let guard = 0; guard < 200; guard++) {
    let best = null;
    let bestCost = null;
    for (const upg of CRYSTALLIZE_UPGRADES) {
      const lvl = state.crystallizeUpgrades?.[upg.id] || 0;
      if (lvl >= upg.maxLevel) continue;
      const cost = getCrystallizeUpgradeCost(upg.id, lvl);
      if (D(state.crystalPoints || 0).gte(cost) && (!bestCost || cost.lt(bestCost))) {
        best = upg;
        bestCost = cost;
      }
    }
    if (!best) break;
    state.crystalPoints = D(state.crystalPoints).sub(bestCost);
    state.crystallizeUpgrades[best.id] = (state.crystallizeUpgrades[best.id] || 0) + 1;
    bought = true;
  }
  return bought;
}

export function tickPassiveSP(state, dtSec) {
  const lvl = state.crystallizeUpgrades?.passiveSp || 0;
  if (lvl <= 0 || dtSec <= 0) return D(0);
  const rate = getPendingSP(state).mul(lvl * 0.02);
  if (rate.lte(0)) return D(0);
  const gain = rate.mul(dtSec);
  state.singularityPoints = D(state.singularityPoints || 0).add(gain);
  return gain;
}
