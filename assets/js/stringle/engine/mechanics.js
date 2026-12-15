import { D } from '../bignum.js';
import { COMPILER_CONDITIONS, SYNTH_TIERS } from '../data.js';
import { getFirewallSynergyMult } from './firewall.js';
import { getFluxCbMult } from './research.js';
import { getCosmicScaleMult, hasLoomThread } from './transcendence.js';

export function getSynthCost(tierIdx, bought) {
  const t = SYNTH_TIERS[tierIdx];
  return D(t.baseCost).mul(D(t.costScale).pow(bought)).floor();
}

export function getSynthTickCost(level) {
  return D(100).mul(D(4).pow(level)).floor();
}

export function getSynthTickMult(state) {
  const trialBonus = state.completedTrials.includes('t_no_synths') ? 4 : 1;
  const apBoost = D(10).pow(state.ascensionUpgrades.synthOverdrive || 0);
  const loomBoost = hasLoomThread(state, 'entropy') ? 25 : 1;
  return D(1.25).pow(state.synthTickLevel || 0).mul(trialBonus).mul(apBoost).mul(loomBoost);
}

export function getSynthTierMult(state, tierIdx) {
  return D(1.8).pow(state.synthBought[tierIdx] || 0).mul(getSynthTickMult(state));
}

export function getEntropyPerSec(state) {
  if ((state.prestigeUpgrades.synthesizers || 0) <= 0 || state.activeTrial === 't_no_synths') return D(0);
  return D(state.synths[0] || 0).mul(getSynthTierMult(state, 0));
}

export function getEntropyBoost(state) {
  if (state.activeTrial === 't_no_synths') return D(1);
  const e = D(state.entropy || 0);
  if (e.lte(0)) return D(1);
  const exp = 2.6 + (state.ascensionUpgrades.entropyExp || 0) * 0.35;
  const logE = e.add(1).log10();
  return D(logE).pow(exp).mul(1.2).add(1);
}

export function tickSynths(state, dtSec) {
  if ((state.prestigeUpgrades.synthesizers || 0) <= 0 || state.activeTrial === 't_no_synths' || dtSec <= 0) return;
  const tickMult = getSynthTickMult(state);
  const eGain = D(state.synths[0] || 0).mul(D(1.8).pow(state.synthBought[0] || 0)).mul(tickMult).mul(dtSec);
  state.entropy = D(state.entropy || 0).add(eGain);
  for (let i = 1; i < SYNTH_TIERS.length; i++) {
    const prod = D(state.synths[i] || 0).mul(D(1.8).pow(state.synthBought[i] || 0)).mul(tickMult).mul(0.5 * dtSec);
    state.synths[i - 1] = D(state.synths[i - 1] || 0).add(prod);
  }
}

export function buyMaxSynths(state) {
  if (state.activeTrial === 't_no_synths') return false;
  let bought = false;
  for (let guard = 0; guard < 200; guard++) {
    let picked = -1;
    let bestCost = null;
    for (const t of SYNTH_TIERS) {
      const cost = getSynthCost(t.id, state.synthBought[t.id] || 0);
      if (D(state.points).gte(cost) && (!bestCost || cost.lt(bestCost))) {
        picked = t.id;
        bestCost = cost;
      }
    }
    if (picked === -1) break;
    state.points = D(state.points).sub(bestCost);
    state.synthBought[picked] = (state.synthBought[picked] || 0) + 1;
    state.synths[picked] = D(state.synths[picked] || 0).add(1);
    bought = true;
  }
  for (let guard = 0; guard < 200; guard++) {
    const tCost = getSynthTickCost(state.synthTickLevel || 0);
    if (D(state.entropy || 0).lt(tCost)) break;
    state.entropy = D(state.entropy || 0).sub(tCost);
    state.synthTickLevel = (state.synthTickLevel || 0) + 1;
    bought = true;
  }
  return bought;
}

export function getCompilerMaxSpecs(state) {
  if (state.totalReAscensions <= 0) return 0;
  return 1 + (state.reAscensionUpgrades.parallelCompiler || 0);
}

export function generateCompilerSpec(state) {
  const pool = COMPILER_CONDITIONS.slice();
  const picked = [];
  while (picked.length < 2 && pool.length > 0) {
    const idx = Math.floor(Math.random() * pool.length);
    const c = pool.splice(idx, 1)[0];
    if (c.id === 'no_digit' && picked.some((p) => p.id === 'has_digit' || p.id === 'two_digits')) continue;
    if ((c.id === 'has_digit' || c.id === 'two_digits') && picked.some((p) => p.id === 'no_digit')) continue;
    if (c.id === 'len_le_10' && picked.some((p) => p.id === 'len_ge_12')) continue;
    if (c.id === 'len_ge_12' && picked.some((p) => p.id === 'len_le_10')) continue;
    picked.push(c);
  }
  const baseReward = D(15)
    .mul(D(2).pow(state.reAscensionUpgrades.byteAmp || 0))
    .mul(getFirewallSynergyMult(state))
    .mul(getFluxCbMult(state))
    .mul(hasLoomThread(state, 'byte') ? 10 : 1)
    .floor();
  return {
    ids: picked.map((p) => p.id),
    labels: picked.map((p) => p.label),
    reward: baseReward
  };
}

export function ensureCompilerSpecs(state) {
  const max = getCompilerMaxSpecs(state);
  if (!Array.isArray(state.compilerSpecs)) state.compilerSpecs = [];
  while (state.compilerSpecs.length < max) {
    state.compilerSpecs.push(generateCompilerSpec(state));
  }
  if (state.compilerSpecs.length > max) {
    state.compilerSpecs.length = max;
  }
}

export function rerollCompilerSpecs(state) {
  state.compilerSpecs = [];
  ensureCompilerSpecs(state);
}

export function checkCompilerSpecs(state, str) {
  if (state.totalReAscensions <= 0) return D(0);
  ensureCompilerSpecs(state);
  let gained = D(0);
  for (let i = 0; i < state.compilerSpecs.length; i++) {
    const spec = state.compilerSpecs[i];
    const ok = spec.ids.every((id) => {
      const cond = COMPILER_CONDITIONS.find((c) => c.id === id);
      return cond ? cond.check(str) : true;
    });
    if (ok) {
      gained = gained.add(D(spec.reward || 0));
      state.compilerSpecs[i] = generateCompilerSpec(state);
    }
  }
  state.compiledBytes = D(state.compiledBytes || 0).add(gained);
  return gained;
}
