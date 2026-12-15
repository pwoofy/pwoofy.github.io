import { D } from '../bignum.js';
import { MAX_LENGTH, PHANTASM_UPGRADES, REINCARNATE_CS_REQ, REINCARNATION_JOKERS, RULES, SLOT_ENCHANTS } from '../data.js';

export const MAX_JOKERS = 5;

export const BOSS_BLINDS = [
  { id: 'no_digits', name: 'the nullifier', desc: 'digits do not trigger Digit Baron or Chrome.', bonusSoul: 10 },
  { id: 'short_hand', name: 'the squeeze', desc: '-1 roll for this Boss Blind.', bonusSoul: 12 },
  { id: 'the_wall', name: 'the wall', desc: '×1.4 target score.', bonusSoul: 15 },
  { id: 'the_dampener', name: 'the dampener', desc: 'final roll score is ×0.75.', bonusSoul: 14 }
];

export function rollBossChoices(state) {
  const pool = BOSS_BLINDS.slice();
  const picked = [];
  while (picked.length < 2 && pool.length > 0) {
    picked.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0].id);
  }
  state.bossChoices = picked;
  return picked;
}

export function pickBossBlind(state, bossId) {
  const boss = BOSS_BLINDS.find((b) => b.id === bossId);
  if (!boss) return false;
  state.activeBossBlind = boss.id;
  state.anteRound = 3;
  state.anteScore = D(0);
  state.anteRollsLeft = Math.max(1, getMaxRollsPerRound(state) - (boss.id === 'short_hand' ? 1 : 0));
  state.runPhase = 'playing';
  return true;
}

export function leaveJokerShop(state) {
  if (state.runPhase !== 'shop') return false;
  state.anteScore = D(0);
  state.anteRollsLeft = getMaxRollsPerRound(state);
  state.runPhase = 'playing';
  return true;
}

export function isReincarnated(state) {
  return (state.reincarnations || 0) > 0;
}

export function getPhantasmUpgradeCost(upgradeId, level) {
  const upg = PHANTASM_UPGRADES.find((u) => u.id === upgradeId);
  if (!upg) return D(1, 1e15);
  return D(upg.baseCost).mul(D(upg.costScale).pow(level)).floor();
}

export function getMaxRollsPerRound(state) {
  return 5 + (state.phantasmUpgrades?.phExtraRolls || 0);
}

export function getJokerShopSize(state) {
  return 3 + (state.phantasmUpgrades?.phShopSlots || 0);
}

export function getAnteTarget(ante, round, bossId = null) {
  const a = Math.max(0, ante || 0);
  const rMult = round === 1 ? 1 : round === 2 ? 1.5 : 2.2;
  const wallMult = bossId === 'the_wall' ? 1.4 : 1;
  return D(120).mul(D(2.6).pow(a)).mul(rMult).mul(wallMult).floor();
}

export function rollJokerShop(state) {
  const owned = state.ownedJokers || [];
  const pool = REINCARNATION_JOKERS.filter((j) => !owned.includes(j.id));
  const size = Math.min(pool.length, getJokerShopSize(state));
  const picked = [];
  while (picked.length < size && pool.length > 0) {
    const idx = Math.floor(Math.random() * pool.length);
    picked.push(pool.splice(idx, 1)[0].id);
  }
  state.jokerShop = picked;
  return picked;
}

export function rerollJokerShop(state) {
  if (D(state.soulPoints || 0).lt(3)) return false;
  state.soulPoints = D(state.soulPoints).sub(3);
  rollJokerShop(state);
  return true;
}

function hasPalindrome3(s) {
  for (let i = 0; i <= s.length - 3; i++) {
    if (s[i] === s[i + 2]) return true;
  }
  return false;
}

export function startNewReincarnationRun(state) {
  state.ante = 0;
  state.anteRound = 1;
  state.anteRollsLeft = getMaxRollsPerRound(state);
  state.anteScore = D(0);
  state.runRoundsCleared = 0;
  state.runBestRoll = D(0);
  state.runGameOver = null;
  state.runPhase = 'playing';
  state.activeBossBlind = null;
  state.bossChoices = [];
  state.ownedJokers = [];
  state.slotEnchants = Array(MAX_LENGTH).fill(null);
  state.soulPoints = D(15 + (state.phantasmUpgrades?.phStartSoul || 0) * 10);
  rollJokerShop(state);
}

export const REINC_RARITY_SCORE = {
  common: 10,
  rare: 30,
  epic: 80,
  legendary: 200,
  mythic: 500,
  unknown: 1500
};

export function getReincarnationRuleScore(rarity) {
  return REINC_RARITY_SCORE[rarity] || 10;
}

export function evaluateReincarnatedRoll(roll, matches, state) {
  if (state.runGameOver || state.runPhase !== 'playing') {
    return { score: D(0), mult: D(1), shattered: [], roundCleared: false, roundFailed: false, soulGained: D(0), phantasmGained: D(0), triggers: [] };
  }
  if (!state.unlockedRules || state.unlockedRules.length < RULES.length) {
    state.unlockedRules = RULES.map((r) => r.id);
  }

  let rawBase = D(0);
  for (const m of matches) {
    rawBase = rawBase.add(getReincarnationRuleScore(m.rarity));
  }
  if (rawBase.lte(0)) rawBase = D(5);

  let mult = D(1 + (state.phantasmUpgrades?.phBaseMult || 0) * 0.5);
  const triggers = [];
  const shattered = [];
  const enchants = state.slotEnchants || Array(MAX_LENGTH).fill(null);

  let goldHits = 0;
  let steelCount = 0;
  let glassHits = 0;
  let chromeHits = 0;

  for (let i = 0; i < MAX_LENGTH; i++) {
    const ench = enchants[i];
    if (!ench) continue;
    const ch = roll.slots[i];
    if (ench === 'steel') {
      steelCount++;
    } else if (ch !== null) {
      if (ench === 'gold') goldHits++;
      if (ench === 'chrome' && /\d/.test(ch)) chromeHits++;
      if (ench === 'glass') {
        glassHits++;
        if (Math.random() < 0.15) {
          enchants[i] = null;
          shattered.push(i + 1);
        }
      }
    }
  }

  if (goldHits > 0) {
    mult = mult.mul(1 + goldHits * 0.5);
    triggers.push(`Gold ×${(1 + goldHits * 0.5).toFixed(2)}`);
  }
  if (steelCount > 0) {
    mult = mult.mul(1 + steelCount * 0.25);
    triggers.push(`Steel ×${(1 + steelCount * 0.25).toFixed(2)}`);
  }
  const boss = state.activeBossBlind;
  if (chromeHits > 0 && boss !== 'no_digits') {
    mult = mult.mul(1 + chromeHits);
    triggers.push(`Chrome ×${1 + chromeHits}`);
  }
  if (glassHits > 0) {
    const gMult = Math.pow(2, glassHits);
    mult = mult.mul(gMult);
    triggers.push(`Glass ×${gMult}`);
  }

  const jokers = state.ownedJokers || [];
  const s = roll.activeString || '';

  if (jokers.includes('digit_greed') && boss !== 'no_digits') {
    const digits = (s.match(/\d/g) || []).length;
    if (digits > 0) {
      const m = 1 + digits * 0.25;
      mult = mult.mul(m);
      triggers.push(`🔢 ×${m.toFixed(2)}`);
    }
  }
  if (jokers.includes('void_walker') && roll.noneCount > 0) {
    const m = 1 + roll.noneCount * 0.4;
    mult = mult.mul(m);
    triggers.push(`🕳️ ×${m.toFixed(2)}`);
  }
  if (jokers.includes('case_chaos') && /[A-Z]/.test(s) && /[a-z]/.test(s)) {
    mult = mult.mul(2);
    triggers.push('🎭 ×2');
  }
  if (jokers.includes('rule_cascade') && matches.length > 0) {
    const m = D(1.35).pow(matches.length);
    mult = mult.mul(m);
    triggers.push(`⛓️ ×${m.toNumber().toFixed(2)}`);
  }
  if (jokers.includes('palindrome_echo') && hasPalindrome3(s)) {
    mult = mult.mul(3);
    triggers.push('🪞 ×3');
  }
  if (jokers.includes('steel_reserve') && steelCount > 0) {
    const m = Math.pow(1.5, steelCount);
    mult = mult.mul(m);
    triggers.push(`🛡️ ×${m.toFixed(2)}`);
  }
  if (jokers.includes('glass_cannon') && enchants.includes('glass')) {
    mult = mult.mul(2.5);
    triggers.push('💎 ×2.5');
  }

  const score = rawBase.mul(mult).mul(boss === 'the_dampener' ? 0.75 : 1).round();
  if (score.gt(state.runBestRoll || 0)) state.runBestRoll = score;

  state.anteScore = D(state.anteScore || 0).add(score);
  state.anteRollsLeft = Math.max(0, (state.anteRollsLeft ?? getMaxRollsPerRound(state)) - 1);

  const target = getAnteTarget(state.ante || 0, state.anteRound || 1, boss);
  let roundCleared = false;
  let roundFailed = false;
  let soulGained = D(0);
  let phantasmGained = D(0);

  if (state.anteScore.gte(target)) {
    roundCleared = true;
    state.runRoundsCleared = (state.runRoundsCleared || 0) + 1;
    const harvesterMult = jokers.includes('soul_harvester') ? 1.5 : 1;
    const bossDef = BOSS_BLINDS.find((b) => b.id === boss);
    const bossBonus = bossDef ? bossDef.bonusSoul : 0;
    soulGained = D(5 + (state.ante || 0) * 4 + state.anteRollsLeft * 2 + bossBonus).mul(harvesterMult).floor();
    state.soulPoints = D(state.soulPoints || 0).add(soulGained);

    if ((state.anteRound || 1) === 1) {
      // Small Blind cleared -> Shop -> Big Blind
      state.anteRound = 2;
      state.runPhase = 'shop';
      rollJokerShop(state);
    } else if ((state.anteRound || 1) === 2) {
      // Big Blind cleared -> Pick a Boss Blind!
      state.runPhase = 'boss_pick';
      rollBossChoices(state);
    } else {
      // Boss Blind cleared -> Next Ante -> Shop!
      state.ante = (state.ante || 0) + 1;
      state.anteRound = 1;
      state.activeBossBlind = null;
      state.runPhase = 'shop';
      rollJokerShop(state);
    }
    state.anteScore = D(0);
    state.anteRollsLeft = getMaxRollsPerRound(state);
  } else if (state.anteRollsLeft <= 0) {
    roundFailed = true;
    state.runPhase = 'gameover';
    const cleared = state.runRoundsCleared || 0;
    const anteReached = state.ante || 0;
    phantasmGained = cleared > 0 || anteReached > 0
      ? D(Math.max(1, Math.floor(Math.pow(anteReached + 1, 1.5) * (1 + cleared * 0.35))))
      : D(1);
    state.phantasm = D(state.phantasm || 0).add(phantasmGained);
    state.runGameOver = {
      ante: anteReached,
      round: state.anteRound || 1,
      roundsCleared: cleared,
      bestRoll: state.runBestRoll,
      phantasmGained
    };
  }

  return { score, mult, shattered, roundCleared, roundFailed, soulGained, phantasmGained, triggers };
}

export function buyJoker(state, jokerId) {
  if (!Array.isArray(state.ownedJokers)) state.ownedJokers = [];
  if (state.ownedJokers.length >= MAX_JOKERS) return false;
  if (state.ownedJokers.includes(jokerId)) return false;
  const j = REINCARNATION_JOKERS.find((x) => x.id === jokerId);
  if (!j || D(state.soulPoints || 0).lt(j.cost)) return false;
  state.soulPoints = D(state.soulPoints).sub(j.cost);
  state.ownedJokers.push(jokerId);
  state.jokerShop = (state.jokerShop || []).filter((id) => id !== jokerId);
  return true;
}

export function sellJoker(state, jokerId) {
  if (!Array.isArray(state.ownedJokers)) return false;
  const idx = state.ownedJokers.indexOf(jokerId);
  if (idx === -1) return false;
  const j = REINCARNATION_JOKERS.find((x) => x.id === jokerId);
  state.ownedJokers.splice(idx, 1);
  if (j) state.soulPoints = D(state.soulPoints || 0).add(Math.floor(j.cost * 0.5));
  return true;
}

export function enchantSlot(state, slotIdx, enchantId) {
  if (slotIdx < 0 || slotIdx >= MAX_LENGTH) return false;
  const ench = SLOT_ENCHANTS[enchantId];
  if (!ench || D(state.soulPoints || 0).lt(ench.cost)) return false;
  if (!Array.isArray(state.slotEnchants) || state.slotEnchants.length !== MAX_LENGTH) {
    state.slotEnchants = Array(MAX_LENGTH).fill(null);
  }
  state.soulPoints = D(state.soulPoints).sub(ench.cost);
  state.slotEnchants[slotIdx] = enchantId;
  return true;
}

export function performReincarnation(state, force = false) {
  if (!force && D(state.crystalPoints || 0).lt(REINCARNATE_CS_REQ)) return false;
  state.reincarnations = (state.reincarnations || 0) + 1;
  state.autoEnabled = false;
  state.instantEnabled = true;
  state.unlockedRules = RULES.map((r) => r.id);
  startNewReincarnationRun(state);
  return true;
}
