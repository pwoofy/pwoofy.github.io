import { D } from '../bignum.js';
import { MAX_LENGTH, PHANTASM_UPGRADES } from '../data.js';
import { isReincarnated, getMaxRollsPerRound, getPhantasmUpgradeCost, rollJokerShop } from './reincarnate.js';
import { CHART_SLOTS, PROMOTE_COSTS, STAR_RARITIES, getPendingHelix } from './helix.js';
import { getRiftMassMult, getRiftNbMult } from './rift.js';

export const NEBULA_SF_REQ = 1e8;

export const EVENT_HORIZONS = [
  { id: 'eh_1', req: 100, title: 'Horizon I (100 Mass)', desc: 'Auto-Devour Commons: forged Common stars automatically feed the Black Hole.' },
  { id: 'eh_2', req: 1000, title: 'Horizon II (1,000 Mass)', desc: 'Auto-Promote Chart: automatically promotes slotted stars on your 5×5 Star Chart.' },
  { id: 'eh_3', req: 10000, title: 'Horizon III (10,000 Mass)', desc: 'Hawking Radiation: passively generates +5% of your pending Nebula (NB) per second.' },
  { id: 'eh_4', req: 100000, title: 'Horizon IV (100,000 Mass)', desc: 'Singularity Core: ×10 to all Black Hole multipliers.' }
];

export const ASTRAL_MILESTONES = [
  { id: 'am_1', req: 1, title: 'Astral Lv.1 (1 NB)', desc: 'Keep unlocked Constellations on Nebula reset & ×3 HX/SF gain.' },
  { id: 'am_2', req: 5, title: 'Astral Lv.2 (5 NB)', desc: 'Unbreakable Glass: Glass slot enchants never shatter (0% chance).' },
  { id: 'am_3', req: 25, title: 'Astral Lv.3 (25 NB)', desc: 'Full AFK Loop: R1 Autoplay auto-restarts on Game Over & auto-buys Phantasm upgrades.' },
  { id: 'am_4', req: 100, title: 'Astral Lv.4 (100 NB)', desc: 'Unlocks The Black Hole & Passive Helix (+10% pending HX/s).' },
  { id: 'am_5', req: 500, title: 'Astral Lv.5 (500 NB)', desc: '+1 Max Joker Slot (5 -> 6) and keep Phantasm upgrades on Nebula reset.' },
  { id: 'am_6', req: 2500, title: 'Astral Lv.6 (2,500 NB)', desc: 'Supernova Resonance: ×5 to all Star Chart multipliers & +1 Max Joker Slot.' }
];

export const NEBULA_UPGRADES = [
  {
    id: 'nbAmp',
    name: 'nebula amplifier',
    desc: 'multiplies Nebula (NB) earned on Nebula resets by 1.5x per level.',
    baseCost: 3,
    costScale: 3.5,
    maxLevel: 20
  },
  {
    id: 'nbScore',
    name: 'cosmic overdrive',
    desc: 'multiplies R1 Ante Score by 2.5x per level.',
    baseCost: 2,
    costScale: 2.8,
    maxLevel: 25
  },
  {
    id: 'nbSfMult',
    name: 'astral condenser',
    desc: 'doubles Star Fragment (SF/s) generation per level.',
    baseCost: 2,
    costScale: 3.2,
    maxLevel: 20
  },
  {
    id: 'nbJokerSlot',
    name: 'void pocket',
    desc: '+1 Max Joker Slot per level.',
    baseCost: 15,
    costScale: 4.5,
    maxLevel: 3
  },
  {
    id: 'nbAnteSkip',
    name: 'warp drive',
    desc: 'start new R1 runs at +2 higher Ante and +25 bonus starting Soul per level.',
    baseCost: 10,
    costScale: 3.5,
    maxLevel: 10
  },
  {
    id: 'nbJokerPack',
    name: 'nebula joker pack',
    desc: 'unlocks 2 Legendary/Mythic Jokers in the Joker Shop & Index.',
    baseCost: 10000,
    costScale: 1,
    maxLevel: 1
  },
  {
    id: 'nbJokerPack2',
    name: 'extended nebula jokers',
    desc: 'unlocks 2 ultra-powerful Mythic Jokers in the Joker Shop & Index.',
    baseCost: 1e10,
    costScale: 1,
    maxLevel: 1
  }
];

export function isNebulaUnlocked(state) {
  return isReincarnated(state) && (
    D(state.starFragments || 0).gte(NEBULA_SF_REQ) ||
    D(state.nebula || 0).gt(0) ||
    (state.totalNebulas || 0) > 0
  );
}

export function hasAstralMilestone(state, reqNb) {
  return D(state.totalNebulaEarned || 0).gte(reqNb);
}

export function getNebulaUpgradeCost(id, level) {
  const upg = NEBULA_UPGRADES.find((u) => u.id === id);
  if (!upg) return D(1e9);
  return D(upg.baseCost).mul(D(upg.costScale).pow(level)).floor();
}

export function hasHorizon(state, reqMass) {
  return hasAstralMilestone(state, 100) && D(state.blackHoleMass || 0).gte(reqMass);
}

export function getBlackHoleBonuses(state) {
  const mass = D(state.blackHoleMass || 0);
  if (!hasAstralMilestone(state, 100) || mass.lte(0)) {
    return { nbMult: D(1), sfMult: D(1), scoreMult: D(1) };
  }
  const core = hasHorizon(state, 100000) ? 10 : 1;
  return {
    nbMult: mass.pow(0.45).add(1).mul(core),
    sfMult: mass.pow(0.60).add(1).mul(core),
    scoreMult: mass.pow(0.75).add(1).mul(core)
  };
}

export function feedBlackHoleHx(state) {
  const hx = D(state.helix || 0);
  if (hx.lt(10)) return D(0);
  const spent = hx.mul(0.5).floor();
  state.helix = hx.sub(spent);
  const gain = spent.pow(0.45).mul(2).floor().max ? spent.pow(0.45).mul(2).floor() : spent.pow(0.45).mul(2).floor();
  const massGain = (gain.lt(1) ? D(1) : gain).mul(getRiftMassMult(state)).floor();
  state.blackHoleMass = D(state.blackHoleMass || 0).add(massGain);
  return massGain;
}

export function feedBlackHoleSf(state) {
  const sf = D(state.starFragments || 0);
  if (sf.lt(1000)) return D(0);
  const spent = sf.mul(0.5).floor();
  state.starFragments = sf.sub(spent);
  const gain = spent.div(1000).pow(0.35).mul(3).floor();
  const massGain = (gain.lt(1) ? D(1) : gain).mul(getRiftMassMult(state)).floor();
  state.blackHoleMass = D(state.blackHoleMass || 0).add(massGain);
  return massGain;
}

export function feedBlackHoleStars(state) {
  if (!Array.isArray(state.starInventory) || state.starInventory.length === 0) return D(0);
  const massByRar = { common: 5, rare: 20, epic: 75, legendary: 300, mythic: 1500 };
  let total = 0;
  for (const s of state.starInventory) {
    total += massByRar[s.rarity] || 5;
  }
  state.starInventory = [];
  const massGain = D(total).mul(getRiftMassMult(state)).floor();
  state.blackHoleMass = D(state.blackHoleMass || 0).add(massGain);
  return massGain;
}

export function getPendingNebula(state) {
  const sf = D(state.starFragments || 0);
  if (sf.lt(NEBULA_SF_REQ)) return D(0);
  const amp = D(1.5).pow(state.nebulaUpgrades?.nbAmp || 0);
  const bh = getBlackHoleBonuses(state).nbMult;
  const res = sf.div(NEBULA_SF_REQ).pow(0.22).mul(amp).mul(bh).mul(getRiftNbMult(state)).floor();
  return res.lt(1) ? D(1) : res;
}

export function getMaxJokers(state) {
  let max = 5 + (state.nebulaUpgrades?.nbJokerSlot || 0);
  if (hasAstralMilestone(state, 500)) max += 1;
  if (hasAstralMilestone(state, 2500)) max += 1;
  return max;
}

export function getNebulaScoreMult(state) {
  return D(2.5).pow(state.nebulaUpgrades?.nbScore || 0).mul(getBlackHoleBonuses(state).scoreMult);
}

export function getNebulaSfMult(state) {
  const astralMult = hasAstralMilestone(state, 1) ? 2 : 1;
  return D(2).pow(state.nebulaUpgrades?.nbSfMult || 0).mul(astralMult).mul(getBlackHoleBonuses(state).sfMult);
}

export function performNebulaReset(state) {
  const gain = getPendingNebula(state);
  if (gain.lte(0)) return D(0);
  state.nebula = D(state.nebula || 0).add(gain);
  state.totalNebulaEarned = D(state.totalNebulaEarned || 0).add(gain);
  state.totalNebulas = (state.totalNebulas || 0) + 1;

  const keepConst = hasAstralMilestone(state, 1);
  const keepPh = hasAstralMilestone(state, 500);

  // Reset Helix, Star Chart, Star Fragments, and R1 run
  state.helix = D(0);
  state.starFragments = D(0);
  state.starChart = Array(CHART_SLOTS).fill(null);
  state.starInventory = [];
  if (!keepConst) state.constellations = [];

  state.ante = (state.nebulaUpgrades?.nbAnteSkip || 0) * 2;
  state.anteRound = 1;
  state.anteScore = D(0);
  state.activeBossBlind = null;
  state.runPhase = 'playing';
  state.bossChoices = [];
  state.runGameOver = false;
  state.runRoundsCleared = 0;
  state.runBestRoll = D(0);
  state.ownedJokers = [];
  state.slotEnchants = Array(MAX_LENGTH).fill(null);
  state.phantasm = D(0);
  if (!keepPh) {
    state.phantasmUpgrades = {
      phBaseMult: 0,
      phStartSoul: 0,
      phExtraRolls: 0,
      phShopSlots: 0,
      phJokerPack: state.phantasmUpgrades?.phJokerPack || 0
    };
  }
  state.anteRollsLeft = getMaxRollsPerRound(state);
  state.soulPoints = D(15 + (state.phantasmUpgrades?.phStartSoul || 0) * 10 + (state.nebulaUpgrades?.nbAnteSkip || 0) * 25);
  rollJokerShop(state);
  return gain;
}

export function tickBlackHole(state, dtSec) {
  if (!isReincarnated(state) || !hasAstralMilestone(state, 100)) return false;
  let changed = false;

  // Horizon II: Auto-Promote slotted stars on the 5x5 Star Chart
  if (hasHorizon(state, 1000) && Array.isArray(state.starChart)) {
    for (const star of state.starChart) {
      if (!star) continue;
      const rarIdx = STAR_RARITIES.findIndex((r) => r.id === star.rarity);
      if (rarIdx < 0 || rarIdx >= STAR_RARITIES.length - 1) continue;
      const cost = PROMOTE_COSTS[star.rarity];
      if (cost && D(state.starFragments || 0).gte(cost)) {
        state.starFragments = D(state.starFragments || 0).sub(cost);
        star.rarity = STAR_RARITIES[rarIdx + 1].id;
        changed = true;
        break;
      }
    }
  }

  // Horizon III: Hawking Radiation (+5% pending NB/s)
  if (hasHorizon(state, 10000)) {
    const pending = getPendingNebula(state);
    if (pending.gt(0)) {
      const gain = pending.mul(0.05 * dtSec);
      state.nebula = D(state.nebula || 0).add(gain);
      state.totalNebulaEarned = D(state.totalNebulaEarned || 0).add(gain);
      changed = true;
    }
  }

  return changed;
}

export function tickPassiveHelix(state, dtSec) {
  if (!isReincarnated(state) || !hasAstralMilestone(state, 100)) return false;
  const pending = getPendingHelix(state);
  if (pending.lte(0)) return false;
  state.helix = D(state.helix || 0).add(pending.mul(0.10 * dtSec));
  return true;
}

export function tickAstralAutoPhantasm(state) {
  if (!isReincarnated(state) || !hasAstralMilestone(state, 25)) return false;
  let bought = false;
  if (!state.phantasmUpgrades) state.phantasmUpgrades = {};
  for (const upg of PHANTASM_UPGRADES) {
    const level = state.phantasmUpgrades[upg.id] || 0;
    if (level >= upg.maxLevel) continue;
    const cost = getPhantasmUpgradeCost(upg.id, level);
    if (D(state.phantasm || 0).gte(cost)) {
      state.phantasm = D(state.phantasm || 0).sub(cost);
      state.phantasmUpgrades[upg.id] = level + 1;
      bought = true;
    }
  }
  return bought;
}
