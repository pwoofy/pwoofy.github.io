export const MAX_LENGTH = 16;
export const MIN_LENGTH = 4;
export const REBIRTH_THRESHOLD = 100000;
export const PRESTIGE_THRESHOLD = 25;
export const ASCENSION_POINTS_REQ = 1e15;
export const ASCENSION_ENTROPY_REQ = 1e39;
export const ASCENSION_PP_REQ = 1000;
export const CHARSET = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

export const SLOT_FILTER_ORDER = [null, 'lower', 'upper', 'digit', 'hex'];

export const SLOT_FILTERS = {
  lower: { label: 'a-z', chars: 'abcdefghijklmnopqrstuvwxyz' },
  upper: { label: 'A-Z', chars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' },
  digit: { label: '0-9', chars: '0123456789' },
  hex: { label: 'hex', chars: '0123456789abcdefABCDEF' }
};

export const RARITY_RANK = {
  common: 1,
  rare: 2,
  epic: 3,
  legendary: 4,
  mythic: 5,
  unknown: 6
};

export const MUTATOR_CHARGES_BY_RARITY = {
  common: 0,
  rare: 1,
  epic: 3,
  legendary: 8,
  mythic: 20,
  unknown: 50
};

export const SYNTH_TIERS = [
  { id: 0, name: 'tier 1 // byte synth', produces: 'entropy', baseCost: 250000, costScale: 4 },
  { id: 1, name: 'tier 2 // word synth', produces: 'tier 1 synths', baseCost: 5e6, costScale: 8 },
  { id: 2, name: 'tier 3 // block synth', produces: 'tier 2 synths', baseCost: 1.5e8, costScale: 16 },
  { id: 3, name: 'tier 4 // stream synth', produces: 'tier 3 synths', baseCost: 5e9, costScale: 32 }
];

export const ASCENSION_UPGRADES = [
  {
    id: 'ascendedRules',
    name: 'ascended catalog',
    desc: 'unlocks 6 new high-tier shop rules costing points, RP, PP, and AP.',
    baseCost: 1,
    costScale: 1,
    maxLevel: 1
  },
  {
    id: 'ascensionPower',
    name: 'ascension power',
    desc: 'multiplies your entire base multiplier by 2.5x per level.',
    baseCost: 2,
    costScale: 2.5,
    maxLevel: 15
  },
  {
    id: 'apPpSynergy',
    name: 'ascension resonance',
    desc: 'current unspent AP multiplies PP gained on prestige.',
    baseCost: 5,
    costScale: 3.2,
    maxLevel: 10
  },
  {
    id: 'keepPrestige',
    name: 'eternal machines',
    desc: 'keep the mutator and synthesizers unlocked after ascending.',
    baseCost: 10,
    costScale: 1,
    maxLevel: 1
  },
  {
    id: 'theCrucible',
    name: 'the crucible',
    desc: 'unlocks the trials tab: constrained challenge runs with permanent multipliers.',
    baseCost: 25,
    costScale: 1,
    maxLevel: 1
  },
    {
    id: 'apAmplifier',
    name: 'ap amplifier',
    desc: 'multiplies AP gained on ascension by 2.5x per level.',
    baseCost: 5,
    costScale: 3.5,
    maxLevel: 20
  },
  {
    id: 'synthOverdrive',
    name: 'synth overdrive',
    desc: 'multiplies all synthesizer speed by 10x per level.',
    baseCost: 15,
    costScale: 4.0,
    maxLevel: 15
  },
  {
    id: 'ppCascade',
    name: 'pp cascade',
    desc: 'multiplies PP gained on prestige by 3x per level.',
    baseCost: 50,
    costScale: 3.5,
    maxLevel: 15
  },
  {
    id: 'entropyExp',
    name: 'entropy exponent',
    desc: 'adds +0.35 to the entropy boost exponent per level.',
    baseCost: 250,
    costScale: 5.0,
    maxLevel: 10
  },  
  {
    id: 'passiveRp',
    name: 'passive rebirth',
    desc: 'generates +2% of your pending RP per second per level (works offline).',
    baseCost: 10,
    costScale: 3.0,
    maxLevel: 10
  }


];

export const AUTOBUYERS = [
  {
    id: 'autoRollUpg',
    name: 'auto-buy roll upgrades',
    desc: 'unlocks per-upgrade auto toggles for roll upgrades.',
    rpCost: 15,
    reqLayer: 'rebirth'
  },
  {
    id: 'autoPtRules',
    name: 'auto-buy point rules',
    desc: 'automatically unlocks affordable standard (point-only) shop rules.',
    rpCost: 25,
    reqLayer: 'rebirth',
    isRuleAuto: true
  },
  {
    id: 'autoRpUpg',
    name: 'auto-buy RP upgrades',
    desc: 'unlocks per-upgrade auto toggles for rebirth upgrades.',
    ppCost: 15,
    reqLayer: 'prestige'
  },
  {
    id: 'autoRpRules',
    name: 'auto-buy RP rules',
    desc: 'automatically unlocks affordable rebirth shop rules.',
    ppCost: 25,
    reqLayer: 'prestige',
    isRuleAuto: true
  },
  {
    id: 'autoMutUpg',
    name: 'auto-buy mutator upgrades',
    desc: 'unlocks per-upgrade auto toggles for mutator upgrades.',
    apCost: 3,
    reqLayer: 'ascension'
  },
  {
    id: 'autoSynths',
    name: 'auto-buy synths & tickspeed',
    desc: 'unlocks per-tier auto toggles for synths and tickspeed.',
    apCost: 5,
    reqLayer: 'ascension'
  },
  {
    id: 'autoPpUpg',
    name: 'auto-buy PP upgrades',
    desc: 'unlocks per-upgrade auto toggles for prestige upgrades.',
    apCost: 8,
    reqLayer: 'ascension'
  },
  {
    id: 'autoPpRules',
    name: 'auto-buy PP rules',
    desc: 'automatically unlocks affordable prestige shop rules.',
    apCost: 10,
    reqLayer: 'ascension',
    isRuleAuto: true
  },
  {
    id: 'autoApRules',
    name: 'auto-buy AP rules',
    desc: 'automatically unlocks affordable ascension shop rules.',
    rapCost: 5,
    reqLayer: 'reascension',
    isRuleAuto: true
  },
  {
    id: 'autoApUpg',
    name: 'auto-buy AP upgrades',
    desc: 'unlocks per-upgrade auto toggles for ascension upgrades.',
    rapCost: 10,
    reqLayer: 'reascension'
  }

];



export const TRIALS = [
  {
    id: 't_no_void',
    name: 'full buffer',
    desc: '[None] chance is locked to 0% (every roll is strictly 16 chars).',
    goal: 1e9,
    rewardText: '×3.00 to all points'
  },
  {
    id: 't_no_filters',
    name: 'pure chaos',
    desc: 'slot filters and the mutator are disabled.',
    goal: 1e11,
    rewardText: '×2.00 AP gain'
  },
  {
    id: 't_no_synths',
    name: 'analog era',
    desc: 'synthesizers and entropy boost are disabled.',
    goal: 1e10,
    rewardText: '×4.00 synth speed'
  },
  {
    id: 't_high_only',
    name: 'elitist',
    desc: 'only epic, legendary, mythic, and unknown rules award points.',
    goal: 1e12,
    rewardText: '×5.00 points & ×1.50 AP'
  }
];

export const UPGRADES = [
  {
    id: 'pointMulti',
    name: 'more points',
    desc: '+25% points from every roll.',
    baseCost: 15,
    costScale: 1.65,
    maxLevel: 50
  },
  {
    id: 'cooldown',
    name: 'faster cooldown',
    desc: 'cuts roll cooldown by 12% per level.',
    baseCost: 25,
    costScale: 1.8,
    maxLevel: 15
  },
  {
    id: 'revealSpeed',
    name: 'faster animation',
    desc: 'characters lock in quicker.',
    baseCost: 20,
    costScale: 1.7,
    maxLevel: 12
  },
  {
    id: 'voidBias',
    name: 'more [None]s',
    desc: '+4% chance per level to roll [None] at the start (shorter strings).',
    baseCost: 40,
    costScale: 1.9,
    maxLevel: 12
  },
  {
    id: 'indexBonus',
    name: 'index mastery',
    desc: '+5% multiplier for each unique rule discovered in the index, per level.',
    baseCost: 60,
    costScale: 2.1,
    maxLevel: 10
  },
  {
    id: 'comboBonus',
    name: 'multi-match bonus',
    desc: '+10% multiplier per extra rule matched in the same roll, per level.',
    baseCost: 85,
    costScale: 2.0,
    maxLevel: 10
  },
  {
    id: 'luckyCrit',
    name: 'lucky roll',
    desc: '+5% chance per level for a roll to multiply its total points.',
    baseCost: 110,
    costScale: 2.1,
    maxLevel: 10
  },
  {
    id: 'autoRoll',
    name: 'auto-roller',
    desc: 'rolls automatically whenever cooldown is up.',
    baseCost: 150,
    costScale: 1,
    maxLevel: 1
  },
  {
    id: 'boostRare',
    name: 'rare amplifier',
    desc: '+25% base points for all Rare rules per level.',
    baseCost: 50000,
    costScale: 2.6,
    maxLevel: 25
  },
  {
    id: 'boostEpic',
    name: 'epic amplifier',
    desc: '+25% base points for all Epic rules per level.',
    baseCost: 250000,
    costScale: 2.8,
    maxLevel: 25
  },
  {
    id: 'boostHigh',
    name: 'high-tier amplifier',
    desc: '+30% base points for Legendary, Mythic, and Unknown rules per level.',
    baseCost: 1000000,
    costScale: 3.2,
    maxLevel: 25
  },
  {
    id: 'pointCompress',
    name: 'point compression',
    desc: '+15% rebirth points earned on your next rebirth per level.',
    baseCost: 2500000,
    costScale: 4.0,
    maxLevel: 20
  }
];

export const MUTATOR_UPGRADES = [
  {
    id: 'mutDiscount',
    name: 'cheaper edits',
    desc: 'reduces mutator edit cost by 20% per level.',
    baseCost: 500000,
    costScale: 2.4,
    maxLevel: 10
  },
  {
    id: 'mutPayout',
    name: 'mutator payout',
    desc: '+50% mutator cash-in points per level.',
    baseCost: 1000000,
    costScale: 2.6,
    maxLevel: 15
  },
  {
    id: 'mutCharges',
    name: 'charge resonance',
    desc: '+25% more mutation charges gained on cash-in per level.',
    baseCost: 2500000,
    costScale: 3.0,
    maxLevel: 10
  },
  {
    id: 'mutSynergy',
    name: 'edit synergy',
    desc: '+15% extra cash-in payout per edit made on a string, per level.',
    baseCost: 5000000,
    costScale: 3.2,
    maxLevel: 10
  }
];

export const REBIRTH_UPGRADES = [
  {
    id: 'rpPower',
    name: 'rebirth power',
    desc: 'permanently adds +1.00x to your base multiplier per level.',
    baseCost: 1,
    costScale: 2.0,
    maxLevel: 25
  },
  {
    id: 'rpGain',
    name: 'rp amplifier',
    desc: '+25% more rebirth points earned on rebirth per level.',
    baseCost: 2,
    costScale: 2.4,
    maxLevel: 10
  },
  {
    id: 'headStart',
    name: 'head start',
    desc: 'start every rebirth with +250 points per level.',
    baseCost: 1,
    costScale: 2.0,
    maxLevel: 10
  },
  {
    id: 'permCooldown',
    name: 'snappy base',
    desc: 'permanently reduces base cooldown by 15% per level.',
    baseCost: 2,
    costScale: 2.5,
    maxLevel: 5
  },
  {
    id: 'keepAuto',
    name: 'persistent auto',
    desc: 'keep the auto-roller unlocked after rebirthing.',
    baseCost: 2,
    costScale: 1,
    maxLevel: 1
  },
  {
    id: 'instantReveal',
    name: 'instant lock-in',
    desc: 'unlocks a toggle to skip the scramble animation completely.',
    baseCost: 3,
    costScale: 1,
    maxLevel: 1
  },
    {
    id: 'rpPointSynergy',
    name: 'rebirth resonance',
    desc: 'current unspent RP multiplies all roll points (scales logarithmically).',
    baseCost: 10,
    costScale: 3.0,
    maxLevel: 10
  }
];

export const PRESTIGE_UPGRADES = [
  {
    id: 'prestigePower',
    name: 'prestige power',
    desc: 'multiplies your entire base multiplier by 1.5x per level.',
    baseCost: 1,
    costScale: 2.2,
    maxLevel: 15
  },
  {
    id: 'rpSurge',
    name: 'rp surge',
    desc: 'permanently boosts rebirth points earned by +50% per level.',
    baseCost: 1,
    costScale: 2.0,
    maxLevel: 10
  },
  {
    id: 'narrowPool',
    name: 'narrow pool',
    desc: 'removes 2 characters from the end of the roll pool per level (better rare odds).',
    baseCost: 2,
    costScale: 2.6,
    maxLevel: 4
  },
  {
    id: 'critAmp',
    name: 'lucky amplifier',
    desc: 'increases lucky roll multiplier by +1x per level (base 2x).',
    baseCost: 2,
    costScale: 2.3,
    maxLevel: 5
  },
  {
    id: 'keepRpRules',
    name: 'memory bank',
    desc: 'keep all unlocked RP shop rules after prestiging.',
    baseCost: 2,
    costScale: 1,
    maxLevel: 1
  },
  {
    id: 'instantStart',
    name: 'instant start',
    desc: 'keep auto-roller and instant lock-in unlocked after prestiging.',
    baseCost: 3,
    costScale: 1,
    maxLevel: 1
  },
  {
    id: 'ppRpSynergy',
    name: 'prestige resonance',
    desc: 'current unspent PP multiplies RP gained on rebirth.',
    baseCost: 10,
    costScale: 3.0,
    maxLevel: 10
  },
  {
    id: 'mutator',
    name: 'the mutator',
    desc: 'unlocks the mutator tab to load past rolls and edit them with points for mutation charges.',
    baseCost: 25,
    costScale: 1,
    maxLevel: 1
  },
  {
    id: 'synthesizers',
    name: 'string synthesizers',
    desc: 'unlocks the synth tab: 4 cascading generator tiers that produce entropy to multiply roll points.',
    baseCost: 100,
    costScale: 1,
    maxLevel: 1
  },
  {
    id: 'slotFilters',
    name: 'slot filters',
    desc: '+1 active slot filter per level (click slots to bias pool; -15% multi per active filter).',
    baseCost: 1000,
    costScale: 2.5,
    maxLevel: 4
  }
];

export const MILESTONES = [
  {
    id: 'm_rolls_25',
    name: 'getting started',
    desc: 'complete 25 total rolls.',
    bonus: 0.1,
    check: (state) => state.totalRolls >= 25
  },
  {
    id: 'm_rolls_250',
    name: 'serial roller',
    desc: 'complete 250 total rolls.',
    bonus: 0.25,
    check: (state) => state.totalRolls >= 250
  },
  {
    id: 'm_rolls_2000',
    name: 'infinite monkeys',
    desc: 'complete 2,000 total rolls.',
    bonus: 0.5,
    check: (state) => state.totalRolls >= 2000
  },
  {
    id: 'm_index_8',
    name: 'pattern spotter',
    desc: 'discover 8 unique rules in the index.',
    bonus: 0.2,
    check: (state, discovered) => discovered >= 8
  },
  {
    id: 'm_index_16',
    name: 'regex brain',
    desc: 'discover 16 unique rules in the index.',
    bonus: 0.4,
    check: (state, discovered) => discovered >= 16
  },
  {
    id: 'm_index_24',
    name: 'completionist',
    desc: 'discover 24 unique rules in the index.',
    bonus: 1.0,
    check: (state, discovered) => discovered >= 24
  },
  {
    id: 'm_best_1k',
    name: 'four digits',
    desc: 'score at least 1,000 points in a single roll.',
    bonus: 0.2,
    check: (state) => state.bestRoll >= 1000
  },
  {
    id: 'm_best_25k',
    name: 'jackpot',
    desc: 'score at least 25,000 points in a single roll.',
    bonus: 0.5,
    check: (state) => state.bestRoll >= 25000
  },
  {
    id: 'm_rebirth_1',
    name: 'second wind',
    desc: 'complete your first rebirth.',
    bonus: 0.5,
    check: (state) => state.totalRebirths >= 1
  },
  {
    id: 'm_rebirth_5',
    name: 'loop veteran',
    desc: 'complete 5 rebirths.',
    bonus: 1.0,
    check: (state) => state.totalRebirths >= 5
  },
  {
    id: 'm_prestige_1',
    name: 'new layer',
    desc: 'complete your first prestige.',
    bonus: 1.5,
    check: (state) => state.totalPrestiges >= 1
  },
  {
    id: 'm_prestige_5',
    name: 'string theorist',
    desc: 'complete 5 prestiges.',
    bonus: 3.0,
    check: (state) => state.totalPrestiges >= 5
  },   {
    id: 'm_ascend_1',
    name: 'beyond prestige',
    desc: 'complete your first ascension.',
    bonus: 2.5,
    check: (state) => state.totalAscensions >= 1
  },
  {
    id: 'm_ascend_5',
    name: 'transcendent',
    desc: 'complete 5 ascensions.',
    bonus: 5.0,
    check: (state) => state.totalAscensions >= 5
  },
  {
    id: 'm_trial_1',
    name: 'tested',
    desc: 'complete your first ascension trial.',
    bonus: 2.0,
    check: (state) => state.completedTrials.length >= 1
  },
  {
    id: 'm_trial_all',
    name: 'crucible master',
    desc: 'complete all 4 ascension trials.',
    bonus: 5.0,
    check: (state) => state.completedTrials.length >= 4
  }

];

export const RULES = [
  {
    id: 'has_digit',
    name: 'has a number',
    desc: 'contains at least one digit (0-9).',
    points: 2,
    rarity: 'common',
    cost: 0,
    starter: true,
    check: (s) => /\d/.test(s)
  },
  {
    id: 'has_upper',
    name: 'has uppercase',
    desc: 'contains at least one uppercase letter (A-Z).',
    points: 2,
    rarity: 'common',
    cost: 0,
    starter: true,
    check: (s) => /[A-Z]/.test(s)
  },
  {
    id: 'has_lower',
    name: 'has lowercase',
    desc: 'contains at least one lowercase letter (a-z).',
    points: 2,
    rarity: 'common',
    cost: 0,
    starter: true,
    check: (s) => /[a-z]/.test(s)
  },
  {
    id: 'adj_pair',
    name: 'double char',
    desc: 'two identical characters right next to each other.',
    points: 12,
    rarity: 'common',
    cost: 0,
    starter: true,
    check: (s) => /(.)\1/.test(s)
  },
  {
    id: 'leading_void',
    name: 'starts with [None]',
    desc: 'at least one [None] at the front (length < 16).',
    points: 8,
    rarity: 'common',
    cost: 0,
    starter: true,
    check: (s, noneCount) => noneCount >= 1
  },
  {
    id: 'prime_len',
    name: 'prime length',
    desc: 'string length is a prime number (5, 7, 11, or 13).',
    points: 16,
    rarity: 'common',
    cost: 20,
    check: (s) => [5, 7, 11, 13].includes(s.length)
  },
  {
    id: 'starts_ends_same',
    name: 'same first & last',
    desc: 'first and last character match.',
    points: 35,
    rarity: 'rare',
    cost: 30,
    check: (s) => s.length >= 2 && s[0] === s[s.length - 1]
  },
  {
    id: 'sandwich',
    name: 'sandwich',
    desc: 'contains an aba pattern (same char separated by 1 char).',
    points: 32,
    rarity: 'rare',
    cost: 35,
    check: (s) => /(.).\1/.test(s)
  },
  {
    id: 'even_pos_digits',
    name: 'numbers on even spots',
    desc: 'has digits, and every digit is at an even index (0, 2, 4...).',
    points: 45,
    rarity: 'rare',
    cost: 45,
    check: (s) => {
      let found = false;
      for (let i = 0; i < s.length; i++) {
        if (/\d/.test(s[i])) {
          found = true;
          if (i % 2 !== 0) return false;
        }
      }
      return found;
    }
  },
  {
    id: 'balanced_case',
    name: 'balanced case',
    desc: 'has letters, and exact same count of uppercase and lowercase.',
    points: 50,
    rarity: 'rare',
    cost: 55,
    check: (s) => {
      const up = (s.match(/[A-Z]/g) || []).length;
      const lo = (s.match(/[a-z]/g) || []).length;
      return up > 0 && up === lo;
    }
  },
  {
    id: 'no_digits',
    name: 'all letters',
    desc: 'only letters (a-z, A-Z), no numbers.',
    points: 60,
    rarity: 'rare',
    cost: 65,
    check: (s) => /^[a-zA-Z]+$/.test(s)
  },
  {
    id: 'short_12',
    name: '12 chars or less',
    desc: 'string length is 12 or shorter.',
    points: 40,
    rarity: 'rare',
    cost: 75,
    check: (s) => s.length <= 12
  },
  {
    id: 'unique_chars',
    name: 'no dupes',
    desc: 'every character in the string is unique.',
    points: 55,
    rarity: 'rare',
    cost: 80,
    check: (s) => new Set(s).size === s.length
  },
  {
    id: 'no_vowels',
    name: 'no vowels',
    desc: 'zero vowels (a, e, i, o, u, any case) in the string.',
    points: 95,
    rarity: 'epic',
    cost: 140,
    check: (s) => !/[aeiouAEIOU]/.test(s)
  },
  {
    id: 'has_404',
    name: '404 not found',
    desc: 'contains "404" somewhere in the string.',
    points: 350,
    rarity: 'epic',
    cost: 180,
    check: (s) => s.includes('404')
  },
  {
    id: 'all_lower',
    name: 'all lowercase',
    desc: 'every character is lowercase (a-z).',
    points: 260,
    rarity: 'epic',
    cost: 200,
    requires: 'no_digits',
    check: (s) => /^[a-z]+$/.test(s)
  },
  {
    id: 'all_upper',
    name: 'ALL UPPERCASE',
    desc: 'every character is uppercase (A-Z).',
    points: 260,
    rarity: 'epic',
    cost: 200,
    requires: 'no_digits',
    check: (s) => /^[A-Z]+$/.test(s)
  },
  {
    id: 'short_8',
    name: '8 chars or less',
    desc: 'string length is 8 or shorter.',
    points: 180,
    rarity: 'epic',
    cost: 220,
    requires: 'short_12',
    check: (s) => s.length <= 8
  },
  {
    id: 'triple_repeat',
    name: 'triple in a row',
    desc: 'three identical characters side by side.',
    points: 450,
    rarity: 'epic',
    cost: 300,
    check: (s) => /(.)\1\1/.test(s)
  },
  {
    id: 'hex_only',
    name: 'valid hex',
    desc: 'only hex characters (0-9, a-f, A-F).',
    points: 750,
    rarity: 'legendary',
    cost: 500,
    requires: 'even_pos_digits',
    check: (s) => /^[0-9a-fA-F]+$/.test(s)
  },
  {
    id: 'short_4',
    name: '4 chars only',
    desc: 'string length is exactly 4 (12 leading [None]s).',
    points: 1500,
    rarity: 'legendary',
    cost: 900,
    requires: 'short_8',
    check: (s) => s.length === 4
  },
  {
    id: 'all_digits',
    name: 'all numbers',
    desc: 'every single character is a digit (0-9).',
    points: 2200,
    rarity: 'legendary',
    cost: 1200,
    requires: 'hex_only',
    check: (s) => /^\d+$/.test(s)
  },
  {
    id: 'palindrome',
    name: 'palindrome',
    desc: 'reads the exact same backwards.',
    points: 5000,
    rarity: 'mythic',
    cost: 2500,
    requires: 'starts_ends_same',
    check: (s) => s === s.split('').reverse().join('')
  },
  {
    id: 'mono_char',
    name: 'all the same char',
    desc: 'literally every character in the string is identical.',
    points: 50000,
    rarity: 'unknown',
    cost: 8000,
    requires: 'triple_repeat',
    check: (s) => new Set(s).size === 1
  },
  {
    id: 'rp_half_digits',
    name: '50/50 split',
    desc: 'exact same number of digits and letters.',
    points: 420,
    rarity: 'rare',
    cost: 0,
    rpCost: 1,
    requiresRebirth: true,
    check: (s) => {
      const digits = (s.match(/\d/g) || []).length;
      const letters = (s.match(/[a-zA-Z]/g) || []).length;
      return digits > 0 && digits === letters;
    }
  },
  {
    id: 'rp_alt_case',
    name: 'alternating case',
    desc: 'contains at least 4 letters, and letters strictly alternate upper/lower.',
    points: 900,
    rarity: 'epic',
    cost: 2500,
    rpCost: 1,
    requiresRebirth: true,
    check: (s) => {
      const letters = s.replace(/[^a-zA-Z]/g, '');
      if (letters.length < 4) return false;
      for (let i = 1; i < letters.length; i++) {
        const prevUpper = letters[i - 1] === letters[i - 1].toUpperCase();
        const currUpper = letters[i] === letters[i].toUpperCase();
        if (prevUpper === currUpper) return false;
      }
      return true;
    }
  },
  {
    id: 'rp_digit_prefix',
    name: 'numeric prefix',
    desc: 'starts with at least three digits in a row.',
    points: 1400,
    rarity: 'epic',
    cost: 5000,
    rpCost: 2,
    requiresRebirth: true,
    check: (s) => /^\d{3}/.test(s)
  },
  {
    id: 'rp_leet',
    name: 'l33t string',
    desc: 'only contains 0, 1, 3, 4, 5, 7, l, e, t, L, E, T.',
    points: 3200,
    rarity: 'legendary',
    cost: 10000,
    rpCost: 2,
    requiresRebirth: true,
    check: (s) => /^[013457letLET]+$/.test(s)
  },
  {
    id: 'rp_ascii_sorted',
    name: 'ascii sorted',
    desc: 'every character is in ascending ascii order.',
    points: 6500,
    rarity: 'legendary',
    cost: 15000,
    rpCost: 3,
    requiresRebirth: true,
    check: (s) => {
      for (let i = 1; i < s.length; i++) {
        if (s.charCodeAt(i) < s.charCodeAt(i - 1)) return false;
      }
      return true;
    }
  },
  {
    id: 'rp_quad_repeat',
    name: 'quadruple char',
    desc: 'four identical characters right next to each other.',
    points: 25000,
    rarity: 'mythic',
    cost: 50000,
    rpCost: 5,
    requiresRebirth: true,
    check: (s) => /(.)\1\1\1/.test(s)
  },
  {
    id: 'rp_binary',
    name: 'pure binary',
    desc: 'every character is strictly 0 or 1.',
    points: 80000,
    rarity: 'unknown',
    cost: 100000,
    rpCost: 8,
    requiresRebirth: true,
    check: (s) => /^[01]+$/.test(s)
  },
  {
    id: 'pp_hidden_pal',
    name: 'hidden palindrome',
    desc: 'contains a 4+ character palindrome anywhere inside the string.',
    points: 1800,
    rarity: 'epic',
    cost: 0,
    ppCost: 1,
    requiresPrestige: true,
    check: (s) => {
      for (let i = 0; i <= s.length - 4; i++) {
        const sub = s.slice(i, i + 4);
        if (sub[0] === sub[3] && sub[1] === sub[2]) return true;
      }
      return false;
    }
  },
  {
    id: 'pp_consonants',
    name: 'consonant wall',
    desc: 'all letters and zero vowels.',
    points: 5500,
    rarity: 'legendary',
    cost: 0,
    rpCost: 5,
    ppCost: 2,
    requiresPrestige: true,
    check: (s) => /^[b-df-hj-np-tv-zB-DF-HJ-NP-TV-Z]+$/.test(s)
  },
  {
    id: 'pp_reverse_ascii',
    name: 'reverse ascii',
    desc: 'every character is in descending ascii order.',
    points: 12000,
    rarity: 'legendary',
    cost: 0,
    rpCost: 10,
    ppCost: 3,
    requiresPrestige: true,
    check: (s) => {
      for (let i = 1; i < s.length; i++) {
        if (s.charCodeAt(i) > s.charCodeAt(i - 1)) return false;
      }
      return true;
    }
  },
  {
    id: 'pp_cloned_halves',
    name: 'cloned halves',
    desc: 'even length where the first half equals the second half.',
    points: 45000,
    rarity: 'mythic',
    cost: 0,
    rpCost: 15,
    ppCost: 3,
    requiresPrestige: true,
    check: (s) => {
      if (s.length % 2 !== 0) return false;
      const mid = s.length / 2;
      return s.slice(0, mid) === s.slice(mid);
    }
  },
  {
    id: 'pp_quint_repeat',
    name: 'quintuple char',
    desc: 'five identical characters right next to each other.',
    points: 250000,
    rarity: 'unknown',
    cost: 0,
    rpCost: 25,
    ppCost: 5,
    requiresPrestige: true,
    check: (s) => /(.)\1\1\1\1/.test(s)
  },
    {
    id: 'ap_full_16',
    name: 'full spectrum',
    desc: '16 chars long with at least 4 digits, 4 uppers, and 4 lowers.',
    points: 4000,
    rarity: 'epic',
    cost: 1e12,
    rpCost: 100,
    ppCost: 10,
    apCost: 1,
    requiresAscension: true,
    check: (s) => {
      if (s.length !== 16) return false;
      const d = (s.match(/\d/g) || []).length;
      const u = (s.match(/[A-Z]/g) || []).length;
      const l = (s.match(/[a-z]/g) || []).length;
      return d >= 4 && u >= 4 && l >= 4;
    }
  },
  {
    id: 'ap_double_pair',
    name: 'two distinct pairs',
    desc: 'contains at least two different adjacent pairs (e.g. aa...bb).',
    points: 8500,
    rarity: 'epic',
    cost: 5e14,
    ppCost: 50,
    apCost: 2,
    requiresAscension: true,
    check: (s) => {
      const pairs = new Set();
      for (let i = 1; i < s.length; i++) {
        if (s[i] === s[i - 1]) pairs.add(s[i]);
      }
      return pairs.size >= 2;
    }
  },
  {
    id: 'ap_alt_type',
    name: 'type switcher',
    desc: 'strictly alternates between letters and digits across the entire string.',
    points: 35000,
    rarity: 'legendary',
    cost: 1e14,
    rpCost: 250,
    ppCost: 25,
    apCost: 1,
    requiresAscension: true,
    check: (s) => {
      for (let i = 1; i < s.length; i++) {
        const a = /\d/.test(s[i - 1]);
        const b = /\d/.test(s[i]);
        if (a === b) return false;
      }
      return true;
    }
  },
  {
    id: 'ap_inc_digits',
    name: 'ascending digits',
    desc: 'contains at least 4 digits, and all digits appear in strictly increasing order.',
    points: 60000,
    rarity: 'legendary',
    rpCost: 500,
    ppCost: 100,
    apCost: 3,
    requiresAscension: true,
    check: (s) => {
      const digits = s.match(/\d/g) || [];
      if (digits.length < 4) return false;
      for (let i = 1; i < digits.length; i++) {
        if (digits[i] <= digits[i - 1]) return false;
      }
      return true;
    }
  },
  {
    id: 'ap_mirror_digits',
    name: 'numeric palindrome',
    desc: 'contains at least 4 digits, and the digits alone form a palindrome.',
    points: 180000,
    rarity: 'mythic',
    cost: 1e15,
    ppCost: 200,
    apCost: 4,
    requiresAscension: true,
    check: (s) => {
      const digits = (s.match(/\d/g) || []).join('');
      return digits.length >= 4 && digits === digits.split('').reverse().join('');
    }
  },
  {
    id: 'ap_edge_mirror',
    name: '16-char bookend mirror',
    desc: '16 chars long where the first 4 chars are the reverse of the last 4 chars.',
    points: 1000000,
    rarity: 'unknown',
    cost: 1e16,
    rpCost: 1000,
    ppCost: 500,
    apCost: 5,
    requiresAscension: true,
    check: (s) => {
      if (s.length !== 16) return false;
      return s.slice(0, 4) === s.slice(12).split('').reverse().join('');
    }
  }

];

// reascension stuff

export const REASCENSION_AP_REQ = 1e10;
export const REASCENSION_CB_REQ = 100;

export const REASCENSION_UPGRADES = [
  {
    id: 'realityFold',
    name: 'reality fold',
    desc: 'raises your entire point multiplier to ^1.08 per level.',
    baseCost: 1,
    costScale: 2.5,
    maxLevel: 10
  },
  {
    id: 'rapApSurge',
    name: 'ascension cascade',
    desc: 'multiplies AP gained on ascension by 5x per level.',
    baseCost: 1,
    costScale: 2.2,
    maxLevel: 10
  },
  {
    id: 'byteAmp',
    name: 'byte amplifier',
    desc: 'doubles compiled bytes earned from target specs per level.',
    baseCost: 1,
    costScale: 2.0,
    maxLevel: 12
  },
  {
    id: 'parallelCompiler',
    name: 'parallel compiler',
    desc: '+1 simultaneous target spec slot per level (max 3).',
    baseCost: 2,
    costScale: 3.0,
    maxLevel: 2
  },
  {
    id: 'eternalAscension',
    name: 'eternal ascension',
    desc: 'keep AP upgrades and autobuyers unlocked after re:ascending.',
    baseCost: 3,
    costScale: 1,
    maxLevel: 1
  },
  {
    id: 'rapApSynergy',
    name: 're:ascension resonance',
    desc: 'current unspent R:AP multiplies AP gained on ascension.',
    baseCost: 5,
    costScale: 3.5,
    maxLevel: 10
  },
    {
    id: 'theFirewall',
    name: 'the firewall',
    desc: 'unlocks the firewall tab: active 16-char combat gauntlet for FP and CB/R:AP synergy.',
    baseCost: 1000,
    costScale: 1,
    maxLevel: 1
  },
  {
    id: 'passivePp',
    name: 'passive prestige',
    desc: 'generates +2% of your pending PP per second per level (works offline).',
    baseCost: 15,
    costScale: 3.0,
    maxLevel: 10
  },
  {
    id: 'fwOverdrive',
    name: 'firewall overdrive',
    desc: '×2.5 Firewall ATK, DEF, and FP gain per level.',
    baseCost: 50,
    costScale: 2.8,
    maxLevel: 20
  },
  {
    id: 'fwSingularity',
    name: 'firewall singularity',
    desc: '×5 Firewall ATK & DEF and +0.02 Firewall exponent per level.',
    baseCost: 1e12,
    costScale: 10,
    maxLevel: 25
  },
  {
    id: 'rcHyperdrive',
    name: 'reboot hyperdrive',
    desc: '×4 Reboot Cycles (RC) and ×5 FP gain per level.',
    baseCost: 5e12,
    costScale: 12,
    maxLevel: 25
  }


];

export const COMPILER_CONDITIONS = [
  { id: 'len_le_10', label: 'length <= 10', check: (s) => s.length <= 10 },
  { id: 'len_ge_12', label: 'length >= 12', check: (s) => s.length >= 12 },
  { id: 'has_digit', label: 'contains a digit', check: (s) => /\d/.test(s) },
  { id: 'no_digit', label: 'no digits', check: (s) => !/\d/.test(s) },
  { id: 'has_pair', label: 'contains double char', check: (s) => /(.)\1/.test(s) },
  { id: 'start_upper', label: 'starts with uppercase', check: (s) => /^[A-Z]/.test(s) },
  { id: 'end_lower', label: 'ends with lowercase', check: (s) => /[a-z]$/.test(s) },
  { id: 'has_vowel', label: 'contains a vowel', check: (s) => /[aeiouAEIOU]/.test(s) },
  { id: 'two_digits', label: 'at least 2 digits', check: (s) => (s.match(/\d/g) || []).length >= 2 }
];

// firewall stuff

export const FIREWALL_UPGRADES = [
  {
    id: 'baseAtk',
    name: 'base attack',
    desc: '+5 base ATK per level.',
    baseCost: 10,
    costScale: 1.8,
    maxLevel: 50
  },
  {
    id: 'baseDef',
    name: 'base defense',
    desc: '+3 base DEF per level.',
    baseCost: 10,
    costScale: 1.8,
    maxLevel: 50
  },
  {
    id: 'atkMult',
    name: 'attack amplifier',
    desc: '+25% total ATK per level.',
    baseCost: 25,
    costScale: 2.1,
    maxLevel: 30
  },
  {
    id: 'defMult',
    name: 'defense amplifier',
    desc: '+25% total DEF per level.',
    baseCost: 25,
    costScale: 2.1,
    maxLevel: 30
  },
  {
    id: 'maxHp',
    name: 'hull plating',
    desc: '+30 Max HP per level.',
    baseCost: 15,
    costScale: 1.75,
    maxLevel: 50
  },
  {
    id: 'rapBoost',
    name: 'r:ap siphon',
    desc: '×2.5 R:AP gained on re:ascension per level.',
    baseCost: 50,
    costScale: 2.5,
    maxLevel: 30
  },
  {
    id: 'rcBoost',
    name: 'rc extractor',
    desc: '×1.75 Reboot Cycles (RC) gained on reboot per level.',
    baseCost: 1e12,
    costScale: 4.0,
    maxLevel: 30,
    reqStage: 150
  },
  {
    id: 'rcPower',
    name: 'rc overdrive',
    desc: '+0.12 to the RC passive ATK/DEF/FP boost exponent per level.',
    baseCost: 5e12,
    costScale: 5.0,
    maxLevel: 20,
    reqStage: 150
  },
  {
    id: 'atkDefExp',
    name: 'quantum payload',
    desc: '+0.015 Firewall ATK & DEF exponent per level.',
    baseCost: 2.5e13,
    costScale: 6.0,
    maxLevel: 20,
    reqStage: 150
  }
];

export const FIREWALL_MILESTONES = [
  { stage: 10, name: 'auto-battler lv.1', desc: 'auto-strikes every 1.5s & auto-advances on stage clear.' },
  { stage: 20, name: 'auto-battler lv.2', desc: 'auto-strikes every 1.2s & ×2 FP gain.' },
  { stage: 25, name: 'reboot unlocked', desc: 'unlocks the Reboot reset layer inside the Firewall.' },
  { stage: 30, name: 'auto-battler lv.3', desc: 'auto-strikes every 0.9s & +10% ATK/DEF per matched rule.' },
  { stage: 40, name: 'auto-battler lv.4', desc: 'auto-strikes every 0.7s & ×2 Reboot Cycles (RC).' },
  { stage: 50, name: 'auto-battler lv.5', desc: 'auto-strikes every 0.5s & unlocks FP Upgrades Autobuyer.' },
  { stage: 60, name: 'auto-battler lv.6', desc: 'auto-strikes every 0.4s & ×2 FP gain.' },
  { stage: 70, name: 'auto-battler lv.7', desc: 'auto-strikes every 0.3s & ×1.5 RC gain.' },
  { stage: 80, name: 'auto-battler lv.8', desc: 'auto-strikes every 0.22s & ×2 FP gain.' },
  { stage: 90, name: 'auto-battler lv.9', desc: 'auto-strikes every 0.15s & ×2 RC gain.' },
  { stage: 100, name: 'auto-battler lv.10 (max)', desc: '10 strikes/sec & 25% chance to double-strike.' },
  { stage: 150, name: 'tier 2 FP upgrades', desc: 'unlocks 3 new FP upgrades: RC Extractor, RC Overdrive, and Quantum Payload.' },
  { stage: 200, name: 'critical strikes', desc: 'main-game Lucky Crit chance now applies to Firewall ATK.' },
  { stage: 350, name: 'overflow damage', desc: 'excess kill damage carries over to the next enemy.' },
  { stage: 500, name: 'research (phase 2)', desc: 'unlocks Research: The Pipeline.' },
  { stage: 750, name: 'firewall exponent', desc: '^1.05 exponent to Firewall ATK & DEF.' },
  { stage: 1000, name: 'the matrix (phase 3)', desc: 'unlocks Research: The Matrix.' }
];

export const REBOOT_UPGRADES = [
  {
    id: 'kernelOverclock',
    name: 'kernel overclock',
    desc: '^1.04 exponent to Firewall ATK & DEF per level.',
    baseCost: 2,
    costScale: 2.6,
    maxLevel: 25
  },
  {
    id: 'exploitScaling',
    name: 'exploit scaling',
    desc: 'softens enemy HP, ATK, and DEF scaling per stage.',
    baseCost: 3,
    costScale: 3.0,
    maxLevel: 15
  },
  {
    id: 'gauntletCompress',
    name: 'gauntlet compression',
    desc: '-1 enemy required per stage (min 1).',
    baseCost: 5,
    costScale: 4.5,
    maxLevel: 4
  },
  {
    id: 'warmBoot',
    name: 'warm boot',
    desc: 'start at +15% of your highest ever stage after Reboot (max 75%).',
    baseCost: 4,
    costScale: 3.2,
    maxLevel: 5
  },
  {
    id: 'wallBreaker',
    name: 'wall breaker',
    desc: 'softens the Stage 750+ difficulty wall by 15% per level.',
    baseCost: 1e15,
    costScale: 10,
    maxLevel: 10
  },
  {
    id: 'fluxSync',
    name: 'flux sync',
    desc: '+20% to Flux\'s Firewall exponent bonus per level.',
    baseCost: 5e15,
    costScale: 15,
    maxLevel: 10
  },
  {
    id: 'omegaKernel',
    name: 'omega kernel',
    desc: '+0.10 Firewall ATK & DEF exponent and ×10 FP gain per level.',
    baseCost: 2.5e16,
    costScale: 20,
    maxLevel: 10
  }
];

export const PIPELINE_OPERATORS = [
  { id: 'reverse', name: 'reverse', desc: 'reverses the string.', starter: true },
  { id: 'swapCase', name: 'swap case', desc: 'flips a-z <-> A-Z.', starter: true },
  { id: 'caesar1', name: 'caesar +1', desc: 'shifts letters & digits by +1.', starter: true },
  { id: 'mirrorLeft', name: 'mirror left', desc: 'mirrors first half onto second half (makes palindrome).', starter: false },
  { id: 'stripVowels', name: 'strip vowels', desc: 'removes a, e, i, o, u (any case).', starter: false },
  { id: 'sortAscii', name: 'sort ascii', desc: 'sorts characters in ascending ASCII order.', starter: false },
  { id: 'caesar3', name: 'caesar +3', desc: 'shifts letters & digits by +3.', starter: false }
];

export const RESEARCH_UPGRADES = [
  {
    id: 'pipelineSlots',
    name: 'pipeline slots',
    desc: '+1 operator slot in the pipeline (2 -> 4).',
    baseCost: 10,
    costScale: 4.0,
    maxLevel: 2
  },
  {
    id: 'unlockOps',
    name: 'advanced operators',
    desc: 'unlocks Mirror Left, Strip Vowels, Sort ASCII, and Caesar +3 (1 per level).',
    baseCost: 8,
    costScale: 2.5,
    maxLevel: 4
  },
  {
    id: 'streakShield',
    name: 'streak shield',
    desc: 'allows rerolling a contract without resetting your pipeline streak.',
    baseCost: 25,
    costScale: 1,
    maxLevel: 1
  },
  {
    id: 'fluxAmp',
    name: 'flux amplifier',
    desc: '×1.5 Flux gained per contract.',
    baseCost: 15,
    costScale: 2.4,
    maxLevel: 20
  }
];

export const MATRIX_UPGRADES = [
  {
    id: 'diagonalTrace',
    name: 'diagonal trace',
    desc: 'allows tracing paths diagonally across the 4×4 grid.',
    baseCost: 15,
    costScale: 1,
    maxLevel: 1
  },
  {
    id: 'wildcardTiles',
    name: 'wildcard nodes',
    desc: '+1 wildcard tile per board (bridges any gap & +25% carve score).',
    baseCost: 25,
    costScale: 3.0,
    maxLevel: 4
  },
  {
    id: 'boardRerolls',
    name: 'grid reroll',
    desc: '+1 in-place reroll of remaining uncarved tiles per board.',
    baseCost: 10,
    costScale: 2.2,
    maxLevel: 5
  },
  {
    id: 'mcAmp',
    name: 'core resonance',
    desc: '×1.5 Matrix Cores (MC) gained per board cashout.',
    baseCost: 20,
    costScale: 2.5,
    maxLevel: 20
  }
];

export const DEFEAT_HIM_COST = 100000;

export const TRANSCENDENCE_UPGRADES = [
  {
    id: 'eternalLayers',
    name: 'eternal architecture',
    desc: 'keep Firewall, Research, and Matrix unlocked permanently after Transcending.',
    baseCost: 1,
    costScale: 1,
    maxLevel: 1
  },
  {
    id: 'cosmicScale',
    name: 'cosmic scale',
    desc: '×10 to all lower currencies (Points, RP, PP, AP, R:AP, FP, RC, Flux, MC) per level.',
    baseCost: 2,
    costScale: 3.0,
    maxLevel: 20
  },
  {
    id: 'loomThreads',
    name: 'loom capacity',
    desc: '+1 active Reality Thread slot in The Loom (1 -> 5).',
    baseCost: 3,
    costScale: 4.0,
    maxLevel: 4
  },
  {
    id: 'tpAmplifier',
    name: 'transcendent resonance',
    desc: '×2.5 TP gained on Transcendence per level.',
    baseCost: 5,
    costScale: 4.0,
    maxLevel: 20
  }
];

export const LOOM_THREADS = [
  { id: 'crimson', name: 'crimson thread', desc: '×50 Firewall ATK/DEF & ^1.06 Firewall exponent.' },
  { id: 'gilded', name: 'gilded thread', desc: '×1,000 Points, RP, and PP gain.' },
  { id: 'entropy', name: 'entropy thread', desc: '×1,000 Synth speed and AP gain.' },
  { id: 'byte', name: 'byte thread', desc: '×50 Compiled Bytes and R:AP gain.' },
  { id: 'flux', name: 'flux thread', desc: '×15 Flux gained per Research contract.' },
  { id: 'matrix', name: 'matrix thread', desc: '×8 Matrix Cores (MC) gained per board.' }
];

export const SINGULARITY_TP_REQ = 1000;

export const SINGULARITY_UPGRADES = [
  {
    id: 'eternalLoom',
    name: 'eternal loom',
    desc: 'keep Firewall, Research, Matrix, and Loom unlocked permanently after Singularity.',
    baseCost: 1,
    costScale: 1,
    maxLevel: 1
  },
  {
    id: 'tachyonAmp',
    name: 'tachyon accelerator',
    desc: '×5 Tachyon Shard & Dilated Time gain per level.',
    baseCost: 2,
    costScale: 3.5,
    maxLevel: 20
  },
  {
    id: 'dilationPower',
    name: 'chronos resonance',
    desc: '+0.08 to Dilated Time\'s global exponent bonus per level.',
    baseCost: 5,
    costScale: 4.5,
    maxLevel: 15
  },
  {
    id: 'spMultiplier',
    name: 'singularity collapse',
    desc: '×3 Singularity Points (SP) gained on Singularity per level.',
    baseCost: 10,
    costScale: 5.0,
    maxLevel: 20
  }
];
