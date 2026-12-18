import { D } from '../bignum.js';
import { CHARSET } from '../data.js';
import { isReincarnated } from './reincarnate.js';
import { hasAstralMilestone, hasHorizon } from './nebula.js';

export const RIFT_BOSSES = [
  {
    id: 'rift_digit',
    name: 'the silicon maw',
    weaknessText: 'requires 3+ digits (0-9) to count',
    checkWeakness: (s) => (s.match(/\d/g) || []).length >= 3
  },
  {
    id: 'rift_unique',
    name: 'the prism weaver',
    weaknessText: 'all characters must be unique to count',
    checkWeakness: (s) => s.length > 0 && new Set(s).size === s.length
  },
  {
    id: 'rift_case',
    name: 'the twin eclipse',
    weaknessText: 'both cases & 6+ uppercase must exist to count',
    checkWeakness: (s) => /[a-z]/.test(s) && (s.match(/[A-Z]/g) || []).length >= 6
  },
  {
    id: 'rift_echo',
    name: 'the echo sovereign',
    weaknessText: 'must contain a 3+ char palindrome or 2+ double chars to count',
    checkWeakness: (s) => {
      if ((s.match(/(.)\1/g) || []).length >= 2) return true;
      for (let i = 0; i <= s.length - 3; i++) {
        if (s[i] === s[i + 2]) return true;
      }
      return false;
    }
  },
  {
    id: 'rift_hex',
    name: 'the hex arbiter',
    weaknessText: 'at least 8 characters must be valid hex (0-9, a-f, A-F) to count',
    checkWeakness: (s) => (s.match(/[0-9a-fA-F]/g) || []).length >= 8
  },
  {
    id: 'rift_novowel',
    name: 'the silent void',
    weaknessText: 'must contain zero vowels (a, e, i, o, u) to count',
    checkWeakness: (s) => s.length > 0 && !/[aeiouAEIOU]/.test(s)
  },
  {
    id: 'rift_vowel',
    name: 'the harmonic choir',
    weaknessText: 'must contain at least 5 vowels (a, e, i, o, u) to count',
    checkWeakness: (s) => (s.match(/[aeiouAEIOU]/g) || []).length >= 5
  },
  {
    id: 'rift_short',
    name: 'the compressor',
    weaknessText: 'string length must be 12 or shorter to count',
    checkWeakness: (s) => s.length <= 12
  },
  {
    id: 'rift_full',
    name: 'the monolith',
    weaknessText: 'string must be 16 chars long (zero [None]s) to count',
    checkWeakness: (s) => s.length === 16
  },
  {
    id: 'rift_sandwich',
    name: 'the mirror lord',
    weaknessText: 'must contain an aba sandwich pattern to count',
    checkWeakness: (s) => /(.).\1/.test(s)
  }
];

export const RIFT_RELICS = [
  { id: 'biasDigits', name: 'digit magnet', desc: '+25% roll weight for digits (0-9) in R1 per level.', baseCost: 3, costScale: 1.8, maxLevel: 10 },
  { id: 'biasUpper', name: 'upper surge', desc: '+25% roll weight for uppercase (A-Z) in R1 per level.', baseCost: 3, costScale: 1.8, maxLevel: 10 },
  { id: 'biasLower', name: 'lower flow', desc: '+25% roll weight for lowercase (a-z) in R1 per level.', baseCost: 3, costScale: 1.8, maxLevel: 10 },
  { id: 'relicWeakness', name: 'weakness amplifier', desc: '+50% bonus score when hitting a Rift Boss weakness per level.', baseCost: 5, costScale: 2.2, maxLevel: 10 },
  { id: 'relicShards', name: 'rift harvester', desc: '+50% Rift Shards (RS) earned from Rift Bosses per level.', baseCost: 8, costScale: 2.4, maxLevel: 10 },
  { id: 'relicNb', name: 'cosmic fracture', desc: 'doubles Nebula (NB) gain per level.', baseCost: 10, costScale: 2.6, maxLevel: 15 },
  { id: 'relicMass', name: 'event devourer', desc: 'multiplies Black Hole Mass gained from feeding by 2.5x per level.', baseCost: 12, costScale: 2.6, maxLevel: 15 },
  { id: 'riftJokerPack', name: 'rift boss joker pack', desc: 'unlocks 2 Rift Mythic Jokers in the Joker Shop & Index.', baseCost: 50, costScale: 1, maxLevel: 1 }
];

export function isRiftUnlocked(state) {
  return isReincarnated(state) && (
    (hasAstralMilestone(state, 2500) && hasHorizon(state, 100000)) ||
    (state.riftBossesDefeated || 0) > 0 ||
    D(state.riftShards || 0).gt(0)
  );
}

export function getRiftBossForAnte(ante) {
  const idx = Math.max(0, Math.floor(ante / 5) - 1) % RIFT_BOSSES.length;
  return RIFT_BOSSES[idx];
}

export function getRiftRelicCost(id, level) {
  const r = RIFT_RELICS.find((x) => x.id === id);
  if (!r) return D(1e9);
  return D(r.baseCost).mul(D(r.costScale).pow(level)).floor();
}

export function getRiftNbMult(state) {
  return D(2).pow(state.riftRelics?.relicNb || 0);
}

export function getRiftMassMult(state) {
  return D(2.5).pow(state.riftRelics?.relicMass || 0);
}

export function getRiftShardReward(ante, state) {
  const tier = Math.max(1, Math.floor(ante / 5));
  const mult = 1 + (state.riftRelics?.relicShards || 0) * 0.5;
  return D(tier * 3).mul(mult).floor();
}

export function pickR1BiasedChar(state) {
  const dW = 1 + (state.riftRelics?.biasDigits || 0) * 0.25;
  const uW = 1 + (state.riftRelics?.biasUpper || 0) * 0.25;
  const lW = 1 + (state.riftRelics?.biasLower || 0) * 0.25;
  if (dW === 1 && uW === 1 && lW === 1) {
    return CHARSET[Math.floor(Math.random() * CHARSET.length)];
  }
  const totalDigit = 10 * dW;
  const totalUpper = 26 * uW;
  const totalLower = 26 * lW;
  let r = Math.random() * (totalDigit + totalUpper + totalLower);
  if (r < totalDigit) {
    return '0123456789'[Math.floor(Math.random() * 10)];
  }
  r -= totalDigit;
  if (r < totalUpper) {
    return 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(Math.random() * 26)];
  }
  return 'abcdefghijklmnopqrstuvwxyz'[Math.floor(Math.random() * 26)];
}
