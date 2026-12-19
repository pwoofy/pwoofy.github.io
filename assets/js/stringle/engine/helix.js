import { D } from '../bignum.js';
import { MAX_LENGTH } from '../data.js';
import { isReincarnated, getMaxRollsPerRound, rollJokerShop } from './reincarnate.js';
import { getNebulaSfMult, hasAstralMilestone, hasHorizon } from './nebula.js';

export const CHART_SIZE = 5;
export const CHART_SLOTS = CHART_SIZE * CHART_SIZE;
export const STAR_FORGE_COST = 10;

export const STAR_RARITIES = [
  { id: 'common', label: 'Common', color: '#a1a1aa', mult: 1.0, weight: 55 },
  { id: 'rare', label: 'Rare', color: '#38bdf8', mult: 1.8, weight: 28 },
  { id: 'epic', label: 'Epic', color: '#c084fc', mult: 3.2, weight: 12 },
  { id: 'legendary', label: 'Legendary', color: '#facc15', mult: 6.0, weight: 4 },
  { id: 'mythic', label: 'Mythic', color: '#4ade80', mult: 12.0, weight: 1 }
];

export const STAR_TYPES = [
  { id: 'score', name: 'Score Star', symbol: '✦', color: '#ff4d6d', baseBonus: 0.25, desc: 'R1 Score' },
  { id: 'soul', name: 'Soul Star', symbol: '◈', color: '#facc15', baseBonus: 0.20, desc: 'Soul Gain' },
  { id: 'phantasm', name: 'Phantasm Star', symbol: '✧', color: '#c084fc', baseBonus: 0.25, desc: 'Phantasm Gain' },
  { id: 'nova', name: 'Nova Star', symbol: '☀', color: '#4ade80', baseBonus: 0.35, desc: 'Boosts adjacent stars' },
  { id: 'generator', name: 'Generator Star', symbol: '⚡', color: '#38bdf8', baseBonus: 0.25, desc: 'Generates Star Fragments/s', requires100Hx: true }
];

export const PROMOTE_COSTS = {
  common: 25,
  rare: 120,
  epic: 600,
  legendary: 3000
};

export const CONSTELLATIONS = [
  {
    id: 'cross',
    name: 'the cross',
    desc: 'fill center + all 4 orthogonal neighbors (5 tiles). grants ×2.5 R1 Score & ×2 SF/s.',
    cost: 50,
    slots: [7, 11, 12, 13, 17]
  },
  {
    id: 'corners',
    name: 'four corners',
    desc: 'fill all 4 corners of the 5×5 chart. grants ×2.5 Soul & ×2.5 Phantasm.',
    cost: 150,
    slots: [0, 4, 20, 24]
  },
  {
    id: 'ring',
    name: 'the halo',
    desc: 'fill all 8 tiles surrounding the center. grants ×3 Helix (HX) on reset.',
    cost: 500,
    slots: [6, 7, 8, 11, 13, 16, 17, 18]
  },
  {
    id: 'full_sky',
    name: 'full sky',
    desc: 'fill all 25 tiles on the chart. grants ×5 to Score, Soul, Phantasm, and SF/s.',
    cost: 2500,
    slots: Array.from({ length: 25 }, (_, i) => i)
  }
];

export const SF_UPGRADES = [
  {
    id: 'sfAmp',
    name: 'fragment condenser',
    desc: 'multiplies Star Fragment (SF) generation from Generator Stars by 1.5x per level.',
    baseCost: 30,
    costScale: 3.2,
    maxLevel: 20
  },
  {
    id: 'forgeDiscount',
    name: 'stellar efficiency',
    desc: 'reduces HX cost to forge a star by 1 HX per level (down to 5 HX).',
    baseCost: 40,
    costScale: 3.0,
    maxLevel: 5
  },
  {
    id: 'instantRollR1',
    name: 'instant roll',
    desc: 'brings back the instant reveal toggle in Reincarnation 1.',
    baseCost: 75,
    costScale: 1,
    maxLevel: 1
  },
  {
    id: 'sfCooldown',
    name: 'faster rolls',
    desc: 'cuts roll cooldown by 15% per level.',
    baseCost: 50,
    costScale: 2.8,
    maxLevel: 10
  },
  {
    id: 'r1Autoplay',
    name: 'run autoplay',
    desc: 'unlocks R1 Autoplay menu in the jokers tab: auto-rolls, auto-buys chosen Jokers, picks Boss Blinds, and restarts runs.',
    baseCost: 100000,
    costScale: 1,
    maxLevel: 1
  },
  {
    id: 'r1AutoEnchant',
    name: 'auto-enchant',
    desc: 'R1 Autoplay automatically enchants empty roll slots with your chosen enchant during the shop phase.',
    baseCost: 1000000,
    costScale: 1,
    maxLevel: 1
  },
  {
    id: 'sfJokerPack',
    name: 'unlock more jokers (SF)',
    desc: 'unlocks 3 Legendary/Mythic Jokers in the Joker Shop & Index.',
    baseCost: 50000,
    costScale: 1,
    maxLevel: 1
  },
  {
    id: 'r1TargetAutoEnchant',
    name: 'slot enchant blueprint',
    desc: 'lets R1 Autoplay auto-enchant specific slots (1-16) to specific enchants.',
    baseCost: 10000000,
    costScale: 1,
    maxLevel: 1
  },
  {
    id: 'sfJokerPack2',
    name: 'extended SF jokers',
    desc: 'unlocks 2 Mythic Jokers in the Joker Shop & Index.',
    baseCost: 5e21,
    costScale: 1,
    maxLevel: 1
  }
];

export const HELIX_UPGRADES = [
  {
    id: 'helixAmp',
    name: 'helix amplifier',
    desc: 'multiplies Helix (HX) earned on Helix resets by 1.35x per level.',
    baseCost: 15,
    costScale: 2.5,
    maxLevel: 25
  },
  {
    id: 'starLuck',
    name: 'stellar luck',
    desc: 'increases the chance of forging Rare, Epic, Legendary, and Mythic stars.',
    baseCost: 25,
    costScale: 2.6,
    maxLevel: 12
  },
  {
    id: 'novaPower',
    name: 'nova resonance',
    desc: '+25% stronger Nova Star adjacency bonuses per level.',
    baseCost: 35,
    costScale: 2.8,
    maxLevel: 15
  },
  {
    id: 'chartPower',
    name: 'constellation amp',
    desc: '+30% stronger effects from all slotted stars on the Star Chart per level.',
    baseCost: 50,
    costScale: 3.0,
    maxLevel: 15
  },
  {
    id: 'keepPhantasm',
    name: 'genetic memory',
    desc: 'keep your Phantasm upgrades when performing a Helix reset.',
    baseCost: 150,
    costScale: 1,
    maxLevel: 1
  },
  {
    id: 'hxJokerPack',
    name: 'unlock more jokers (helix)',
    desc: 'unlocks 3 new Epic/Legendary Jokers in the Joker Shop & Index.',
    baseCost: 250,
    costScale: 1,
    maxLevel: 1
  },
  {
    id: 'hxJokerPack2',
    name: 'extended helix jokers',
    desc: 'unlocks 2 Legendary/Mythic Jokers in the Joker Shop & Index.',
    baseCost: 5e10,
    costScale: 1,
    maxLevel: 1
  }
];

export function isHelixUnlocked(state) {
  return isReincarnated(state) && (
    D(state.phantasm || 0).gte(1000) ||
    D(state.helix || 0).gt(0) ||
    (state.totalHelixResets || 0) > 0
  );
}

export function isGeneratorUnlocked(state) {
  if (state.generatorUnlocked) return true;
  if (D(state.helix || 0).gte(100) || D(state.starFragments || 0).gt(0)) {
    state.generatorUnlocked = true;
    return true;
  }
  return false;
}

export function getStarForgeCost(state) {
  const base = Math.max(5, STAR_FORGE_COST - (state.sfUpgrades?.forgeDiscount || 0));
  const slotted = Array.isArray(state.starChart) ? state.starChart.filter(Boolean).length : 0;
  return Math.floor(base * Math.pow(1.35, slotted));
}

export function getHelixUpgradeCost(id, level) {
  const upg = HELIX_UPGRADES.find((u) => u.id === id);
  if (!upg) return D(1e9);
  return D(upg.baseCost).mul(D(upg.costScale).pow(level)).floor();
}

export function getSfUpgradeCost(id, level) {
  const upg = SF_UPGRADES.find((u) => u.id === id);
  if (!upg) return D(1e9);
  return D(upg.baseCost).mul(D(upg.costScale).pow(level)).floor();
}

export function getActiveConstellations(state) {
  const chart = Array.isArray(state.starChart) && state.starChart.length === CHART_SLOTS
    ? state.starChart
    : Array(CHART_SLOTS).fill(null);
  const owned = state.constellations || [];
  return CONSTELLATIONS.filter((c) => owned.includes(c.id) && c.slots.every((idx) => Boolean(chart[idx]))).map((c) => c.id);
}

export function getHelixAmpMult(state) {
  const activeConst = getActiveConstellations(state);
  const haloMult = activeConst.includes('ring') ? 3 : 1;
  const astralMult = hasAstralMilestone(state, 1) ? 3 : 1;
  return D(1.35).pow(state.helixUpgrades?.helixAmp || 0).mul(haloMult).mul(astralMult);
}

export function getPendingHelix(state) {
  const ph = D(state.phantasm || 0);
  if (ph.lt(1000)) return D(0);
  const base = ph.div(1000).pow(0.55).mul(10);
  return base.mul(getHelixAmpMult(state)).floor();
}

export function performHelixReset(state) {
  const gain = getPendingHelix(state);
  if (gain.lte(0)) return D(0);
  state.helix = D(state.helix || 0).add(gain);
  if (D(state.helix).gte(100)) state.generatorUnlocked = true;
  state.totalHelixResets = (state.totalHelixResets || 0) + 1;

  state.ante = 0;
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
  if ((state.helixUpgrades?.keepPhantasm || 0) <= 0) {
    state.phantasmUpgrades = {
      phBaseMult: 0,
      phStartSoul: 0,
      phExtraRolls: 0,
      phShopSlots: 0
    };
  }
  state.anteRollsLeft = getMaxRollsPerRound(state);
  state.soulPoints = D(15 + (state.phantasmUpgrades?.phStartSoul || 0) * 10);
  rollJokerShop(state);
  return gain;
}

export function forgeGeneStar(state) {
  const cost = getStarForgeCost(state);
  if (D(state.helix || 0).lt(cost)) return null;
  if (!Array.isArray(state.starInventory)) state.starInventory = [];
  if (state.starInventory.length >= 24) return null;

  const genUnlocked = isGeneratorUnlocked(state);
  state.helix = D(state.helix || 0).sub(cost);

  const luck = state.helixUpgrades?.starLuck || 0;
  const weights = STAR_RARITIES.map((r, i) => {
    if (i === 0) return Math.max(10, r.weight - luck * 3.5);
    return r.weight * (1 + luck * (0.25 * i));
  });
  const totalW = weights.reduce((a, b) => a + b, 0);
  let roll = Math.random() * totalW;
  let rarity = STAR_RARITIES[0];
  for (let i = 0; i < STAR_RARITIES.length; i++) {
    roll -= weights[i];
    if (roll <= 0) {
      rarity = STAR_RARITIES[i];
      break;
    }
  }

  const availableTypes = STAR_TYPES.filter((t) => !t.requires100Hx || genUnlocked);
  const type = availableTypes[Math.floor(Math.random() * availableTypes.length)];
  const star = {
    uid: `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    type: type.id,
    rarity: rarity.id
  };
  if (star.rarity === 'common' && hasHorizon(state, 100)) {
    state.blackHoleMass = D(state.blackHoleMass || 0).add(5);
    return star;
  }
  state.starInventory.push(star);
  return star;
}

export function promoteStarInInventory(state, invIdx) {
  if (!Array.isArray(state.starInventory) || !state.starInventory[invIdx]) return false;
  const star = state.starInventory[invIdx];
  const rarIdx = STAR_RARITIES.findIndex((r) => r.id === star.rarity);
  if (rarIdx < 0 || rarIdx >= STAR_RARITIES.length - 1) return false;
  const cost = PROMOTE_COSTS[star.rarity];
  if (!cost || D(state.starFragments || 0).lt(cost)) return false;
  state.starFragments = D(state.starFragments || 0).sub(cost);
  star.rarity = STAR_RARITIES[rarIdx + 1].id;
  return true;
}

export function getStarValue(star, state) {
  const typeDef = STAR_TYPES.find((t) => t.id === star.type);
  const rarDef = STAR_RARITIES.find((r) => r.id === star.rarity);
  if (!typeDef || !rarDef) return 0;
  const chartAmp = 1 + (state.helixUpgrades?.chartPower || 0) * 0.30;
  const novaAmp = 1 + (state.helixUpgrades?.novaPower || 0) * 0.25;
  if (star.type === 'nova') {
    return typeDef.baseBonus * rarDef.mult * novaAmp;
  }
  return typeDef.baseBonus * rarDef.mult * chartAmp;
}

export function getStarChartBonuses(state) {
  const chart = Array.isArray(state.starChart) && state.starChart.length === CHART_SLOTS
    ? state.starChart
    : Array(CHART_SLOTS).fill(null);

  let scoreAdd = 0;
  let soulAdd = 0;
  let phantasmAdd = 0;
  let sfPerSec = 0;

  for (let i = 0; i < CHART_SLOTS; i++) {
    const star = chart[i];
    if (!star || star.type === 'nova') continue;

    const r = Math.floor(i / CHART_SIZE);
    const c = i % CHART_SIZE;
    let novaMult = 1;
    const nbrs = [];
    if (r > 0) nbrs.push((r - 1) * CHART_SIZE + c);
    if (r < CHART_SIZE - 1) nbrs.push((r + 1) * CHART_SIZE + c);
    if (c > 0) nbrs.push(r * CHART_SIZE + (c - 1));
    if (c < CHART_SIZE - 1) nbrs.push(r * CHART_SIZE + (c + 1));

    for (const n of nbrs) {
      if (chart[n] && chart[n].type === 'nova') {
        novaMult += getStarValue(chart[n], state);
      }
    }

    const val = getStarValue(star, state) * novaMult;
    if (star.type === 'score') scoreAdd += val;
    else if (star.type === 'soul') soulAdd += val;
    else if (star.type === 'phantasm') phantasmAdd += val;
    else if (star.type === 'generator') sfPerSec += val;
  }

  const activeConst = getActiveConstellations(state);
  const supernovaMult = hasAstralMilestone(state, 2500) ? 5 : 1;
  let scoreMult = D(1 + scoreAdd).mul(supernovaMult);
  let soulMult = D(1 + soulAdd).mul(supernovaMult);
  let phantasmMult = D(1 + phantasmAdd).mul(supernovaMult);
  let sfRate = D(sfPerSec).mul(D(1.5).pow(state.sfUpgrades?.sfAmp || 0)).mul(getNebulaSfMult(state)).mul(supernovaMult);

  if (activeConst.includes('cross')) {
    scoreMult = scoreMult.mul(2.5);
    sfRate = sfRate.mul(2);
  }
  if (activeConst.includes('corners')) {
    soulMult = soulMult.mul(2.5);
    phantasmMult = phantasmMult.mul(2.5);
  }
  if (activeConst.includes('full_sky')) {
    scoreMult = scoreMult.mul(5);
    soulMult = soulMult.mul(5);
    phantasmMult = phantasmMult.mul(5);
    sfRate = sfRate.mul(5);
  }

  return { scoreMult, soulMult, phantasmMult, sfPerSec: sfRate };
}

export function tickStarFragments(state, dtSec) {
  if (!isHelixUnlocked(state)) return false;
  const { sfPerSec } = getStarChartBonuses(state);
  if (sfPerSec.lte(0)) return false;
  state.starFragments = D(state.starFragments || 0).add(sfPerSec.mul(dtSec));
  return true;
}
