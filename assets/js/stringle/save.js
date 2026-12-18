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
    autoEnabled: true,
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
      tpAmplifier: 0,
      passiveAp: 0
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
      spMultiplier: 0,
      passiveRap: 0
    },
    essencePoints: D(0),
    numeratorRolls: 0,
    numeratorBestNum: null,
    numeratorBestEp: D(0),
    numeratorAutoEnabled: false,
    numeratorUpgrades: {
      opSteps: 0,
      chainAmp: 0,
      numEpMult: 0,
      handSize: 0,
      spSynergy: 0
    },
    stellarCores: D(0),
    totalIgnitions: 0,
    ignitionUpgrades: {
      eternalSingularity: 0,
      pickaxeForge: 0,
      deepShaft: 0,
      scAmplifier: 0,
      passiveTp: 0
    },
    quarryDepth: 1,
    quarryMaxDepth: 1,
    quarryAutoEnabled: true,
    quarryAutoRegen: true,
    ores: {
      iron: D(0),
      cobalt: D(0),
      crimsonite: D(0),
      aether: D(0),
      solarium: D(0),
      prismite: D(0)
    },
    quarryUpgrades: {
      pickPower: 0,
      cleave: 0,
      autoDrill: 0,
      oreFortune: 0,
      solariumExp: 0
    },
    crystalPoints: D(0),
    totalCrystallizations: 0,
    crystallizeUpgrades: {
      eternalQuarry: 0,
      passiveSp: 0,
      gardenSpeed: 0,
      cpAmplifier: 0
    },
    unlockedCrystals: ['quartz', 'amethyst'],
    gardenPlots: Array(25).fill(null),
    facetGems: [],
    firewallWorld: 1,
    grasslandsStage: 1,
    grasslandsMaxStage: 1,
    grasslandsWinsOnStage: 0,
    grasslandsPlayerHp: D(100),
    grasslandsEnemyHp: D(50),
    reincarnations: 0,
    soulPoints: D(0),
    phantasm: D(0),
    phantasmUpgrades: {
      phBaseMult: 0,
      phStartSoul: 0,
      phExtraRolls: 0,
      phShopSlots: 0,
      phJokerPack: 0,
      phJokerPack2: 0
    },
    ante: 0,
    anteRound: 1,
    anteRollsLeft: 5,
    anteScore: D(0),
    runRoundsCleared: 0,
    runBestRoll: D(0),
    runGameOver: null,
    runPhase: 'playing',
    activeBossBlind: null,
    bossChoices: [],
    jokerShop: [],
    ownedJokers: [],
    slotEnchants: Array(MAX_LENGTH).fill(null),
    maxAnte: 0,
    helix: D(0),
    totalHelixResets: 0,
    helixUpgrades: {
      helixAmp: 0,
      starLuck: 0,
      novaPower: 0,
      chartPower: 0,
      keepPhantasm: 0,
      hxJokerPack: 0,
      hxJokerPack2: 0
    },
    starChart: Array(25).fill(null),
    starInventory: [],
    starFragments: D(0),
    generatorUnlocked: false,
    constellations: [],
    sfUpgrades: {
      sfAmp: 0,
      forgeDiscount: 0,
      instantRollR1: 0,
      sfCooldown: 0,
      r1Autoplay: 0,
      r1AutoEnchant: 0,
      sfJokerPack: 0,
      r1TargetAutoEnchant: 0,
      sfJokerPack2: 0
    },
    r1AutoplayEnabled: false,
    r1AutoplayJokers: [],
    r1AutoEnchantType: 'gold',
    r1AutoEnchantSlots: Array(MAX_LENGTH).fill(null),
    nebula: D(0),
    totalNebulaEarned: D(0),
    totalNebulas: 0,
    blackHoleMass: D(0),
    nebulaUpgrades: {
      nbAmp: 0,
      nbScore: 0,
      nbSfMult: 0,
      nbJokerSlot: 0,
      nbAnteSkip: 0,
      nbJokerPack: 0,
      nbJokerPack2: 0
    },
    riftShards: D(0),
    riftBossesDefeated: 0,
    riftBossesEnabled: true,
    activeRiftBoss: null,
    riftRelics: {
      biasDigits: 0,
      biasUpper: 0,
      biasLower: 0,
      relicWeakness: 0,
      relicShards: 0,
      relicNb: 0,
      relicMass: 0,
      riftJokerPack: 0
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
    singularityUpgrades: { ...def.singularityUpgrades, ...(parsed.singularityUpgrades || {}) },
    essencePoints: safeDec(parsed.essencePoints, 0),
    numeratorRolls: safeInt(parsed.numeratorRolls, 0),
    numeratorBestNum: typeof parsed.numeratorBestNum === 'number' ? parsed.numeratorBestNum : null,
    numeratorBestEp: safeDec(parsed.numeratorBestEp, 0),
    numeratorAutoEnabled: Boolean(parsed.numeratorAutoEnabled),
    numeratorUpgrades: { ...def.numeratorUpgrades, ...(parsed.numeratorUpgrades || {}) },
    stellarCores: safeDec(parsed.stellarCores, 0),
    totalIgnitions: safeInt(parsed.totalIgnitions, 0),
    ignitionUpgrades: { ...def.ignitionUpgrades, ...(parsed.ignitionUpgrades || {}) },
    quarryDepth: Math.max(1, safeInt(parsed.quarryDepth, 1)),
    quarryMaxDepth: Math.max(1, safeInt(parsed.quarryMaxDepth, safeInt(parsed.quarryDepth, 1))),
    quarryAutoEnabled: typeof parsed.quarryAutoEnabled === 'boolean' ? parsed.quarryAutoEnabled : true,
    quarryAutoRegen: typeof parsed.quarryAutoRegen === 'boolean' ? parsed.quarryAutoRegen : true,
    ores: {
      iron: safeDec(parsed.ores?.iron, 0),
      cobalt: safeDec(parsed.ores?.cobalt, 0),
      crimsonite: safeDec(parsed.ores?.crimsonite, 0),
      aether: safeDec(parsed.ores?.aether, 0),
      solarium: safeDec(parsed.ores?.solarium, 0),
      prismite: safeDec(parsed.ores?.prismite, 0)
    },
    quarryUpgrades: { ...def.quarryUpgrades, ...(parsed.quarryUpgrades || {}) },
    crystalPoints: safeDec(parsed.crystalPoints, 0),
    totalCrystallizations: safeInt(parsed.totalCrystallizations, 0),
    crystallizeUpgrades: { ...def.crystallizeUpgrades, ...(parsed.crystallizeUpgrades || {}) },
    unlockedCrystals: Array.isArray(parsed.unlockedCrystals) ? parsed.unlockedCrystals : ['quartz', 'amethyst'],
    gardenPlots: Array.isArray(parsed.gardenPlots) && parsed.gardenPlots.length === 25 ? parsed.gardenPlots : Array(25).fill(null),
    facetGems: Array.isArray(parsed.facetGems) ? parsed.facetGems : [],
    firewallWorld: parsed.firewallWorld === 2 ? 2 : 1,
    grasslandsStage: Math.max(1, safeInt(parsed.grasslandsStage, 1)),
    grasslandsMaxStage: Math.max(1, safeInt(parsed.grasslandsMaxStage, 1)),
    grasslandsWinsOnStage: safeInt(parsed.grasslandsWinsOnStage, 0),
    grasslandsPlayerHp: safeDec(parsed.grasslandsPlayerHp, 100, D(100)),
    grasslandsEnemyHp: safeDec(parsed.grasslandsEnemyHp, 50, D(50)),
    reincarnations: safeInt(parsed.reincarnations, 0),
    soulPoints: safeDec(parsed.soulPoints, 0),
    phantasm: safeDec(parsed.phantasm, 0),
    phantasmUpgrades: { ...def.phantasmUpgrades, ...(parsed.phantasmUpgrades || {}) },
    ante: safeInt(parsed.ante, 0),
    anteRound: Math.max(1, Math.min(3, safeInt(parsed.anteRound, 1))),
    anteRollsLeft: Math.max(0, safeInt(parsed.anteRollsLeft, 5)),
    anteScore: safeDec(parsed.anteScore, 0),
    runRoundsCleared: safeInt(parsed.runRoundsCleared, 0),
    runBestRoll: safeDec(parsed.runBestRoll, 0),
    runGameOver: parsed.runGameOver || null,
    runPhase: typeof parsed.runPhase === 'string' ? parsed.runPhase : 'playing',
    activeBossBlind: parsed.activeBossBlind || null,
    bossChoices: Array.isArray(parsed.bossChoices) ? parsed.bossChoices : [],
    jokerShop: Array.isArray(parsed.jokerShop) ? parsed.jokerShop : [],
    ownedJokers: Array.isArray(parsed.ownedJokers) ? parsed.ownedJokers : [],
    slotEnchants: Array.isArray(parsed.slotEnchants) && parsed.slotEnchants.length === MAX_LENGTH ? parsed.slotEnchants : Array(MAX_LENGTH).fill(null),
    maxAnte: safeInt(parsed.maxAnte, 0),
    helix: safeDec(parsed.helix, 0),
    totalHelixResets: safeInt(parsed.totalHelixResets, 0),
    helixUpgrades: { ...def.helixUpgrades, ...(parsed.helixUpgrades || {}) },
    starChart: Array.isArray(parsed.starChart) && parsed.starChart.length === 25 ? parsed.starChart : Array(25).fill(null),
    starInventory: Array.isArray(parsed.starInventory) ? parsed.starInventory : [],
    starFragments: safeDec(parsed.starFragments, 0),
    generatorUnlocked: Boolean(parsed.generatorUnlocked),
    constellations: Array.isArray(parsed.constellations) ? parsed.constellations : [],
    sfUpgrades: { ...def.sfUpgrades, ...(parsed.sfUpgrades || {}) },
    r1AutoplayEnabled: Boolean(parsed.r1AutoplayEnabled),
    r1AutoplayJokers: Array.isArray(parsed.r1AutoplayJokers) ? parsed.r1AutoplayJokers : [],
    r1AutoEnchantType: typeof parsed.r1AutoEnchantType === 'string' ? parsed.r1AutoEnchantType : 'gold',
    r1AutoEnchantSlots: Array.isArray(parsed.r1AutoEnchantSlots) && parsed.r1AutoEnchantSlots.length === MAX_LENGTH
      ? parsed.r1AutoEnchantSlots
      : Array(MAX_LENGTH).fill(null),
    nebula: safeDec(parsed.nebula, 0),
    totalNebulaEarned: safeDec(parsed.totalNebulaEarned, 0),
    totalNebulas: safeInt(parsed.totalNebulas, 0),
    blackHoleMass: safeDec(parsed.blackHoleMass, 0),
    nebulaUpgrades: { ...def.nebulaUpgrades, ...(parsed.nebulaUpgrades || {}) },
    riftShards: safeDec(parsed.riftShards, 0),
    riftBossesDefeated: safeInt(parsed.riftBossesDefeated, 0),
    riftBossesEnabled: parsed.riftBossesEnabled !== undefined ? Boolean(parsed.riftBossesEnabled) : true,
    activeRiftBoss: parsed.activeRiftBoss || null,
    riftRelics: { ...def.riftRelics, ...(parsed.riftRelics || {}) }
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
