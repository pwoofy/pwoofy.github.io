import { D } from '../bignum.js';
import { MAX_LENGTH, PHANTASM_UPGRADES, REINCARNATE_CS_REQ, REINCARNATION_JOKERS, RULES, SLOT_ENCHANTS } from '../data.js';
import { getStarChartBonuses } from './helix.js';
import { getMaxJokers, getNebulaScoreMult, hasAstralMilestone, hasHorizon } from './nebula.js';
import { RIFT_BOSSES, getRiftBossForAnte, getRiftShardReward, isRiftUnlocked } from './rift.js';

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

export const JOKER_RARITY_WEIGHTS = {
  common: 50,
  rare: 28,
  epic: 14,
  legendary: 6,
  mythic: 2
};

export function isJokerUnlocked(joker, state) {
  if (!joker.unlockPack) return true;
  if (joker.unlockPack === 'phantasm') return (state.phantasmUpgrades?.phJokerPack || 0) > 0;
  if (joker.unlockPack === 'phantasm2') return (state.phantasmUpgrades?.phJokerPack2 || 0) > 0;
  if (joker.unlockPack === 'helix') return (state.helixUpgrades?.hxJokerPack || 0) > 0;
  if (joker.unlockPack === 'helix2') return (state.helixUpgrades?.hxJokerPack2 || 0) > 0;
  if (joker.unlockPack === 'sf') return (state.sfUpgrades?.sfJokerPack || 0) > 0;
  if (joker.unlockPack === 'sf2') return (state.sfUpgrades?.sfJokerPack2 || 0) > 0;
  if (joker.unlockPack === 'nebula') return (state.nebulaUpgrades?.nbJokerPack || 0) > 0;
  if (joker.unlockPack === 'nebula2') return (state.nebulaUpgrades?.nbJokerPack2 || 0) > 0;
  if (joker.unlockPack === 'rift') return (state.riftRelics?.riftJokerPack || 0) > 0;
  if (joker.unlockPack === 'astral6') return hasAstralMilestone(state, 2500);
  if (joker.unlockPack === 'horizon4') return hasHorizon(state, 100000);
  return true;
}

export function rollJokerShop(state) {
  const owned = state.ownedJokers || [];
  const pool = REINCARNATION_JOKERS.filter((j) => !owned.includes(j.id) && isJokerUnlocked(j, state));
  const size = Math.min(pool.length, getJokerShopSize(state));
  const picked = [];
  while (picked.length < size && pool.length > 0) {
    const totalW = pool.reduce((sum, j) => sum + (JOKER_RARITY_WEIGHTS[j.rarity] || 20), 0);
    let r = Math.random() * totalW;
    let chosenIdx = 0;
    for (let i = 0; i < pool.length; i++) {
      r -= (JOKER_RARITY_WEIGHTS[pool[i].rarity] || 20);
      if (r <= 0) {
        chosenIdx = i;
        break;
      }
    }
    picked.push(pool.splice(chosenIdx, 1)[0].id);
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
        if (!hasAstralMilestone(state, 5) && Math.random() < 0.15) {
          enchants[i] = null;
          shattered.push(i + 1);
        }
      }
    }
  }

  if (goldHits > 0) {
    mult = mult.mul(1 + goldHits * 0.75);
    triggers.push(`Gold ×${(1 + goldHits * 0.75).toFixed(2)}`);
  }
  if (steelCount > 0) {
    mult = mult.mul(1 + steelCount * 0.25);
    triggers.push(`Steel ×${(1 + steelCount * 0.25).toFixed(2)}`);
  }
  const boss = state.activeBossBlind;
  if (chromeHits > 0 && boss !== 'no_digits') {
    const cMult = Math.pow(1.6, chromeHits);
    mult = mult.mul(cMult);
    triggers.push(`Chrome ×${cMult.toFixed(2)}`);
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
    const m = 1 + steelCount * 0.45;
    mult = mult.mul(m);
    triggers.push(`🛡️ ×${m.toFixed(2)}`);
  }
  if (jokers.includes('glass_cannon') && enchants.includes('glass')) {
    mult = mult.mul(2.5);
    triggers.push('💎 ×2.5');
  }
  if (jokers.includes('volt_striker') && boss !== 'no_digits') {
    const digits = (s.match(/\d/g) || []).length;
    if (digits >= 3) {
      mult = mult.mul(2.2);
      triggers.push('⚡ ×2.2');
    }
  }
  if (jokers.includes('chaos_engine') && s.length > 0 && new Set(s).size === s.length) {
    mult = mult.mul(3.5);
    triggers.push('🎲 ×3.5');
  }
  if (jokers.includes('combo_furnace')) {
    const highCount = matches.filter((m) => m.rarity !== 'common').length;
    if (highCount > 0) {
      const m = D(1.6).pow(highCount);
      mult = mult.mul(m);
      triggers.push(`🔥 ×${m.toNumber().toFixed(2)}`);
    }
  }
  if (jokers.includes('helix_resonator')) {
    mult = mult.mul(4);
    triggers.push('🧬 ×4');
  }
  if (jokers.includes('starlight_echo') && roll.noneCount === 0 && s.length === 16) {
    mult = mult.mul(5);
    triggers.push('🌟 ×5');
  }
  if (jokers.includes('ante_sovereign')) {
    const m = 1 + (state.ante || 0) * 0.8;
    mult = mult.mul(m);
    triggers.push(`👑 ×${m.toFixed(2)}`);
  }
  if (jokers.includes('singularity_joker') && matches.length >= 5) {
    mult = mult.mul(8);
    triggers.push('🌌 ×8');
  }
  if (jokers.includes('supernova_core')) {
    const enchCount = enchants.filter(Boolean).length;
    if (enchCount >= 4) {
      mult = mult.mul(15);
      triggers.push('☄️ ×15');
    }
  }
  if (jokers.includes('reality_weaver')) {
    mult = mult.mul(25);
    triggers.push('♾️ ×25');
  }
  if (jokers.includes('astral_weaver') && roll.noneCount === 0 && matches.length >= 4) {
    mult = mult.mul(40);
    triggers.push('🌠 ×40');
  }
  if (jokers.includes('cosmic_anchor')) {
    const m = 1 + (state.totalNebulas || 0) * 2;
    mult = mult.mul(m);
    triggers.push(`🪐 ×${m}`);
  }
  if (jokers.includes('event_horizon_joker')) {
    mult = mult.mul(75);
    triggers.push('⚫ ×75');
  }
  if (jokers.includes('rift_breaker') && (state.anteRound === 3 || state.activeBossBlind || state.activeRiftBoss)) {
    mult = mult.mul(100);
    triggers.push('⚡ ×100');
  }
  if (jokers.includes('phantom_king')) {
    mult = mult.mul(6);
    triggers.push('👻 ×6');
  }
  if (jokers.includes('storm_caller') && boss !== 'no_digits') {
    const dCnt = (s.match(/\d/g) || []).length;
    const lCnt = (s.match(/[a-zA-Z]/g) || []).length;
    if (dCnt >= 4 && lCnt >= 4) {
      mult = mult.mul(12);
      triggers.push('🌩️ ×12');
    }
  }
  if (jokers.includes('dna_overlord')) {
    mult = mult.mul(20);
    triggers.push('🧬 ×20');
  }
  if (jokers.includes('pulsar_twin') && /(.)\1/.test(s)) {
    mult = mult.mul(35);
    triggers.push('✨ ×35');
  }
  if (jokers.includes('quasar_engine')) {
    mult = mult.mul(60);
    triggers.push('🌠 ×60');
  }
  if (jokers.includes('prism_monarch') && enchants.filter(Boolean).length >= 8) {
    mult = mult.mul(120);
    triggers.push('💎 ×120');
  }
  if (jokers.includes('nebula_drifter')) {
    mult = mult.mul(50);
    triggers.push('🌌 ×50');
  }
  if (jokers.includes('astral_oracle') && matches.length >= 4) {
    mult = mult.mul(90);
    triggers.push('🔮 ×90');
  }
  if (jokers.includes('void_emperor')) {
    mult = mult.mul(250);
    triggers.push('🕳️ ×250');
  }
  if (jokers.includes('galaxy_eater') && s.length === 16) {
    mult = mult.mul(500);
    triggers.push('☄️ ×500');
  }
  if (jokers.includes('rift_slayer') && (state.anteRound === 3 || state.activeBossBlind || state.activeRiftBoss)) {
    mult = mult.mul(300);
    triggers.push('⚔️ ×300');
  }
  if (jokers.includes('fracture_lord')) {
    const m = 1 + (state.riftBossesDefeated || 0) * 15;
    mult = mult.mul(m);
    triggers.push(`🩸 ×${m}`);
  }

  // Helix Star Chart & Nebula bonuses
  const chartBonuses = getStarChartBonuses(state);
  if (chartBonuses.scoreMult.gt(1)) {
    mult = mult.mul(chartBonuses.scoreMult);
    triggers.push(`✦ ×${chartBonuses.scoreMult.toNumber().toFixed(2)}`);
  }
  const nbScoreMult = getNebulaScoreMult(state);
  if (nbScoreMult.gt(1)) {
    mult = mult.mul(nbScoreMult);
    triggers.push(`🌌 NB ×${nbScoreMult.toNumber().toFixed(0)}`);
  }

  // Rift Boss strict requirement check
  const riftBoss = state.activeRiftBoss ? RIFT_BOSSES.find((b) => b.id === state.activeRiftBoss) : null;
  if (riftBoss) {
    if (riftBoss.checkWeakness(s)) {
      const wMult = 1 + (state.riftRelics?.relicWeakness || 0) * 0.5;
      if (wMult > 1) {
        mult = mult.mul(wMult);
        triggers.push(`💥 RIFT ×${wMult.toFixed(1)}`);
      }
    } else {
      mult = D(0);
      triggers.push('❌ BLOCKED (Rift requirement not met)');
    }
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
    const harvesterMult = (jokers.includes('soul_harvester') ? 1.5 : 1) * (jokers.includes('reality_weaver') ? 2 : 1);
    const bossDef = BOSS_BLINDS.find((b) => b.id === boss);
    const bossBonus = bossDef ? bossDef.bonusSoul : 0;
    const goldSoulBonus = Math.floor(enchants.filter((e) => e === 'gold').length / 4);
    soulGained = D(5 + (state.ante || 0) * 4 + state.anteRollsLeft * 2 + bossBonus + goldSoulBonus).mul(harvesterMult).mul(chartBonuses.soulMult).floor();
    state.soulPoints = D(state.soulPoints || 0).add(soulGained);

    if ((state.anteRound || 1) === 1) {
      // Small Blind cleared -> Shop -> Big Blind
      state.anteRound = 2;
      state.runPhase = 'shop';
      rollJokerShop(state);
    } else if ((state.anteRound || 1) === 2) {
      // Big Blind cleared -> Rift Boss every 5th Ante (if unlocked & enabled), else Pick Boss Blind
      if (isRiftUnlocked(state) && state.riftBossesEnabled !== false && (state.ante || 0) > 0 && (state.ante || 0) % 5 === 0) {
        const rb = getRiftBossForAnte(state.ante);
        state.activeRiftBoss = rb.id;
        state.activeBossBlind = null;
        state.anteRound = 3;
        state.runPhase = 'playing';
      } else {
        state.runPhase = 'boss_pick';
        rollBossChoices(state);
      }
    } else {
      // Boss Blind (or Rift Boss) cleared -> Next Ante -> Shop!
      if (state.activeRiftBoss) {
        const rsGain = getRiftShardReward(state.ante || 5, state);
        state.riftShards = D(state.riftShards || 0).add(rsGain);
        state.riftBossesDefeated = (state.riftBossesDefeated || 0) + 1;
        state.activeRiftBoss = null;
      }
      state.ante = (state.ante || 0) + 1;
      if (state.ante > (state.maxAnte || 0)) state.maxAnte = state.ante;
      state.anteRound = 1;
      state.activeBossBlind = null;
      state.runPhase = 'shop';
      rollJokerShop(state);
    }
    state.anteScore = D(0);
    state.anteRollsLeft = getMaxRollsPerRound(state);

    // If R1 Autoplay is active and we just entered shop, silently auto-buy & skip shop UI
    if (state.runPhase === 'shop' && state.r1AutoplayEnabled && (state.sfUpgrades?.r1Autoplay || 0) > 0) {
      const wishlist = state.r1AutoplayJokers || [];
      for (const jid of (state.jokerShop || [])) {
        if (wishlist.includes(jid)) buyJoker(state, jid);
      }
      if ((state.sfUpgrades?.r1AutoEnchant || 0) > 0) {
        const sl = state.slotEnchants || Array(MAX_LENGTH).fill(null);
        const useBlueprint = (state.sfUpgrades?.r1TargetAutoEnchant || 0) > 0 && Array.isArray(state.r1AutoEnchantSlots) && state.r1AutoEnchantSlots.some(Boolean);
        for (let i = 0; i < MAX_LENGTH; i++) {
          if (!sl[i]) {
            const targetEnch = useBlueprint ? state.r1AutoEnchantSlots[i] : (state.r1AutoEnchantType || 'gold');
            if (targetEnch && !enchantSlot(state, i, targetEnch)) break;
          }
        }
      }
      state.runPhase = 'playing';
    }
  } else if (state.anteRollsLeft <= 0) {
    roundFailed = true;
    state.runPhase = 'gameover';
    const cleared = state.runRoundsCleared || 0;
    const anteReached = state.ante || 0;
    phantasmGained = (cleared > 0 || anteReached > 0
      ? D(Math.max(1, Math.floor(Math.pow(anteReached + 1, 1.5) * (1 + cleared * 0.35))))
      : D(1)).mul(chartBonuses.phantasmMult).floor();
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
  if (state.ownedJokers.length >= getMaxJokers(state)) return false;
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
