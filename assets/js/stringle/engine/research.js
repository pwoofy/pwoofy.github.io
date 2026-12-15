import { D } from '../bignum.js';
import { PIPELINE_OPERATORS, RESEARCH_UPGRADES } from '../data.js';
import { getMatrixFluxMult } from './matrix.js';
import { getCosmicScaleMult, hasLoomThread } from './transcendence.js';

export function getResearchUpgradeCost(upgradeId, level) {
  const upg = RESEARCH_UPGRADES.find((u) => u.id === upgradeId);
  if (!upg) return D(1, 1e15);
  return D(upg.baseCost).mul(D(upg.costScale).pow(level)).floor();
}

export function getPipelineMaxSlots(state) {
  return 2 + (state.researchUpgrades?.pipelineSlots || 0);
}

export function getUnlockedOperators(state) {
  const extra = state.researchUpgrades?.unlockOps || 0;
  const starters = PIPELINE_OPERATORS.filter((o) => o.starter);
  const locked = PIPELINE_OPERATORS.filter((o) => !o.starter).slice(0, extra);
  return [...starters, ...locked];
}

export function getFluxFirewallMult(state) {
  const f = D(state.flux || 0);
  if (f.lte(0)) return D(1);
  return f.pow(0.85).mul(1.5).add(1);
}

export function getFluxFirewallExp(state) {
  const f = D(state.flux || 0);
  if (f.lte(0)) return 1;
  const logF = f.add(1).log10();
  return 1 + Math.min(6, logF) * 0.15 + Math.max(0, logF - 6) * 0.04;
}

export function getFluxCbMult(state) {
  const f = D(state.flux || 0);
  if (f.lte(0)) return D(1);
  const logF = f.add(1).log10();
  return D(logF).pow(2.2).mul(1.5).add(1);
}

function shiftChar(ch, delta) {
  const code = ch.charCodeAt(0);
  if (code >= 97 && code <= 122) return String.fromCharCode(((code - 97 + delta) % 26) + 97);
  if (code >= 65 && code <= 90) return String.fromCharCode(((code - 65 + delta) % 26) + 65);
  if (code >= 48 && code <= 57) return String.fromCharCode(((code - 48 + delta) % 10) + 48);
  return ch;
}

export function applyPipelineOp(str, opId) {
  if (!str) return '';
  if (opId === 'reverse') return str.split('').reverse().join('');
  if (opId === 'swapCase') {
    return str.replace(/[a-zA-Z]/g, (c) => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase()));
  }
  if (opId === 'caesar1') return str.split('').map((c) => shiftChar(c, 1)).join('');
  if (opId === 'caesar3') return str.split('').map((c) => shiftChar(c, 3)).join('');
  if (opId === 'mirrorLeft') {
    const half = str.slice(0, Math.ceil(str.length / 2));
    const rev = str.slice(0, Math.floor(str.length / 2)).split('').reverse().join('');
    return half + rev;
  }
  if (opId === 'stripVowels') return str.replace(/[aeiouAEIOU]/g, '');
  if (opId === 'sortAscii') return str.split('').sort().join('');
  return str;
}

export function runPipeline(inputStr, ops) {
  let out = inputStr || '';
  for (const opId of ops) {
    if (opId) out = applyPipelineOp(out, opId);
  }
  return out;
}

const CONTRACT_TEMPLATES = [
  { id: 'starts_upper', label: 'starts with an uppercase letter', check: (s) => /^[A-Z]/.test(s) },
  { id: 'ends_digit', label: 'ends with a digit', check: (s) => /[0-9]$/.test(s) },
  { id: 'no_vowels', label: 'contains no vowels (a,e,i,o,u)', check: (s) => s.length > 0 && !/[aeiouAEIOU]/.test(s) },
  { id: 'palindrome', label: 'is a palindrome (len >= 4)', check: (s) => s.length >= 4 && s === s.split('').reverse().join('') },
  { id: 'sorted', label: 'characters are in ASCII order', check: (s) => s.length >= 4 && s === s.split('').sort().join('') },
  { id: 'starts_digit', label: 'starts with a digit', check: (s) => /^[0-9]/.test(s) },
  { id: 'ends_lower', label: 'ends with a lowercase letter', check: (s) => /[a-z]$/.test(s) },
  { id: 'has_double', label: 'contains a doubled character (aa, 77)', check: (s) => /(.)\1/.test(s) }
];

export function generateContract(state) {
  const unlocked = getUnlockedOperators(state).map((o) => o.id);
  const pool = CONTRACT_TEMPLATES.filter((c) => {
    if (c.id === 'palindrome' && !unlocked.includes('mirrorLeft')) return false;
    if (c.id === 'no_vowels' && !unlocked.includes('stripVowels')) return false;
    if (c.id === 'sorted' && !unlocked.includes('sortAscii')) return false;
    return true;
  });
  const picked = pool[Math.floor(Math.random() * pool.length)] || CONTRACT_TEMPLATES[0];
  return { id: picked.id, label: picked.label };
}

export function ensureContract(state) {
  if (!state.pipelineContract) {
    state.pipelineContract = generateContract(state);
  }
  return state.pipelineContract;
}

export function checkContract(state, outputStr) {
  const contract = ensureContract(state);
  const tpl = CONTRACT_TEMPLATES.find((c) => c.id === contract.id);
  return tpl ? tpl.check(outputStr) : false;
}

export function submitPipelineContract(state, outputStr) {
  if (!checkContract(state, outputStr)) return D(0);
  state.pipelineStreak = (state.pipelineStreak || 0) + 1;
  const amp = D(1.5).pow(state.researchUpgrades?.fluxAmp || 0);
  const stageBonus = (state.firewallEverMaxStage || 1) >= 750 ? 1.5 : 1;
  const matrixMult = getMatrixFluxMult(state);
  const reward = D(3 + state.pipelineStreak * 1.5)
    .mul(amp)
    .mul(stageBonus)
    .mul(matrixMult)
    .mul(getCosmicScaleMult(state))
    .mul(hasLoomThread(state, 'flux') ? 4 : 1)
    .floor();
  const finalReward = reward.lt(1) ? D(1) : reward;
  state.flux = D(state.flux || 0).add(finalReward);
  state.pipelineContract = generateContract(state);
  return finalReward;
}

export function rerollContract(state) {
  if ((state.researchUpgrades?.streakShield || 0) <= 0) {
    state.pipelineStreak = 0;
  }
  state.pipelineContract = generateContract(state);
}
