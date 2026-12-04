import { MAX_LENGTH, RULES, SLOT_FILTERS } from './data.js';

const SAVE_KEY = 'pwoofy_stringle_save_v1';

export function createDefaultState() {
  return {
    version: 12,
    points: 0,
    totalPointsEarned: 0,
    totalRolls: 0,
    bestRoll: 0,
    bestRollStr: '',
    rebirthPoints: 0,
    totalRebirths: 0,
    prestigePoints: 0,
    totalPrestiges: 0,
    ascensionPoints: 0,
    totalAscensions: 0,
    lastSaveTime: Date.now(),
    reAscensionPoints: 0,
    totalReAscensions: 0,
    compiledBytes: 0,
    compilerSpecs: [],
    mutationCharges: 0,
    entropy: 0,
    synths: [0, 0, 0, 0],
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
      instantReveal: 0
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
      slotFilters: 0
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
      passiveRp: 0
    },
    reAscensionUpgrades: {
      realityFold: 0,
      rapApSurge: 0,
      byteAmp: 0,
      parallelCompiler: 0,
      eternalAscension: 0,
      theFirewall: 0
    },
    autobuyers: {
      autoRollUpg: false,
      autoMutUpg: false,
      autoSynths: false,
      autoRules: false
    },
    autobuyerEnabled: {
      autoRollUpg: true,
      autoMutUpg: true,
      autoSynths: true,
      autoRules: true
    },
    unlockedRules: RULES.filter((r) => r.starter).map((r) => r.id),
    completedMilestones: [],
    ruleHits: {},
    ruleExamples: {},
    topOverall: [],
    history: [],
    firewallPoints: 0,
    firewallStage: 1,
    firewallMaxStage: 1,
    firewallWinsOnStage: 0,
    firewallPlayerHp: 100,
    firewallEnemyHp: 40,
    firewallUpgrades: {
      baseAtk: 0,
      baseDef: 0,
      atkMult: 0,
      defMult: 0,
      maxHp: 0
    },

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

function normalizeArr4(arr) {
  const out = [0, 0, 0, 0];
  if (!Array.isArray(arr)) return out;
  for (let i = 0; i < 4; i++) {
    out[i] = typeof arr[i] === 'number' && Number.isFinite(arr[i]) ? arr[i] : 0;
  }
  return out;
}

function mergeParsed(parsed) {
  const def = createDefaultState();
  const prestigeUpgrades = { ...def.prestigeUpgrades, ...(parsed.prestigeUpgrades || {}) };
  const maxFilters = prestigeUpgrades.slotFilters || 0;
  return {
    ...def,
    ...parsed,
    totalPointsEarned: typeof parsed.totalPointsEarned === 'number' ? parsed.totalPointsEarned : (parsed.points || 0),
    bestRollStr: typeof parsed.bestRollStr === 'string' ? parsed.bestRollStr : '',
    rebirthPoints: typeof parsed.rebirthPoints === 'number' ? parsed.rebirthPoints : 0,
    totalRebirths: typeof parsed.totalRebirths === 'number' ? parsed.totalRebirths : 0,
    prestigePoints: typeof parsed.prestigePoints === 'number' ? parsed.prestigePoints : 0,
    totalPrestiges: typeof parsed.totalPrestiges === 'number' ? parsed.totalPrestiges : 0,
    lastSaveTime: typeof parsed.lastSaveTime === 'number' ? parsed.lastSaveTime : Date.now(),
    ascensionPoints: typeof parsed.ascensionPoints === 'number' ? parsed.ascensionPoints : 0,
    totalAscensions: typeof parsed.totalAscensions === 'number' ? parsed.totalAscensions : 0,
    reAscensionPoints: typeof parsed.reAscensionPoints === 'number' ? parsed.reAscensionPoints : 0,
    totalReAscensions: typeof parsed.totalReAscensions === 'number' ? parsed.totalReAscensions : 0,
    compiledBytes: typeof parsed.compiledBytes === 'number' ? parsed.compiledBytes : 0,
    compilerSpecs: Array.isArray(parsed.compilerSpecs) ? parsed.compilerSpecs : [],
    mutationCharges: typeof parsed.mutationCharges === 'number' ? parsed.mutationCharges : 0,
    entropy: typeof parsed.entropy === 'number' ? parsed.entropy : 0,
    trialBackup: parsed.trialBackup && typeof parsed.trialBackup === 'object' ? parsed.trialBackup : null,
    synths: normalizeArr4(parsed.synths),
    synthBought: normalizeArr4(parsed.synthBought),
    synthTickLevel: typeof parsed.synthTickLevel === 'number' ? parsed.synthTickLevel : 0,
    overclockCount: typeof parsed.overclockCount === 'number' ? parsed.overclockCount : 0,
    overclockUntil: typeof parsed.overclockUntil === 'number' ? parsed.overclockUntil : 0,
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
    firewallPoints: typeof parsed.firewallPoints === 'number' ? parsed.firewallPoints : 0,
    firewallStage: typeof parsed.firewallStage === 'number' ? Math.max(1, parsed.firewallStage) : 1,
    firewallMaxStage: typeof parsed.firewallMaxStage === 'number' ? Math.max(1, parsed.firewallMaxStage) : 1,
    firewallWinsOnStage: typeof parsed.firewallWinsOnStage === 'number' ? parsed.firewallWinsOnStage : 0,
    firewallPlayerHp: typeof parsed.firewallPlayerHp === 'number' ? parsed.firewallPlayerHp : 100,
    firewallEnemyHp: typeof parsed.firewallEnemyHp === 'number' ? parsed.firewallEnemyHp : 40,
    firewallUpgrades: { ...def.firewallUpgrades, ...(parsed.firewallUpgrades || {}) },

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
  if (typeof parsed.points !== 'number' || !parsed.upgrades) {
    throw new Error('Invalid save payload');
  }
  return mergeParsed(parsed);
}

export function clearSave() {
  localStorage.removeItem(SAVE_KEY);
}
