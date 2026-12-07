import { D } from './bignum.js';
import { MAX_LENGTH, RULES, SLOT_FILTERS } from './data.js';

const SAVE_KEY = 'pwoofy_stringle_save_v1';

export function createDefaultState() {
  return {
    version: 12,
    points: D(0),
    pointsThisRebirth: D(0),
    totalPointsEarned: D(0),
    totalRolls: 0,
    bestRoll: D(0),
    bestRollStr: '',
    rebirthPoints: D(0),
    totalRebirths: 0,
    prestigePoints: D(0),
    totalPrestiges: 0,
    ascensionPoints: D(0),
    totalAscensions: 0,
    lastSaveTime: Date.now(),
    reAscensionPoints: D(0),
    totalReAscensions: 0,
    compiledBytes: D(0),
    compilerSpecs: [],
    mutationCharges: 0,
    entropy: D(0),
    synths: [D(0), D(0), D(0), D(0)],
    synthBought: [0, 0, 0, 0],
    synthTickLevel: 0,
    overclockCount: 0,
    overclockUntil: 0,
    autoEnabled: false,
    instantEnabled: false,
    sfxEnabled: false,
    activeTrial: null,
    completedTrials: [],
    trialBackup: null,
    slotFilters: Array(MAX_LENGTH).fill(null),
    upgrades: {
      pointMulti: 0,
      cooldown: 0,
      revealSpeed: 0,
      voidBias: 0,
      indexBonus: 0,
      comboBonus: 0,
      luckyCrit: 0,
      autoRoll: 0,
      boostRare: 0,
      boostEpic: 0,
      boostHigh: 0,
      pointCompress: 0
    },
    mutatorUpgrades: {
      mutDiscount: 0,
      mutPayout: 0,
      mutCharges: 0,
      mutSynergy: 0
    },
    rebirthUpgrades: {
      rpPower: 0,
      rpGain: 0,
      headStart: 0,
      permCooldown: 0,
      keepAuto: 0,
      instantReveal: 0,
      rpPointSynergy: 0
    },
    prestigeUpgrades: {
      prestigePower: 0,
      rpSurge: 0,
      narrowPool: 0,
      critAmp: 0,
      keepRpRules: 0,
      instantStart: 0,
      mutator: 0,
      synthesizers: 0,
      slotFilters: 0,
      ppRpSynergy: 0,
    },
    ascensionUpgrades: {
      ascendedRules: 0,
      ascensionPower: 0,
      autobuyers: 0,
      keepPrestige: 0,
      theCrucible: 0,
      apAmplifier: 0,
      synthOverdrive: 0,
      ppCascade: 0,
      entropyExp: 0,
      passiveRp: 0,
      apPpSynergy: 0
    },
    reAscensionUpgrades: {
      realityFold: 0,
      rapApSurge: 0,
      byteAmp: 0,
      parallelCompiler: 0,
      eternalAscension: 0,
      theFirewall: 0,
      rapApSynergy: 0,
      passivePp: 0,
      fwOverdrive: 0,
      fwSingularity: 0,
      rcHyperdrive: 0
    },
    autobuyers: {
      autoRollUpg: false,
      autoPtRules: false,
      autoRpUpg: false,
      autoRpRules: false,
      autoMutUpg: false,
      autoSynths: false,
      autoPpUpg: false,
      autoPpRules: false,
      autoApRules: false,
      autoApUpg: false
    },
    autobuyerEnabled: {
      autoRollUpg: true,
      autoPtRules: true,
      autoRpUpg: true,
      autoRpRules: true,
      autoMutUpg: true,
      autoSynths: true,
      autoPpUpg: true,
      autoPpRules: true,
      autoApRules: true,
      autoApUpg: true
    },
    autoItemDisabled: {},
    unlockedRules: RULES.filter((r) => r.starter).map((r) => r.id),
    completedMilestones: [],
    ruleHits: {},
    ruleExamples: {},
    topOverall: [],
    history: [],
    firewallPoints: D(0),
    firewallStage: 1,
    firewallMaxStage: 1,
    firewallWinsOnStage: 0,
    firewallPlayerHp: D(100),
    firewallEnemyHp: D(40),
    firewallUpgrades: {
      baseAtk: 0,
      baseDef: 0,
      atkMult: 0,
      defMult: 0,
      maxHp: 0,
      rapBoost: 0,
      rcBoost: 0,
      rcPower: 0,
      atkDefExp: 0
    },
    firewallEverMaxStage: 1,
    firewallAutoEnabled: true,
    rebootCycles: D(0),
    totalReboots: 0,
    rebootUpgrades: {
      kernelOverclock: 0,
      exploitScaling: 0,
      gauntletCompress: 0,
      warmBoot: 0,
      wallBreaker: 0,
      fluxSync: 0,
      omegaKernel: 0
    },
    flux: D(0),
    pipelineStreak: 0,
    pipelineContract: null,
    researchUpgrades: {
      pipelineSlots: 0,
      unlockOps: 0,
      streakShield: 0,
      fluxAmp: 0
    },
    matrixCores: D(0),
    matrixBoardsCleared: 0,
    matrixCarvedRules: [],
    matrixUpgrades: {
      diagonalTrace: 0,
      wildcardTiles: 0,
      boardRerolls: 0,
      mcAmp: 0,
      defeatHim: 0
    },
    architectDefeated: false,
    transcendencePoints: D(0),
    totalTranscendences: 0,
    transcendenceUpgrades: {
      eternalLayers: 0,
      cosmicScale: 0,
      loomThreads: 0,
      tpAmplifier: 0
    },
    activeLoomThreads: [],
    singularityPoints: D(0),
    totalSingularities: 0,
    isDilated: false,
    tachyonShards: D(0),
    dilatedTime: D(0),
    singularityUpgrades: {
      eternalLoom: 0,
      tachyonAmp: 0,
      dilationPower: 0,
      spMultiplier: 0
    }
  };
}

function normalizeFilters(arr, maxAllowed) {
  const out = Array(MAX_LENGTH).fill(null);
  if (!Array.isArray(arr)) return out;
  let used = 0;
  for (let i = 0; i < MAX_LENGTH; i++) {
    const val = arr[i];
    if (typeof val === 'string' && SLOT_FILTERS[val] && used < maxAllowed) {
      out[i] = val;
      used++;
    }
  }
  return out;
}

function normalizeDecArr4(arr) {
  const out = [D(0), D(0), D(0), D(0)];
  if (!Array.isArray(arr)) return out;
  for (let i = 0; i < 4; i++) {
    const v = arr[i];
    if (v === null || v === Infinity || v === 'Infinity') {
      out[i] = D(1, 300);
    } else if (v !== undefined) {
      const d = D(v);
      out[i] = d.lt(0) ? D(0) : d;
    }
  }
  return out;
}

function normalizeArr4(arr) {
  const out = [0, 0, 0, 0];
  if (!Array.isArray(arr)) return out;
  for (let i = 0; i < 4; i++) {
    const v = arr[i];
    out[i] = typeof v === 'number' && Number.isFinite(v) ? Math.max(0, v) : 0;
  }
  return out;
}

function mergeParsed(parsed) {
  const def = createDefaultState();
  // JSON.stringify(Infinity) serializes as null; recover null/Infinity currencies to 1e300
  const safeDec = (v, fallback = 0, recoverCap = D(1, 300)) => {
    if (v === null || v === Infinity || v === 'Infinity') return D(recoverCap);
    if (v === undefined) return D(fallback);
    const d = D(v);
    return d.lt(0) ? D(fallback) : d;
  };
  const safeInt = (v, fallback = 0) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, v) : fallback);
  const prestigeUpgrades = { ...def.prestigeUpgrades, ...(parsed.prestigeUpgrades || {}) };
  const maxFilters = prestigeUpgrades.slotFilters || 0;
  return {
    ...def,
    ...parsed,
    points: safeDec(parsed.points, 0),
    pointsThisRebirth: safeDec(parsed.pointsThisRebirth, safeDec(parsed.points, 0)),
    totalPointsEarned: safeDec(parsed.totalPointsEarned, safeDec(parsed.points, 0)),
    bestRoll: safeDec(parsed.bestRoll, 0),
    bestRollStr: typeof parsed.bestRollStr === 'string' ? parsed.bestRollStr : '',
    rebirthPoints: safeDec(parsed.rebirthPoints, 0),
    totalRebirths: safeInt(parsed.totalRebirths, 0),
    prestigePoints: safeDec(parsed.prestigePoints, 0),
    totalPrestiges: safeInt(parsed.totalPrestiges, 0),
    lastSaveTime: typeof parsed.lastSaveTime === 'number' ? parsed.lastSaveTime : Date.now(),
    ascensionPoints: safeDec(parsed.ascensionPoints, 0),
    totalAscensions: safeInt(parsed.totalAscensions, 0),
    reAscensionPoints: safeDec(parsed.reAscensionPoints, 0),
    totalReAscensions: safeInt(parsed.totalReAscensions, 0),
    compiledBytes: safeDec(parsed.compiledBytes, 0),
    compilerSpecs: Array.isArray(parsed.compilerSpecs) ? parsed.compilerSpecs : [],
    autoItemDisabled: parsed.autoItemDisabled && typeof parsed.autoItemDisabled === 'object' ? parsed.autoItemDisabled : {},
    mutationCharges: safeInt(parsed.mutationCharges, 0),
    entropy: safeDec(parsed.entropy, 0),
    trialBackup: parsed.trialBackup && typeof parsed.trialBackup === 'object'
      ? {
          ...parsed.trialBackup,
          points: safeDec(parsed.trialBackup.points, 0),
          pointsThisRebirth: safeDec(parsed.trialBackup.pointsThisRebirth, safeDec(parsed.trialBackup.points, 0)),
          rebirthPoints: safeDec(parsed.trialBackup.rebirthPoints, 0)
        }
      : null,
    synths: normalizeDecArr4(parsed.synths),
    synthBought: normalizeArr4(parsed.synthBought),
    synthTickLevel: safeInt(parsed.synthTickLevel, 0),
    overclockCount: safeInt(parsed.overclockCount, 0),
    overclockUntil: safeInt(parsed.overclockUntil, 0),
    instantEnabled: Boolean(parsed.instantEnabled),
    sfxEnabled: Boolean(parsed.sfxEnabled),
    activeTrial: typeof parsed.activeTrial === 'string' ? parsed.activeTrial : null,
    completedTrials: Array.isArray(parsed.completedTrials) ? parsed.completedTrials : [],
    slotFilters: normalizeFilters(parsed.slotFilters, maxFilters),
    upgrades: { ...def.upgrades, ...(parsed.upgrades || {}) },
    mutatorUpgrades: { ...def.mutatorUpgrades, ...(parsed.mutatorUpgrades || {}) },
    rebirthUpgrades: { ...def.rebirthUpgrades, ...(parsed.rebirthUpgrades || {}) },
    prestigeUpgrades,
    ascensionUpgrades: { ...def.ascensionUpgrades, ...(parsed.ascensionUpgrades || {}) },
    reAscensionUpgrades: { ...def.reAscensionUpgrades, ...(parsed.reAscensionUpgrades || {}) },
    autobuyers: { ...def.autobuyers, ...(parsed.autobuyers || {}) },
    autobuyerEnabled: { ...def.autobuyerEnabled, ...(parsed.autobuyerEnabled || {}) },
    unlockedRules: Array.isArray(parsed.unlockedRules) ? parsed.unlockedRules : def.unlockedRules,
    completedMilestones: Array.isArray(parsed.completedMilestones) ? parsed.completedMilestones : [],
    ruleHits: parsed.ruleHits && typeof parsed.ruleHits === 'object' ? parsed.ruleHits : {},
    ruleExamples: parsed.ruleExamples && typeof parsed.ruleExamples === 'object' ? parsed.ruleExamples : {},
    topOverall: Array.isArray(parsed.topOverall) ? parsed.topOverall.slice(0, 5) : [],
    history: Array.isArray(parsed.history) ? parsed.history.slice(0, 50) : [],
    firewallPoints: safeDec(parsed.firewallPoints, 0),
    firewallStage: safeInt(parsed.firewallStage, 1),
    firewallMaxStage: safeInt(parsed.firewallMaxStage, 1),
    firewallWinsOnStage: safeInt(parsed.firewallWinsOnStage, 0),
    firewallPlayerHp: safeDec(parsed.firewallPlayerHp, 100, D(100)),
    firewallEnemyHp: safeDec(parsed.firewallEnemyHp, 40, D(40)),
    firewallUpgrades: { ...def.firewallUpgrades, ...(parsed.firewallUpgrades || {}) },
    firewallEverMaxStage: typeof parsed.firewallEverMaxStage === 'number' && Number.isFinite(parsed.firewallEverMaxStage) ? Math.max(parsed.firewallEverMaxStage, parsed.firewallMaxStage || 1) : (parsed.firewallMaxStage || 1),
    firewallAutoEnabled: typeof parsed.firewallAutoEnabled === 'boolean' ? parsed.firewallAutoEnabled : true,
    rebootCycles: safeDec(parsed.rebootCycles, 0),
    totalReboots: safeInt(parsed.totalReboots, 0),
    rebootUpgrades: { ...def.rebootUpgrades, ...(parsed.rebootUpgrades || {}) },
    flux: safeDec(parsed.flux, 0),
    pipelineStreak: safeInt(parsed.pipelineStreak, 0),
    pipelineContract: parsed.pipelineContract || null,
    researchUpgrades: { ...def.researchUpgrades, ...(parsed.researchUpgrades || {}) },
    matrixCores: safeDec(parsed.matrixCores, 0),
    matrixBoardsCleared: safeInt(parsed.matrixBoardsCleared, 0),
    matrixCarvedRules: Array.isArray(parsed.matrixCarvedRules) ? parsed.matrixCarvedRules : [],
    matrixUpgrades: { ...def.matrixUpgrades, ...(parsed.matrixUpgrades || {}) },
    architectDefeated: Boolean(parsed.architectDefeated),
    transcendencePoints: safeDec(parsed.transcendencePoints, 0),
    totalTranscendences: safeInt(parsed.totalTranscendences, 0),
    transcendenceUpgrades: { ...def.transcendenceUpgrades, ...(parsed.transcendenceUpgrades || {}) },
    activeLoomThreads: Array.isArray(parsed.activeLoomThreads) ? parsed.activeLoomThreads : [],
    singularityPoints: safeDec(parsed.singularityPoints, 0),
    totalSingularities: safeInt(parsed.totalSingularities, 0),
    isDilated: Boolean(parsed.isDilated),
    tachyonShards: safeDec(parsed.tachyonShards, 0),
    dilatedTime: safeDec(parsed.dilatedTime, 0),
    singularityUpgrades: { ...def.singularityUpgrades, ...(parsed.singularityUpgrades || {}) }
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return createDefaultState();
    return mergeParsed(JSON.parse(raw));
  } catch {
    return createDefaultState();
  }
}

export function saveState(state) {
  try {
    state.lastSaveTime = Date.now();
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch {
    return false;
  }
  return true;
}


export function exportSaveString(state) {
  return btoa(unescape(encodeURIComponent(JSON.stringify(state))));
}

export function importSaveString(str) {
  const decoded = decodeURIComponent(escape(atob(str.trim())));
  const parsed = JSON.parse(decoded);
  if (parsed.points === undefined || !parsed.upgrades) {
    throw new Error('Invalid save payload');
  }
  return mergeParsed(parsed);
}

export function clearSave() {
  localStorage.removeItem(SAVE_KEY);
}
