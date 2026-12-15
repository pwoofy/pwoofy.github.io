import { D } from '../bignum.js';
import { getDilatedTimeExp } from './singularity.js';
import { getPlasmaDtEpMult } from './fusion.js';

export const NUMERATOR_RARITY_RANK = {
  common: 1,
  uncommon: 2,
  rare: 3,
  epic: 4,
  anomaly: 5,
  mythic: 6,
  unheard: 7
};

export const NUMERATOR_UPGRADES = [
  { id: 'opSteps', name: 'more steps', desc: 'gives you +1 extra math op per run (3 -> 8). more room to cook.', baseCost: 15000, costScale: 3.5, maxLevel: 5 },
  { id: 'chainAmp', name: 'combo juice', desc: '+40% EP per op chained. rewards you for not cashing out early.', baseCost: 30000, costScale: 3.2, maxLevel: 15 },
  { id: 'numEpMult', name: 'big number go up', desc: '×2.5 EP per claim. pretty self-explanatory.', baseCost: 25000, costScale: 3.8, maxLevel: 25 },
  { id: 'handSize', name: 'bigger hand', desc: '+1 math op choice per deal (3 -> 6) so you\'re not stuck with bricked hands.', baseCost: 100000, costScale: 5.0, maxLevel: 3 },
  { id: 'spSynergy', name: 'singularity echo', desc: 'your EP now boosts SP gain on collapse. free value.', baseCost: 500000, costScale: 1, maxLevel: 1 }
];

export const NUMERATOR_OPS = [
  { id: 'double', label: '× 2 (mod 1M)', apply: (n) => (n * 2) % 1000000 },
  { id: 'half', label: '÷ 2', apply: (n) => Math.floor(n / 2) },
  { id: 'add100', label: '+ 100', apply: (n) => (n + 100) % 1000000 },
  { id: 'sub69', label: '- 69', apply: (n) => (n - 69 + 1000000) % 1000000 },
  { id: 'add420', label: '+ 420', apply: (n) => (n + 420) % 1000000 },
  { id: 'add1000', label: '+ 1,000', apply: (n) => (n + 1000) % 1000000 },
  { id: 'mul10', label: '× 10 (mod 1M)', apply: (n) => (n * 10) % 1000000 },
  { id: 'reverse', label: 'reverse digits', apply: (n) => parseInt(String(n).split('').reverse().join(''), 10) || 0 },
  { id: 'squareMod', label: 'n² mod 1M', apply: (n) => (n * n) % 1000000 },
  { id: 'mirror', label: 'mirror half', apply: (n) => {
    const s = String(n);
    const half = s.slice(0, Math.ceil(s.length / 2));
    const rev = s.slice(0, Math.floor(s.length / 2)).split('').reverse().join('');
    return (parseInt(half + rev, 10) || 0) % 1000000;
  } },
  { id: 'nearestSq', label: 'snap to nearest n²', apply: (n) => {
    const r = Math.min(999, Math.round(Math.sqrt(n)));
    return r * r;
  } },
  { id: 'addRev', label: '+ reverse(n) (mod 1M)', apply: (n) => {
    const rev = parseInt(String(n).split('').reverse().join(''), 10) || 0;
    return (n + rev) % 1000000;
  } },
  { id: 'round100', label: 'round to 100', apply: (n) => (Math.floor(n / 100) * 100) % 1000000 },
  { id: 'digitSumMul', label: '× digit sum (mod 1M)', apply: (n) => {
    const sum = String(n).split('').reduce((a, b) => a + Number(b), 0);
    return (n * Math.max(1, sum)) % 1000000;
  } }
];

export function dealNumeratorHand(state) {
  const size = Math.min(NUMERATOR_OPS.length, 3 + (state.numeratorUpgrades?.handSize || 0));
  const pool = NUMERATOR_OPS.slice();
  const hand = [];
  while (hand.length < size && pool.length > 0) {
    const idx = Math.floor(Math.random() * pool.length);
    hand.push(pool.splice(idx, 1)[0]);
  }
  return hand;
}

const EXACT_NUMS = new Set([42, 67, 69, 86, 101, 365, 404, 420, 666, 777, 911, 1337, 1984, 7734, 17776, 80085, 86400, 365365, 420420, 424242, 666666, 676767, 696969, 777777, 911911]);
const TAU_EXACT = new Set([6283, 62831, 628318]);
const PHI_EXACT = new Set([1618, 16180, 161803]);
const PI_EXACT = new Set([314, 3141, 31415, 314159]);
const E_EXACT = new Set([271, 2718, 27182, 271828]);
const FACTORIALS = new Set([1, 2, 6, 24, 120, 720, 5040, 40320, 362880]);
const OUROBOROS = new Set([1, 4, 27, 256, 3125, 46656, 823543]);
const FIBS = (() => {
  const s = new Set([0, 1]);
  let a = 0, b = 1;
  while (b <= 1000000) {
    const c = a + b;
    s.add(c);
    a = b;
    b = c;
  }
  return s;
})();

function isPowerOfK(n, k) {
  if (n < 1) return false;
  let x = 1;
  while (x < n) x *= k;
  return x === n;
}

function isNthPower(n, p) {
  if (n < 0) return false;
  const r = Math.round(Math.pow(n, 1 / p));
  return Math.pow(r, p) === n;
}

function isPrime(n) {
  if (n < 2) return false;
  if (n % 2 === 0) return n === 2;
  if (n % 3 === 0) return n === 3;
  for (let i = 5; i * i <= n; i += 6) {
    if (n % i === 0 || n % (i + 2) === 0) return false;
  }
  return true;
}

function isPronic(n) {
  const r = Math.floor(Math.sqrt(n));
  return r * (r + 1) === n;
}

function hasSeq(s, len) {
  if (s.length < len) return false;
  for (let i = 0; i <= s.length - len; i++) {
    let asc = true, desc = true;
    for (let j = 1; j < len; j++) {
      const diff = s.charCodeAt(i + j) - s.charCodeAt(i + j - 1);
      if (diff !== 1) asc = false;
      if (diff !== -1) desc = false;
    }
    if (asc || desc) return true;
  }
  return false;
}

function isStrobogrammatic(s) {
  const map = { '0': '0', '1': '1', '6': '9', '8': '8', '9': '6' };
  for (let i = 0; i < s.length; i++) {
    if (map[s[i]] !== s[s.length - 1 - i]) return false;
  }
  return true;
}

function digitCounts(s) {
  const counts = {};
  for (const ch of s) counts[ch] = (counts[ch] || 0) + 1;
  return counts;
}

function countPairs(counts) {
  let pairs = 0;
  for (const k in counts) pairs += Math.floor(counts[k] / 2);
  return pairs;
}

function isMountain(d, allowFlat) {
  if (d.length < 3) return false;
  let i = 0;
  let rose = false, fell = false;
  while (i + 1 < d.length && (allowFlat ? d[i + 1] >= d[i] : d[i + 1] > d[i])) {
    if (d[i + 1] > d[i]) rose = true;
    i++;
  }
  while (i + 1 < d.length && (allowFlat ? d[i + 1] <= d[i] : d[i + 1] < d[i])) {
    if (d[i + 1] < d[i]) fell = true;
    i++;
  }
  return rose && fell && i === d.length - 1;
}

function isValley(d, allowFlat) {
  if (d.length < 3) return false;
  let i = 0;
  let fell = false, rose = false;
  while (i + 1 < d.length && (allowFlat ? d[i + 1] <= d[i] : d[i + 1] < d[i])) {
    if (d[i + 1] < d[i]) fell = true;
    i++;
  }
  while (i + 1 < d.length && (allowFlat ? d[i + 1] >= d[i] : d[i + 1] > d[i])) {
    if (d[i + 1] > d[i]) rose = true;
    i++;
  }
  return fell && rose && i === d.length - 1;
}

function isAlternatingSlope(d, allowFlat) {
  if (d.length < 3) return false;
  let dir = 0;
  let changes = 0;
  for (let i = 1; i < d.length; i++) {
    const diff = d[i] - d[i - 1];
    if (diff === 0) {
      if (!allowFlat) return false;
      continue;
    }
    const cur = diff > 0 ? 1 : -1;
    if (dir !== 0 && cur === dir) return false;
    if (dir !== 0 && cur !== dir) changes++;
    dir = cur;
  }
  return changes >= 1;
}

export const NUMERATOR_RULES = [
  // UNHEARD
  { id: 'fabled_million', name: 'the fabled one million', ep: 100000100, rarity: 'unheard', check: (n) => n === 1000000 },
  { id: 'exact_number', name: 'exact number', ep: 100000100, rarity: 'unheard', check: (n) => EXACT_NUMS.has(n) },
  { id: 'single_exact', name: '0/1/2/3/4/5/6/7/8/9', ep: 100000100, rarity: 'unheard', check: (n) => n >= 0 && n <= 9 },
  { id: 'funny_number', name: 'funny number', ep: 50000050, rarity: 'unheard', check: (n) => n === 69420 || n === 42069 },
  { id: 'exact_boob', name: 'exact boob', ep: 50000050, rarity: 'unheard', check: (n) => n === 58008 || n === 8008 },
  { id: 'always', name: 'always', ep: 50000050, rarity: 'unheard', check: (n) => n === 247365 || n === 365247 },
  { id: 'pow_13', name: '13th power', ep: 33333367, rarity: 'unheard', check: (n) => isNthPower(n, 13) },
  { id: 'pow_17', name: '17th power', ep: 33333367, rarity: 'unheard', check: (n) => isNthPower(n, 17) },
  { id: 'pow_19', name: '19th power', ep: 33333367, rarity: 'unheard', check: (n) => isNthPower(n, 19) },
  { id: 'tau', name: 'tau', ep: 33333367, rarity: 'unheard', check: (n) => TAU_EXACT.has(n) },
  { id: 'golden_ratio', name: 'golden ratio', ep: 33333367, rarity: 'unheard', check: (n) => PHI_EXACT.has(n) },

  // MYTHIC
  { id: 'pi', name: 'pi', ep: 25000025, rarity: 'mythic', check: (n) => PI_EXACT.has(n) },
  { id: 'euler', name: "euler's number", ep: 25000025, rarity: 'mythic', check: (n) => E_EXACT.has(n) },
  { id: 'pow_10', name: '10th power', ep: 25000025, rarity: 'mythic', check: (n) => isNthPower(n, 10) },
  { id: 'pow_11', name: '11th power', ep: 25000025, rarity: 'mythic', check: (n) => isNthPower(n, 11) },
  { id: 'pow_9', name: '9th power', ep: 20000020, rarity: 'mythic', check: (n) => isNthPower(n, 9) },
  { id: 'pow_8', name: '8th power', ep: 16666683, rarity: 'mythic', check: (n) => isNthPower(n, 8) },
  { id: 'ouroboros', name: 'ouroboros', ep: 14285729, rarity: 'mythic', check: (n) => OUROBOROS.has(n) },
  { id: 'pow_7', name: '7th power', ep: 12500013, rarity: 'mythic', check: (n) => isNthPower(n, 7) },
  { id: 'pow_of_7', name: 'power of seven', ep: 12500013, rarity: 'mythic', check: (n) => isPowerOfK(n, 7) },
  { id: 'seq_6', name: 'sequence (6)', ep: 11111122, rarity: 'mythic', check: (n, s) => hasSeq(s, 6) },
  { id: 'pow_of_5', name: 'power of five', ep: 11111122, rarity: 'mythic', check: (n) => isPowerOfK(n, 5) },
  { id: 'hello', name: 'hello', ep: 11111122, rarity: 'mythic', check: (n, s) => s.includes('07734') },
  { id: 'factorial', name: 'factorial', ep: 11111122, rarity: 'mythic', check: (n) => FACTORIALS.has(n) },
  { id: 'single_digit', name: 'single digit', ep: 10000010, rarity: 'mythic', check: (n, s) => s.length === 1 },
  { id: 'semi_eon', name: 'semi-eon', ep: 10000010, rarity: 'mythic', check: (n, s) => s.endsWith('50000') },
  { id: 'quint_nine', name: 'quint nine', ep: 10000010, rarity: 'mythic', check: (n, s) => s.endsWith('99999') },
  { id: 'eon', name: 'eon', ep: 10000010, rarity: 'mythic', check: (n, s) => s.endsWith('00000') },
  { id: 'deep_void_5', name: 'deep void (5)', ep: 10000010, rarity: 'mythic', check: (n, s) => s.includes('00000') },
  { id: 'contig_6', name: 'contiguous sixes', ep: 10000010, rarity: 'mythic', check: (n, s) => /(.)\1{5}/.test(s) },

  // ANOMALY
  { id: 'pow_6', name: '6th power', ep: 9090918, rarity: 'anomaly', check: (n) => isNthPower(n, 6) },
  { id: 'pow_of_3', name: 'power of three', ep: 7692315, rarity: 'anomaly', check: (n) => isPowerOfK(n, 3) },
  { id: 'pow_5', name: '5th power', ep: 6250006, rarity: 'anomaly', check: (n) => isNthPower(n, 5) },
  { id: 'jackpot_5', name: 'jackpot five', ep: 5263163, rarity: 'anomaly', check: (n, s) => s.includes('77777') },
  { id: 'has_58008', name: '58008', ep: 5000005, rarity: 'anomaly', check: (n, s) => s.includes('58008') },
  { id: 'has_80085', name: '80085', ep: 5000005, rarity: 'anomaly', check: (n, s) => s.includes('80085') },
  { id: 'tau_5', name: 'tau slice (5)', ep: 5000005, rarity: 'anomaly', check: (n, s) => s.includes('62831') },
  { id: 'royal_flush', name: 'royal flush', ep: 5000005, rarity: 'anomaly', check: (n, s) => s.includes('56789') },
  { id: 'pow_of_2', name: 'power of two', ep: 5000005, rarity: 'anomaly', check: (n) => isPowerOfK(n, 2) },
  { id: 'pi_5', name: 'pi slice (5)', ep: 5000005, rarity: 'anomaly', check: (n, s) => s.includes('31415') },
  { id: 'e_5', name: 'e slice (5)', ep: 5000005, rarity: 'anomaly', check: (n, s) => s.includes('27182') },
  { id: 'fibonacci', name: 'fibonacci number', ep: 3333337, rarity: 'anomaly', check: (n) => FIBS.has(n) },
  { id: 'cascade', name: 'cascade', ep: 3333337, rarity: 'anomaly', check: (n, s, d) => d.length >= 2 && d.every((v, i) => i === 0 || v === d[i - 1] + 1) },
  { id: 'pow_4', name: '4th power', ep: 3125003, rarity: 'anomaly', check: (n) => isNthPower(n, 4) },
  { id: 'waterfall', name: 'waterfall', ep: 2857146, rarity: 'anomaly', check: (n, s, d) => d.length >= 2 && d.every((v, i) => i === 0 || v === d[i - 1] - 1) },
  { id: 'homogeneous', name: 'homogeneous', ep: 2222224, rarity: 'anomaly', check: (n, s) => s.length >= 2 && /^(\d)\1+$/.test(s) },
  { id: 'funny_numbers', name: 'funny numbers', ep: 1666668, rarity: 'anomaly', check: (n, s) => s.includes('69') && s.includes('420') },
  { id: 'binary_soul', name: 'binary soul', ep: 1538463, rarity: 'anomaly', check: (n, s) => /^[01]+$/.test(s) },
  { id: 'straight_flush', name: 'straight flush', ep: 1449277, rarity: 'anomaly', check: (n, s) => /(13579|97531|02468|86420)/.test(s) },
  { id: 'two_digits', name: 'two digits', ep: 1111112, rarity: 'anomaly', check: (n, s) => s.length === 2 },
  { id: 'spy_number', name: 'spy number', ep: 1030929, rarity: 'anomaly', check: (n, s, d) => d.reduce((a, b) => a + b, 0) === d.reduce((a, b) => a * b, 1) },
  { id: 'semi_epoch', name: 'semi-epoch', ep: 1000001, rarity: 'anomaly', check: (n, s) => s.endsWith('5000') },
  { id: 'quad_nine', name: 'quad nine', ep: 1000001, rarity: 'anomaly', check: (n, s) => s.endsWith('9999') },
  { id: 'epoch', name: 'epoch', ep: 1000001, rarity: 'anomaly', check: (n, s) => s.endsWith('0000') },

  // EPIC
  { id: 'pow_3', name: '3rd power', ep: 990100, rarity: 'epic', check: (n) => isNthPower(n, 3) },
  { id: 'even_spacing', name: 'even spacing', ep: 862070, rarity: 'epic', check: (n, s, d) => d.length >= 3 && d.every((v, i) => i < 2 || v - d[i - 1] === d[1] - d[0]) },
  { id: 'deep_void_4', name: 'deep void (4)', ep: 552487, rarity: 'epic', check: (n, s) => s.includes('0000') },
  { id: 'contig_5', name: 'contiguous fives', ep: 552487, rarity: 'epic', check: (n, s) => /(.)\1{4}/.test(s) },
  { id: 'strobogrammatic', name: 'strobogrammatic', ep: 502513, rarity: 'epic', check: (n, s) => isStrobogrammatic(s) },
  { id: 'straight', name: 'straight', ep: 454546, rarity: 'epic', check: (n, s) => hasSeq(s, 5) },
  { id: 'jackpot_4', name: 'jackpot four', ep: 357143, rarity: 'epic', check: (n, s) => s.includes('7777') },
  { id: 'has_6767', name: '6767', ep: 334448, rarity: 'epic', check: (n, s) => s.includes('6767') },
  { id: 'very_nice', name: 'very nice', ep: 334448, rarity: 'epic', check: (n, s) => s.includes('6969') },
  { id: 'deeper_meaning', name: 'deeper meaning', ep: 334448, rarity: 'epic', check: (n, s) => s.includes('4242') },
  { id: 'has_8008', name: '8008', ep: 333334, rarity: 'epic', check: (n, s) => s.includes('8008') },
  { id: 'tau_4', name: 'tau slice (4)', ep: 333334, rarity: 'epic', check: (n, s) => s.includes('6283') },
  { id: 'pi_4', name: 'pi slice (4)', ep: 333334, rarity: 'epic', check: (n, s) => s.includes('3141') },
  { id: 'leet', name: 'leet', ep: 333334, rarity: 'epic', check: (n, s) => s.includes('1337') },
  { id: 'hell', name: 'hell', ep: 333334, rarity: 'epic', check: (n, s) => s.includes('7734') },
  { id: 'e_4', name: 'e slice (4)', ep: 333334, rarity: 'epic', check: (n, s) => s.includes('2718') },
  { id: 'big_brother', name: 'big brother', ep: 333334, rarity: 'epic', check: (n, s) => s.includes('1984') },
  { id: 'zipper', name: 'zipper', ep: 246914, rarity: 'epic', check: (n, s) => s.length >= 4 && s[0] !== s[1] && s.split('').every((c, i) => c === s[i % 2]) },
  { id: 'ascension_num', name: 'ascension', ep: 219298, rarity: 'epic', check: (n, s, d) => d.length >= 2 && d.every((v, i) => i === 0 || v > d[i - 1]) },
  { id: 'five_kind', name: 'five of a kind', ep: 198020, rarity: 'epic', check: (n, s, d, c) => Object.values(c).some((v) => v >= 5) },
  { id: 'contig_3_pair', name: 'contiguous three pair', ep: 154321, rarity: 'epic', check: (n, s) => /(.)\1(.)\2(.)\3/.test(s) },
  { id: 'decay', name: 'decay', ep: 119474, rarity: 'epic', check: (n, s, d) => d.length >= 2 && d.every((v, i) => i === 0 || v < d[i - 1]) },
  { id: 'three_digits', name: 'three digits', ep: 111111, rarity: 'epic', check: (n, s) => s.length === 3 },
  { id: 'echo', name: 'echo', ep: 100100, rarity: 'epic', check: (n, s) => s.length % 2 === 0 && s.slice(0, s.length / 2) === s.slice(s.length / 2) },
  { id: 'triple_nine', name: 'triple nine', ep: 100000, rarity: 'epic', check: (n, s) => s.endsWith('999') },
  { id: 'semi_millennium', name: 'semi-millennium', ep: 100000, rarity: 'epic', check: (n, s) => s.endsWith('500') },
  { id: 'pronic', name: 'pronic number', ep: 100000, rarity: 'epic', check: (n) => isPronic(n) },
  { id: 'millenium', name: 'millenium', ep: 100000, rarity: 'epic', check: (n, s) => s.endsWith('000') },
  { id: 'colossal', name: 'colossal', ep: 100000, rarity: 'epic', check: (n) => n > 999000 },

  // RARE
  { id: 'pow_2', name: '2nd power', ep: 99900, rarity: 'rare', check: (n) => isNthPower(n, 2) },
  { id: 'even_spacing_abs', name: 'even spacing (absolute)', ep: 90992, rarity: 'rare', check: (n, s, d) => d.length >= 3 && d.every((v, i) => i < 2 || Math.abs(v - d[i - 1]) === Math.abs(d[1] - d[0])) },
  { id: 'firefly', name: 'firefly', ep: 82237, rarity: 'rare', check: (n, s, d, c) => { const v = Object.values(c).sort((a, b) => a - b); return v.length === 2 && v[0] === 1 && v[1] >= 3; } },
  { id: 'palindrome', name: 'palindrome', ep: 50025, rarity: 'rare', check: (n, s) => s.length >= 2 && s === s.split('').reverse().join('') },
  { id: 'deep_void_3', name: 'deep void (3)', ep: 37023, rarity: 'rare', check: (n, s) => s.includes('000') },
  { id: 'contig_4', name: 'contiguous quads', ep: 37023, rarity: 'rare', check: (n, s) => /(.)\1{3}/.test(s) },
  { id: 'turtle', name: 'turtle', ep: 36049, rarity: 'rare', check: (n, s, d) => d.length >= 2 && d.every((v, i) => i === 0 || Math.abs(v - d[i - 1]) <= 1) },
  { id: 'secret_agent', name: 'secret agent', ep: 34614, rarity: 'rare', check: (n, s) => s.includes('007') },
  { id: 'heavy', name: 'heavy', ep: 33300, rarity: 'rare', check: (n, s, d) => d.reduce((a, b) => a + b, 0) >= 45 },
  { id: 'jackpot', name: 'jackpot', ep: 27027, rarity: 'rare', check: (n, s) => s.includes('777') },
  { id: 'devil', name: 'devil', ep: 27027, rarity: 'rare', check: (n, s) => s.includes('666') },
  { id: 'seq_4', name: 'sequence (4)', ep: 25907, rarity: 'rare', check: (n, s) => hasSeq(s, 4) },
  { id: 'orientation', name: 'orientation', ep: 25132, rarity: 'rare', check: (n, s) => s.includes('101') },
  { id: 'error_404', name: 'error 404', ep: 25132, rarity: 'rare', check: (n, s) => s.includes('404') },
  { id: 'pi_3', name: 'pi slice (3)', ep: 25006, rarity: 'rare', check: (n, s) => s.includes('314') },
  { id: 'emergency', name: 'emergency', ep: 25006, rarity: 'rare', check: (n, s) => s.includes('911') },
  { id: 'e_3', name: 'e slice (3)', ep: 25006, rarity: 'rare', check: (n, s) => s.includes('271') },
  { id: 'calendar', name: 'calendar', ep: 25006, rarity: 'rare', check: (n, s) => s.includes('365') },
  { id: 'botanist', name: 'botanist', ep: 25006, rarity: 'rare', check: (n, s) => s.includes('420') },
  { id: 'div_3_digits', name: 'divisible by 3', ep: 24414, rarity: 'rare', check: (n, s) => /^[0369]+$/.test(s) },
  { id: 'duality', name: 'duality', ep: 21654, rarity: 'rare', check: (n, s, d, c) => Object.keys(c).length === 2 },
  { id: 'steps', name: 'steps', ep: 20202, rarity: 'rare', check: (n, s, d) => d.length >= 2 && d.every((v, i) => i === 0 || v >= d[i - 1]) },
  { id: 'slopes', name: 'slopes', ep: 12582, rarity: 'rare', check: (n, s, d) => d.length >= 2 && d.every((v, i) => i === 0 || v <= d[i - 1]) },
  { id: 'four_digits', name: 'four digits', ep: 11111, rarity: 'rare', check: (n, s) => s.length === 4 },
  { id: 'three_pair', name: 'three pair', ep: 10288, rarity: 'rare', check: (n, s, d, c) => countPairs(c) >= 3 },
  { id: 'bookends', name: 'bookends', ep: 10010, rarity: 'rare', check: (n, s) => s.length >= 4 && s.slice(0, 2) === s.slice(-2) },
  { id: 'mirror_bookends', name: 'mirror bookends', ep: 10010, rarity: 'rare', check: (n, s) => s.length >= 4 && s.slice(0, 2) === s.slice(-2).split('').reverse().join('') },
  { id: 'three_quarter_c', name: 'three-quarter century', ep: 10000, rarity: 'rare', check: (n, s) => s.endsWith('75') },
  { id: 'semi_century', name: 'semi-century', ep: 10000, rarity: 'rare', check: (n, s) => s.endsWith('50') },
  { id: 'quarter_century', name: 'quarter-century', ep: 10000, rarity: 'rare', check: (n, s) => s.endsWith('25') },
  { id: 'double_nine', name: 'double nine', ep: 10000, rarity: 'rare', check: (n, s) => s.endsWith('99') },
  { id: 'century', name: 'century', ep: 10000, rarity: 'rare', check: (n, s) => s.endsWith('00') },

  // UNCOMMON
  { id: 'four_kind', name: 'four of a kind', ep: 8436, rarity: 'uncommon', check: (n, s, d, c) => Object.values(c).some((v) => v >= 4) },
  { id: 'low_ball', name: 'low ball', ep: 6400, rarity: 'uncommon', check: (n, s) => /^[0-4]+$/.test(s) },
  { id: 'mountain', name: 'mountain', ep: 5885, rarity: 'uncommon', check: (n, s, d) => isMountain(d, false) },
  { id: 'high_roller', name: 'high roller', ep: 5120, rarity: 'uncommon', check: (n, s) => /^[5-9]+$/.test(s) },
  { id: 'valley', name: 'valley', ep: 4199, rarity: 'uncommon', check: (n, s, d) => isValley(d, false) },
  { id: 'contig_2_pair', name: 'contiguous two pair', ep: 3957, rarity: 'uncommon', check: (n, s) => /(.)\1(.)\2/.test(s) },
  { id: 'mini_echo', name: 'mini echo', ep: 3704, rarity: 'uncommon', check: (n, s) => /(\d\d)\1/.test(s) },
  { id: 'flush', name: 'flush', ep: 2845, rarity: 'uncommon', check: (n, s, d) => d.every((v) => v % 2 === 0) || d.every((v) => v % 2 === 1) },
  { id: 'alternator', name: 'alternator', ep: 2845, rarity: 'uncommon', check: (n, s, d) => d.length >= 2 && d.every((v, i) => i === 0 || (v % 2) !== (d[i - 1] % 2)) },
  { id: 'deep_void', name: 'deep void', ep: 2784, rarity: 'uncommon', check: (n, s) => s.includes('00') },
  { id: 'contig_trips', name: 'contiguous trips', ep: 2784, rarity: 'uncommon', check: (n, s) => /(.)\1\1/.test(s) },
  { id: 'feather', name: 'feather', ep: 2667, rarity: 'uncommon', check: (n, s, d) => d.reduce((a, b) => a + b, 0) < 15 },
  { id: 'blackjack', name: 'blackjack', ep: 2521, rarity: 'uncommon', check: (n, s, d) => d.reduce((a, b) => a + b, 0) === 21 },
  { id: 'full_house', name: 'full house', ep: 2397, rarity: 'uncommon', check: (n, s, d, c) => { const v = Object.values(c); return v.includes(3) && v.includes(2); } },
  { id: 'six_seven', name: 'six-seven', ep: 2024, rarity: 'uncommon', check: (n, s) => s.includes('67') },
  { id: 'nice', name: 'nice', ep: 2024, rarity: 'uncommon', check: (n, s) => s.includes('69') },
  { id: 'meaning_of_life', name: 'meaning of life', ep: 2024, rarity: 'uncommon', check: (n, s) => s.includes('42') },
  { id: 'eighty_six', name: 'eighty-six', ep: 2024, rarity: 'uncommon', check: (n, s) => s.includes('86') },
  { id: 'balanced', name: 'balanced', ep: 1959, rarity: 'uncommon', check: (n, s, d) => { const h = Math.floor(d.length / 2); return h >= 1 && d.slice(0, h).reduce((a, b) => a + b, 0) === d.slice(-h).reduce((a, b) => a + b, 0); } },
  { id: 'seq_3', name: 'sequence (3)', ep: 1716, rarity: 'uncommon', check: (n, s) => hasSeq(s, 3) },
  { id: 'mesa', name: 'mesa', ep: 1568, rarity: 'uncommon', check: (n, s, d) => isMountain(d, true) },
  { id: 'prime', name: 'prime number', ep: 1274, rarity: 'uncommon', check: (n) => isPrime(n) },
  { id: 'trinity', name: 'trinity', ep: 1265, rarity: 'uncommon', check: (n, s, d, c) => Object.keys(c).length === 3 },
  { id: 'dozen', name: 'dozen', ep: 1200, rarity: 'uncommon', check: (n) => n > 0 && n % 12 === 0 },
  { id: 'canyon', name: 'canyon', ep: 1184, rarity: 'uncommon', check: (n, s, d) => isValley(d, true) },
  { id: 'five_digits', name: 'five digits', ep: 1111, rarity: 'uncommon', check: (n, s) => s.length === 5 },
  { id: 'eleven', name: 'eleven', ep: 1100, rarity: 'uncommon', check: (n) => n > 0 && n % 11 === 0 },
  { id: 'harshad', name: 'harshad number', ep: 1048, rarity: 'uncommon', check: (n, s, d) => { const sum = d.reduce((a, b) => a + b, 0); return sum > 0 && n % sum === 0; } },
  { id: 'semi_clean', name: 'semi-clean', ep: 1000, rarity: 'uncommon', check: (n, s) => s.endsWith('5') },
  { id: 'equilibrium', name: 'equilibrium', ep: 1000, rarity: 'uncommon', check: (n, s) => s.length >= 2 && s[0] === s[s.length - 1] },
  { id: 'clean', name: 'clean', ep: 1000, rarity: 'uncommon', check: (n, s) => s.endsWith('0') },

  // COMMON
  { id: 'hills', name: 'hills', ep: 733, rarity: 'common', check: (n, s, d) => isAlternatingSlope(d, false) },
  { id: 'three_kind', name: 'three of a kind', ep: 724, rarity: 'common', check: (n, s, d, c) => Object.values(c).some((v) => v >= 3) },
  { id: 'lucky_seven_div', name: 'lucky seven (divisible)', ep: 700, rarity: 'common', check: (n) => n > 0 && n % 7 === 0 },
  { id: 'heterogeneous', name: 'heterogeneous', ep: 593, rarity: 'common', check: (n, s, d, c) => Object.keys(c).length === s.length },
  { id: 'gap_one', name: 'gap one', ep: 529, rarity: 'common', check: (n, s, d) => d.length >= 2 && Math.abs(d[d.length - 1] - d[0]) === 1 },
  { id: 'two_pair', name: 'two pair', ep: 377, rarity: 'common', check: (n, s, d, c) => countPairs(c) >= 2 },
  { id: 'dunes', name: 'dunes', ep: 364, rarity: 'common', check: (n, s, d) => isAlternatingSlope(d, true) },
  { id: 'ghost_0', name: 'ghost (0)', ep: 309, rarity: 'common', check: (n, s, d, c) => c['0'] === 1 },
  { id: 'quartet', name: 'quartet', ep: 290, rarity: 'common', check: (n, s, d, c) => Object.keys(c).length === 4 },
  { id: 'oxygen_8', name: 'oxygen (8)', ep: 282, rarity: 'common', check: (n, s, d, c) => c['8'] === 1 },
  { id: 'nitrogen_7', name: 'nitrogen (7)', ep: 282, rarity: 'common', check: (n, s, d, c) => c['7'] === 1 },
  { id: 'lithium_3', name: 'lithium (3)', ep: 282, rarity: 'common', check: (n, s, d, c) => c['3'] === 1 },
  { id: 'hydrogen_1', name: 'hydrogen (1)', ep: 282, rarity: 'common', check: (n, s, d, c) => c['1'] === 1 },
  { id: 'helium_2', name: 'helium (2)', ep: 282, rarity: 'common', check: (n, s, d, c) => c['2'] === 1 },
  { id: 'fluorine_9', name: 'fluorine (9)', ep: 282, rarity: 'common', check: (n, s, d, c) => c['9'] === 1 },
  { id: 'carbon_6', name: 'carbon (6)', ep: 282, rarity: 'common', check: (n, s, d, c) => c['6'] === 1 },
  { id: 'boron_5', name: 'boron (5)', ep: 282, rarity: 'common', check: (n, s, d, c) => c['5'] === 1 },
  { id: 'beryllium_4', name: 'beryllium (4)', ep: 282, rarity: 'common', check: (n, s, d, c) => c['4'] === 1 },
  { id: 'grounded', name: 'grounded', ep: 250, rarity: 'common', check: (n, s, d) => d.length >= 2 && d[0] < d[d.length - 1] },
  { id: 'contig_pair', name: 'contiguous pair', ep: 249, rarity: 'common', check: (n, s) => /(.)\1/.test(s) },
  { id: 'lucky_seven', name: 'lucky seven', ep: 213, rarity: 'common', check: (n, s) => s.includes('7') },
  { id: 'liftoff', name: 'liftoff', ep: 200, rarity: 'common', check: (n, s, d) => d.length >= 2 && d[0] > d[d.length - 1] },
  { id: 'odd', name: 'odd', ep: 200, rarity: 'common', check: (n) => n % 2 === 1 },
  { id: 'even', name: 'even', ep: 200, rarity: 'common', check: (n) => n % 2 === 0 },
  { id: 'void', name: 'void', ep: 167, rarity: 'common', check: (n, s) => !s.includes('0') },
  { id: 'neighbors', name: 'neighbors', ep: 161, rarity: 'common', check: (n, s, d) => d.some((v, i) => i > 0 && Math.abs(v - d[i - 1]) === 1) },
  { id: 'pair', name: 'pair', ep: 120, rarity: 'common', check: (n, s, d, c) => countPairs(c) >= 1 },
  { id: 'six_digits', name: 'six digits', ep: 111, rarity: 'common', check: (n, s) => s.length === 6 }
];

export function getNumeratorUpgradeCost(upgradeId, level) {
  const upg = NUMERATOR_UPGRADES.find((u) => u.id === upgradeId);
  if (!upg) return D(1, 1e15);
  return D(upg.baseCost).mul(D(upg.costScale).pow(level)).floor();
}

export function getNumeratorStepBudget(state) {
  return 3 + (state.numeratorUpgrades?.opSteps || 0);
}

export function getEpMult(state, opsUsed = 0) {
  const base = D(2.5).pow(state.numeratorUpgrades?.numEpMult || 0).mul(getPlasmaDtEpMult(state));
  const chain = 1 + opsUsed * (0.25 + (state.numeratorUpgrades?.chainAmp || 0) * 0.4);
  return base.mul(chain);
}

export function getEpBoost(state) {
  const ep = D(state.essencePoints || 0);
  if (ep.lte(0)) return D(1);
  return D(ep.add(1).log10()).pow(1.8).mul(0.5).add(1);
}

export function getEpSpBoost(state) {
  if ((state.numeratorUpgrades?.spSynergy || 0) <= 0) return D(1);
  const ep = D(state.essencePoints || 0);
  if (ep.lte(0)) return D(1);
  return D(ep.add(1).log10()).pow(1.4).mul(0.35).add(1);
}

export function evaluateNumeratorRoll(num, state, editsUsed = 0) {
  const clamped = Math.max(0, Math.min(1000000, Math.floor(num)));
  const s = String(clamped);
  const d = s.split('').map(Number);
  const c = digitCounts(s);
  const mult = getEpMult(state, editsUsed);
  const dtExp = getDilatedTimeExp(state);
  const matches = [];
  let rawEp = 0;

  for (const rule of NUMERATOR_RULES) {
    if (rule.check(clamped, s, d, c)) {
      matches.push({ id: rule.id, name: rule.name, rarity: rule.rarity, ep: rule.ep });
      rawEp += rule.ep;
    }
  }

  const totalEp = rawEp > 0 ? D(rawEp).mul(mult).pow(dtExp).floor() : D(0);
  matches.sort((a, b) => (NUMERATOR_RARITY_RANK[b.rarity] - NUMERATOR_RARITY_RANK[a.rarity]) || (b.ep - a.ep));
  return { num: clamped, matches, totalEp };
}

export function rollNumeratorCandidate() {
  return Math.floor(Math.random() * 1000001);
}

export function claimNumeratorNumber(num, editsUsed, state) {
  const res = evaluateNumeratorRoll(num, state, editsUsed);
  state.essencePoints = D(state.essencePoints || 0).add(res.totalEp);
  state.numeratorRolls = (state.numeratorRolls || 0) + 1;
  if (res.totalEp.gt(state.numeratorBestEp || 0)) {
    state.numeratorBestEp = res.totalEp;
    state.numeratorBestNum = res.num;
  }
  return res;
}
