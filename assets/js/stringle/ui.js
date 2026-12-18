import { D } from './bignum.js';
import { MAX_LENGTH, SLOT_ENCHANTS, SLOT_FILTERS, SLOT_FILTER_ORDER, TRIALS } from './data.js';
import {
  checkActiveTrialCompletion,
  checkCompilerSpecs,
  checkMilestones,
  evaluateRoll,
  evaluateReincarnatedRoll,
  getReincarnationRuleScore,
  generateRoll,
  isReincarnated,
  isHelixUnlocked,
  isNebulaUnlocked,
  isRiftUnlocked,
  tickPassiveHelix,
  tickBlackHole,
  tickAstralAutoPhantasm,
  getActiveCharset,
  getActiveFilterCount,
  getCooldownMs,
  getMaxSlotFilters,
  getRevealStepMs,
  getVoidChance,
  processOfflineProgress,
  randomChar,
  runAutobuyers,
  tickPassiveRP,
  tickSynths,
  getFirewallEverMax,
  tickPassivePP,
  tickPassiveAP,
  tickPassiveRAP,
  tickPassiveTP,
  tickPassiveSP,
  tickSingularity,
  tickGarden
} from './engine.js';
import { formatNum } from './format.js';
import { loadState, saveState } from './save.js';
import { initAscension } from './ui/ascension.js';
import { initDebug } from './ui/debug.js';
import { initFirewall } from './ui/firewall.js';
import { initIndex } from './ui/index.js';
import { initMechanics } from './ui/mechanics.js';
import { initPrestige } from './ui/prestige.js';
import { initReAscension } from './ui/reascension.js';
import { initRebirth } from './ui/rebirth.js';
import { initSfx } from './ui/sfx.js';
import { initShop } from './ui/shop.js';
import { initStats } from './ui/stats.js';
import { initViewer } from './ui/viewer.js';
import { initResearch } from './ui/research.js';
import { initMatrix } from './ui/matrix.js';
import { initTranscendence } from './ui/transcendence.js';
import { initSingularity } from './ui/singularity.js';
import { initNumerator } from './ui/numerator.js';
import { initGuide } from './ui/guide.js';
import { initFusion } from './ui/fusion.js';
import { initCrystallize } from './ui/crystallize.js';
import { initReincarnate } from './ui/reincarnate.js';
import { initHelix } from './ui/helix.js';
import { initNebula } from './ui/nebula.js';
import { initRift } from './ui/rift.js';

let state = loadState();
let isRolling = false;
let cooldownEnd = 0;
let cooldownDuration = 0;
let lastFrameTime = Date.now();
let lastAutobuyTime = 0;
let lastGardenRenderTime = 0;

const el = {
  points: document.getElementById('points-display'),
  pointsHeaderWrap: document.getElementById('points-header-wrap'),
  rpHeaderWrap: document.getElementById('rp-header-wrap'),
  rpDisplay: document.getElementById('rp-display'),
  ppHeaderWrap: document.getElementById('pp-header-wrap'),
  ppDisplay: document.getElementById('pp-display'),
  apHeaderWrap: document.getElementById('ap-header-wrap'),
  apDisplay: document.getElementById('ap-display'),
  rapHeaderWrap: document.getElementById('rap-header-wrap'),
  rapDisplay: document.getElementById('rap-display'),
  tpHeaderWrap: document.getElementById('tp-header-wrap'),
  tpDisplay: document.getElementById('tp-display'),
  spHeaderWrap: document.getElementById('sp-header-wrap'),
  spDisplay: document.getElementById('sp-display'),
  scHeaderWrap: document.getElementById('sc-header-wrap'),
  scDisplay: document.getElementById('sc-display'),
  cpHeaderWrap: document.getElementById('cp-header-wrap'),
  cpDisplay: document.getElementById('cp-display'),
  reincHeaderWrap: document.getElementById('reinc-header-wrap'),
  helixHeaderWrap: document.getElementById('helix-header-wrap'),
  helixHeaderDisplay: document.getElementById('helix-header-display'),
  nebulaHeaderWrap: document.getElementById('nebula-header-wrap'),
  nebulaHeaderDisplay: document.getElementById('nebula-header-display'),
  nebulaTabBtn: document.getElementById('nebula-tab-btn'),
  riftHeaderWrap: document.getElementById('rift-header-wrap'),
  riftHeaderDisplay: document.getElementById('rift-header-display'),
  riftTabBtn: document.getElementById('rift-tab-btn'),
  reincDisplay: document.getElementById('reinc-display'),
  soulDisplay: document.getElementById('soul-display'),
  phantasmDisplay: document.getElementById('phantasm-display'),
  jokersTabBtn: document.getElementById('jokers-tab-btn'),
  enchantsTabBtn: document.getElementById('enchants-tab-btn'),
  activeTrialBanner: document.getElementById('active-trial-banner'),
  prestigeTabBtn: document.getElementById('prestige-tab-btn'),
  ascensionTabBtn: document.getElementById('ascension-tab-btn'),
  reascensionTabBtn: document.getElementById('reascension-tab-btn'),
  transcendenceTabBtn: document.getElementById('transcendence-tab-btn'),
  singularityTabBtn: document.getElementById('singularity-tab-btn'),
  ignitionTabBtn: document.getElementById('ignition-tab-btn'),
  crystallizeTabBtn: document.getElementById('crystallize-tab-btn'),
  mutatorStageBtn: document.getElementById('mutator-stage-btn'),
  synthStageBtn: document.getElementById('synth-stage-btn'),
  trialsStageBtn: document.getElementById('trials-stage-btn'),
  compilerStageBtn: document.getElementById('compiler-stage-btn'),
  firewallStageBtn: document.getElementById('firewall-stage-btn'),
  researchStageBtn: document.getElementById('research-stage-btn'),
  matrixStageBtn: document.getElementById('matrix-stage-btn'),
  loomStageBtn: document.getElementById('loom-stage-btn'),
  numeratorStageBtn: document.getElementById('numerator-stage-btn'),
  singularityStageBtn: document.getElementById('singularity-stage-btn'),
  fusionStageBtn: document.getElementById('fusion-stage-btn'),
  gardenStageBtn: document.getElementById('garden-stage-btn'),
  helixStageBtn: document.getElementById('helix-stage-btn'),
  mutatorUpgSubtabBtn: document.getElementById('mutator-upg-subtab-btn'),
  autoUpgSubtabBtn: document.getElementById('auto-upg-subtab-btn'),
  sfxBtn: document.getElementById('sfx-btn'),
  noneChanceTop: document.getElementById('none-chance-top'),
  poolMeta: document.getElementById('pool-meta'),
  filterMeta: document.getElementById('filter-meta'),
  filterCount: document.getElementById('filter-count'),
  clearFiltersBtn: document.getElementById('clear-filters-btn'),
  length: document.getElementById('length-display'),
  slots: document.getElementById('slots-container'),
  rollBtn: document.getElementById('roll-btn'),
  autoBtn: document.getElementById('auto-btn'),
  instantBtn: document.getElementById('instant-btn'),
  cooldownFill: document.getElementById('cooldown-fill'),
  matchesList: document.getElementById('matches-list'),
  lastGain: document.getElementById('last-gain'),
  historyList: document.getElementById('history-list'),
  stageRoll: document.getElementById('stage-roll'),
  stageViewer: document.getElementById('stage-viewer'),
  stageMutator: document.getElementById('stage-mutator'),
  stageSynth: document.getElementById('stage-synth'),
  stageTrials: document.getElementById('stage-trials'),
  stageCompiler: document.getElementById('stage-compiler'),
  stageFirewall: document.getElementById('stage-firewall'),
  offlineBanner: document.getElementById('offline-banner'),
  offlineText: document.getElementById('offline-text'),
  offlineCloseBtn: document.getElementById('offline-close-btn'),
  stageResearch: document.getElementById('stage-research'),
  stageMatrix: document.getElementById('stage-matrix'),
  stageLoom: document.getElementById('stage-loom'),
  stageNumerator: document.getElementById('stage-numerator'),
  stageSingularity: document.getElementById('stage-singularity'),
  stageFusion: document.getElementById('stage-fusion'),
  stageGarden: document.getElementById('stage-garden'),
  stageHelix: document.getElementById('stage-helix'),
};

function getSlotElements() {
  return Array.from(el.slots.querySelectorAll('.char-slot'));
}

function applySlotVisual(slotEl, val, hasFilter) {
  if (val === null) {
    slotEl.textContent = '∅';
    slotEl.className = `char-slot is-none${hasFilter ? ' has-filter' : ''}`;
  } else {
    slotEl.textContent = val;
    slotEl.className = `char-slot locked${hasFilter ? ' has-filter' : ''}`;
  }
}

function initSlots() {
  el.slots.innerHTML = '';
  for (let i = 0; i < MAX_LENGTH; i++) {
    const cell = document.createElement('div');
    cell.className = 'slot-cell';
    const box = document.createElement('div');
    box.className = 'char-slot';
    box.textContent = '-';
    const tag = document.createElement('div');
    tag.className = 'slot-filter-tag';
    box.addEventListener('click', () => cycleSlotFilter(i));
    cell.appendChild(box);
    cell.appendChild(tag);
    el.slots.appendChild(cell);
  }
  renderSlotFilters();
}

function resetStageDisplay(msg) {
  initSlots();
  el.matchesList.innerHTML = `<div class="dim">${msg}</div>`;
  el.lastGain.textContent = '+0';
  el.length.textContent = 'len: --';
}

function cycleSlotFilter(index) {
  const maxFilters = getMaxSlotFilters(state);
  if (maxFilters <= 0) return;
  const current = state.slotFilters[index];
  const activeCount = getActiveFilterCount(state);
  if (!current && activeCount >= maxFilters) return;
  const nextIdx = (SLOT_FILTER_ORDER.indexOf(current) + 1) % SLOT_FILTER_ORDER.length;
  state.slotFilters[index] = SLOT_FILTER_ORDER[nextIdx];
  saveState(state);
  renderSlotFilters();
  statsUI.renderStats();
}

function renderSlotFilters() {
  const reinc = isReincarnated(state);
  if (reinc) {
    el.filterMeta.classList.add('hidden');
    const enchArr = state.slotEnchants || Array(MAX_LENGTH).fill(null);
    Array.from(el.slots.children).forEach((cell, i) => {
      const enchKey = enchArr[i];
      const ench = enchKey ? SLOT_ENCHANTS[enchKey] : null;
      const box = cell.querySelector('.char-slot');
      const tag = cell.querySelector('.slot-filter-tag');
      cell.classList.remove('filterable');
      box.classList.toggle('has-filter', Boolean(ench));
      box.style.borderColor = ench ? ench.color : '';
      tag.textContent = ench ? ench.name : '';
      tag.style.color = ench ? ench.color : '';
    });
    return;
  }

  const maxFilters = getMaxSlotFilters(state);
  const activeCount = getActiveFilterCount(state);
  el.filterMeta.classList.toggle('hidden', maxFilters <= 0);
  if (maxFilters > 0) el.filterCount.textContent = `${activeCount}/${maxFilters}`;

  Array.from(el.slots.children).forEach((cell, i) => {
    const filterKey = state.activeTrial === 't_no_filters' ? null : state.slotFilters[i];
    const box = cell.querySelector('.char-slot');
    const tag = cell.querySelector('.slot-filter-tag');
    cell.classList.toggle('filterable', maxFilters > 0);
    box.classList.toggle('has-filter', Boolean(filterKey));
    box.style.borderColor = '';
    tag.textContent = filterKey && SLOT_FILTERS[filterKey] ? SLOT_FILTERS[filterKey].label : '';
    tag.style.color = '';
  });
}

function renderHeader() {
  const poolLen = getActiveCharset(state).length;
  el.points.textContent = formatNum(state.points);
  el.noneChanceTop.textContent = `[None] chance: ${Math.round(getVoidChance(state) * 100)}%`;
  el.poolMeta.textContent = `a-z, A-Z, 0-9 (${poolLen} chars, max 16)`;
  el.sfxBtn.textContent = `[sfx: ${state.sfxEnabled ? 'on' : 'off'}]`;
  el.researchStageBtn.classList.toggle('hidden', getFirewallEverMax(state) < 500);
  el.matrixStageBtn.classList.toggle('hidden', getFirewallEverMax(state) < 1000);

  const hasRp = state.totalRebirths > 0 || D(state.rebirthPoints).gt(0);
  const hasPp = state.totalPrestiges > 0 || D(state.prestigePoints).gt(0);
  const hasAp = state.totalAscensions > 0 || D(state.ascensionPoints).gt(0);
  const hasRap = state.totalReAscensions > 0 || D(state.reAscensionPoints).gt(0);

  el.rpHeaderWrap.classList.toggle('hidden', !hasRp);
  el.rpDisplay.textContent = formatNum(state.rebirthPoints);
  el.prestigeTabBtn.classList.toggle('hidden', !(hasRp || hasPp || hasAp || hasRap));

  el.ppHeaderWrap.classList.toggle('hidden', !hasPp);
  el.ppDisplay.textContent = formatNum(state.prestigePoints);
  el.ascensionTabBtn.classList.toggle('hidden', !(hasPp || hasAp || hasRap));

  el.apHeaderWrap.classList.toggle('hidden', !hasAp);
  el.apDisplay.textContent = formatNum(state.ascensionPoints);
  el.reascensionTabBtn.classList.toggle('hidden', !(hasAp || hasRap));

  el.rapHeaderWrap.classList.toggle('hidden', !hasRap);
  el.rapDisplay.textContent = formatNum(state.reAscensionPoints);

  const hasTp = (state.totalTranscendences || 0) > 0 || D(state.transcendencePoints || 0).gt(0);
  el.tpHeaderWrap.classList.toggle('hidden', !hasTp);
  el.tpDisplay.textContent = formatNum(state.transcendencePoints || 0);
  el.transcendenceTabBtn.classList.toggle('hidden', !(state.architectDefeated || hasTp));
  el.loomStageBtn.classList.toggle('hidden', (state.totalTranscendences || 0) <= 0);
  el.numeratorStageBtn.classList.toggle('hidden', (state.totalSingularities || 0) <= 0);

  const hasSp = (state.totalSingularities || 0) > 0 || D(state.singularityPoints || 0).gt(0);
  el.spHeaderWrap.classList.toggle('hidden', !hasSp);
  el.spDisplay.textContent = formatNum(state.singularityPoints || 0);
  el.singularityTabBtn.classList.toggle('hidden', !(hasTp || hasSp));
  el.singularityStageBtn.classList.toggle('hidden', (state.totalSingularities || 0) <= 0);

  const hasSc = (state.totalIgnitions || 0) > 0 || D(state.stellarCores || 0).gt(0);
  el.scHeaderWrap.classList.toggle('hidden', !hasSc);
  el.scDisplay.textContent = formatNum(state.stellarCores || 0);
  el.ignitionTabBtn.classList.toggle('hidden', !(hasSp || hasSc));
  el.fusionStageBtn.classList.toggle('hidden', (state.totalIgnitions || 0) <= 0);

  const hasCp = (state.totalCrystallizations || 0) > 0 || D(state.crystalPoints || 0).gt(0);
  const hasPrismite = D(state.ores?.prismite || 0).gt(0);
  el.cpHeaderWrap.classList.toggle('hidden', !hasCp);
  el.cpDisplay.textContent = formatNum(state.crystalPoints || 0);
  el.crystallizeTabBtn.classList.toggle('hidden', !(hasPrismite || hasCp));
  el.gardenStageBtn.classList.toggle('hidden', (state.totalCrystallizations || 0) <= 0);

  if (state.activeTrial) {
    const t = TRIALS.find((x) => x.id === state.activeTrial);
    el.activeTrialBanner.classList.remove('hidden');
    el.activeTrialBanner.textContent = `ACTIVE TRIAL: ${t.name} // goal: ${formatNum(state.points)} / ${formatNum(t.goal)} pts`;
  } else {
    el.activeTrialBanner.classList.add('hidden');
  }

  const hasMutator = (state.prestigeUpgrades.mutator || 0) > 0;
  el.mutatorStageBtn.classList.toggle('hidden', !hasMutator);
  el.mutatorUpgSubtabBtn.classList.toggle('hidden', !hasMutator);
  el.autoUpgSubtabBtn.classList.toggle('hidden', !(hasRp || hasPp || hasAp || hasRap));
  el.synthStageBtn.classList.toggle('hidden', (state.prestigeUpgrades.synthesizers || 0) <= 0);
  el.trialsStageBtn.classList.toggle('hidden', (state.ascensionUpgrades.theCrucible || 0) <= 0);
  el.compilerStageBtn.classList.toggle('hidden', state.totalReAscensions <= 0);
  el.firewallStageBtn.classList.toggle('hidden', (state.reAscensionUpgrades.theFirewall || 0) <= 0);

  const reinc = isReincarnated(state);
  if (el.pointsHeaderWrap) el.pointsHeaderWrap.classList.toggle('hidden', reinc);
  if (el.reincHeaderWrap) {
    el.reincHeaderWrap.classList.toggle('hidden', !reinc);
    if (reinc) {
      el.reincDisplay.textContent = `R${state.reincarnations}`;
      el.soulDisplay.textContent = formatNum(state.soulPoints || 0);
      if (el.phantasmDisplay) el.phantasmDisplay.textContent = formatNum(state.phantasm || 0);
      const hxUnlocked = isHelixUnlocked(state);
      if (el.helixHeaderWrap) el.helixHeaderWrap.classList.toggle('hidden', !hxUnlocked);
      if (el.helixHeaderDisplay) el.helixHeaderDisplay.textContent = formatNum(state.helix || 0);
      if (el.helixStageBtn) el.helixStageBtn.classList.toggle('hidden', !hxUnlocked);
      const nbUnlocked = isNebulaUnlocked(state);
      if (el.nebulaHeaderWrap) el.nebulaHeaderWrap.classList.toggle('hidden', !nbUnlocked);
      if (el.nebulaHeaderDisplay) el.nebulaHeaderDisplay.textContent = formatNum(state.nebula || 0);
      if (el.nebulaTabBtn) el.nebulaTabBtn.classList.toggle('hidden', !nbUnlocked);
      const rfUnlocked = isRiftUnlocked(state);
      if (el.riftHeaderWrap) el.riftHeaderWrap.classList.toggle('hidden', !rfUnlocked);
      if (el.riftHeaderDisplay) el.riftHeaderDisplay.textContent = formatNum(state.riftShards || 0);
      if (el.riftTabBtn) el.riftTabBtn.classList.toggle('hidden', !rfUnlocked);
    }
  } else {
    if (el.helixStageBtn) el.helixStageBtn.classList.add('hidden');
    if (el.nebulaTabBtn) el.nebulaTabBtn.classList.add('hidden');
    if (el.riftTabBtn) el.riftTabBtn.classList.add('hidden');
  }
  if (el.jokersTabBtn) el.jokersTabBtn.classList.toggle('hidden', !reinc);
  if (el.enchantsTabBtn) el.enchantsTabBtn.classList.toggle('hidden', !reinc);

  if (reinc) {
    // Reincarnation removes all prior reset layers & stage tabs
    [el.rpHeaderWrap, el.ppHeaderWrap, el.apHeaderWrap, el.rapHeaderWrap, el.tpHeaderWrap, el.spHeaderWrap, el.scHeaderWrap, el.cpHeaderWrap,
     el.prestigeTabBtn, el.ascensionTabBtn, el.reascensionTabBtn, el.transcendenceTabBtn, el.singularityTabBtn, el.ignitionTabBtn, el.crystallizeTabBtn,
     el.mutatorStageBtn, el.synthStageBtn, el.trialsStageBtn, el.compilerStageBtn, el.firewallStageBtn, el.researchStageBtn, el.matrixStageBtn, el.loomStageBtn, el.numeratorStageBtn, el.singularityStageBtn, el.fusionStageBtn, el.gardenStageBtn
    ].forEach((node) => { if (node) node.classList.add('hidden'); });
    document.querySelectorAll('.tab-btn[data-tab="upgrades"], .tab-btn[data-tab="catalog"], .tab-btn[data-tab="rebirth"]').forEach((b) => b.classList.add('hidden'));
  } else {
    document.querySelectorAll('.tab-btn[data-tab="upgrades"], .tab-btn[data-tab="catalog"], .tab-btn[data-tab="rebirth"]').forEach((b) => b.classList.remove('hidden'));
  }

  // Kick player out of any stage tab or bottom tab that is now hidden (e.g. after a reset)
  const activeStageBtn = document.querySelector('.stage-tab-btn.active');
  if (activeStageBtn && activeStageBtn.classList.contains('hidden')) {
    const rollBtn = document.querySelector('.stage-tab-btn[data-stage="roll"]');
    if (rollBtn) rollBtn.click();
  }
  const activeTabBtn = document.querySelector('.tab-btn.active');
  if (activeTabBtn && activeTabBtn.classList.contains('hidden')) {
    const fallbackTab = reinc
      ? document.querySelector('.tab-btn[data-tab="jokers"]')
      : document.querySelector('.tab-btn[data-tab="upgrades"]');
    if (fallbackTab) fallbackTab.click();
  }

  el.autoBtn.classList.toggle('hidden', reinc || state.upgrades.autoRoll <= 0);
  if (state.upgrades.autoRoll > 0) {
    el.autoBtn.textContent = `auto: ${state.autoEnabled ? 'on' : 'off'}`;
    el.autoBtn.classList.toggle('active-toggle', state.autoEnabled);
  }

  const hasInstant = (state.rebirthUpgrades.instantReveal || 0) > 0 || (state.sfUpgrades?.instantRollR1 || 0) > 0;
  el.instantBtn.classList.toggle('hidden', !hasInstant);
  if (hasInstant) {
    el.instantBtn.textContent = `instant: ${state.instantEnabled ? 'on' : 'off'}`;
    el.instantBtn.classList.toggle('active-toggle', state.instantEnabled);
  }
}

function renderHistory() {
  el.historyList.innerHTML = '';
  if (state.history.length === 0) {
    el.historyList.innerHTML = '<div class="dim">no rolls yet.</div>';
    return;
  }
  for (const entry of state.history) {
    const row = document.createElement('div');
    row.className = 'history-item';
    row.innerHTML = `<span>${entry.str}</span><span>+${formatNum(entry.pts)}${entry.crit ? ` [${entry.critMult || 2}x]` : ''}</span>`;
    el.historyList.appendChild(row);
  }
}

function renderMatches(matches, totalEarned, isCrit, critMult) {
  el.lastGain.textContent = `+${formatNum(totalEarned)}${isCrit ? ` [LUCKY ${critMult || 2}x]` : ''}`;
  el.matchesList.innerHTML = '';
  if (matches.length === 0) {
    el.matchesList.innerHTML = '<div class="dim">nothing matched.</div>';
    return;
  }
  for (const m of matches) {
    const row = document.createElement('div');
    row.className = `match-row rarity-${m.rarity}`;
    row.innerHTML = `<span>${m.name}</span><span>+${formatNum(m.earned)}</span>`;
    el.matchesList.appendChild(row);
  }
}

function refreshAffordability() {
  shopUI.refreshAffordability();
  rebirthUI.refresh();
  prestigeUI.refresh();
  ascensionUI.refresh();
  reAscensionUI.refresh();
  transcendenceUI.refresh();
  singularityUI.refresh();
  fusionUI.refresh();
  crystallizeUI.refresh();
}

function renderAll() {
  const savedScrollY = window.scrollY;
  renderHeader();
  renderSlotFilters();
  viewerUI.renderLists();
  mechanicsUI.renderMutator();
  mechanicsUI.renderSynths();
  mechanicsUI.renderTrials();
  statsUI.renderStats();
  statsUI.renderMilestones();
  shopUI.renderUpgrades();
  shopUI.renderAutomation();
  shopUI.renderCatalog();
  rebirthUI.render();
  prestigeUI.render();
  ascensionUI.render();
  reAscensionUI.render();
  firewallUI.render();
  renderHistory();
  indexUI.render();
  researchUI.render();
  matrixUI.render();
  transcendenceUI.render();
  numeratorUI.render();
  singularityUI.render();
  fusionUI.render();
  crystallizeUI.render();
  reincarnateUI.render();
  helixUI.render();
  nebulaUI.render();
  riftUI.render();
  guideUI.render();
  if (Math.abs(window.scrollY - savedScrollY) > 2) {
    window.scrollTo(0, savedScrollY);
  }
}

function executeRoll() {
  if (isRolling || Date.now() < cooldownEnd) return;
  if (isReincarnated(state) && (state.runGameOver || state.runPhase !== 'playing')) return;
  isRolling = true;
  el.rollBtn.disabled = true;

  const roll = generateRoll(state);
  const slotEls = getSlotElements();
  const useFilters = state.activeTrial !== 't_no_filters';

  if (((state.rebirthUpgrades.instantReveal || 0) > 0 || (state.sfUpgrades?.instantRollR1 || 0) > 0) && state.instantEnabled) {
    for (let i = 0; i < MAX_LENGTH; i++) {
      applySlotVisual(slotEls[i], roll.slots[i], useFilters && Boolean(state.slotFilters[i]));
    }
    finishRoll(roll);
    return;
  }

  const stepMs = getRevealStepMs(state);
  let lockedCount = 0;

  slotEls.forEach((s, i) => {
    s.className = `char-slot scrambling${useFilters && state.slotFilters[i] ? ' has-filter' : ''}`;
  });

  const scrambleTimer = setInterval(() => {
    for (let i = lockedCount; i < MAX_LENGTH; i++) {
      slotEls[i].textContent = randomChar(state, useFilters ? state.slotFilters[i] : null);
    }
  }, 35);

  const lockTimer = setInterval(() => {
    applySlotVisual(slotEls[lockedCount], roll.slots[lockedCount], useFilters && Boolean(state.slotFilters[lockedCount]));
    sfxUI.playTone(220 + lockedCount * 22, 0.03, 'square', 0.015);
    lockedCount++;
    if (lockedCount >= MAX_LENGTH) {
      clearInterval(scrambleTimer);
      clearInterval(lockTimer);
      finishRoll(roll);
    }
  }, stepMs);
}

function finishRoll(roll) {
  const { matches, totalEarned, isCrit, critMult, finalMult } = evaluateRoll(roll, state);
  const reinc = isReincarnated(state);
  let displayEarned = totalEarned;
  if (reinc) {
    const rep = evaluateReincarnatedRoll(roll, matches, state);
    reincarnateUI.setLastRollReport(rep);
    displayEarned = rep.score;
  } else {
    state.points = D(state.points).add(totalEarned);
    state.pointsThisRebirth = D(state.pointsThisRebirth || 0).add(totalEarned);
    state.totalPointsEarned = D(state.totalPointsEarned).add(totalEarned);
  }
  state.totalRolls += 1;

  if (!reinc && D(totalEarned).gt(state.bestRoll)) {
    state.bestRoll = D(totalEarned);
    state.bestRollStr = roll.activeString;
  }

  viewerUI.recordRoll({
    str: roll.activeString,
    length: roll.activeString.length,
    noneCount: roll.noneCount,
    pts: totalEarned,
    crit: isCrit,
    critMult,
    mult: finalMult,
    time: Date.now(),
    matches: matches.map((m) => ({ name: m.name, rarity: m.rarity, earned: m.earned }))
  });

  const matchedIds = [];
  for (const m of matches) {
    state.ruleHits[m.id] = (state.ruleHits[m.id] || 0) + 1;
    state.ruleExamples[m.id] = roll.activeString;
    matchedIds.push(m.id);
  }

  const compilerGained = checkCompilerSpecs(state, roll.activeString);
  const milestoneChanged = checkMilestones(state);
  const trialCompleted = checkActiveTrialCompletion(state);

  state.history.unshift({ str: roll.activeString, pts: totalEarned, crit: isCrit, critMult });
  if (state.history.length > 50) state.history.pop();

  el.length.textContent = `len: ${roll.activeString.length}`;
  renderMatches(reinc ? matches.map((m) => ({ ...m, earned: D(getReincarnationRuleScore(m.rarity)) })) : matches, displayEarned, reinc ? false : isCrit, critMult);
  if (reinc) renderSlotFilters();
  sfxUI.playRollChime(matches);
  saveState(state);

  if (trialCompleted) {
    renderAll();
  } else {
    renderHeader();
    statsUI.renderStats();
    renderHistory();
    refreshAffordability();
    if (isReincarnated(state)) reincarnateUI.updateBanner();
    indexUI.updateInPlace(matchedIds);
    if (D(compilerGained).gt(0)) reAscensionUI.renderCompiler();
    if (!el.stageMutator.classList.contains('hidden') && !mechanicsUI.hasActiveMutatorString()) {
      mechanicsUI.renderMutatorPicker(true);
    }
    if (milestoneChanged) statsUI.renderMilestones();
  }

  cooldownDuration = getCooldownMs(state);
  cooldownEnd = Date.now() + cooldownDuration;
  isRolling = false;
}

function tickLoop() {
  const now = Date.now();
  const dtSec = Math.min(1, (now - lastFrameTime) / 1000);
  lastFrameTime = now;

  if ((state.prestigeUpgrades.synthesizers || 0) > 0) {
    tickSynths(state, dtSec);
    mechanicsUI.updateSynthsInPlace();
  }

  if ((state.ascensionUpgrades.passiveRp || 0) > 0) {
    if (tickPassiveRP(state, dtSec).gt(0)) {
      el.rpDisplay.textContent = formatNum(state.rebirthPoints);
    }
  }

  if ((state.reAscensionUpgrades?.passivePp || 0) > 0) {
    if (tickPassivePP(state, dtSec).gt(0)) {
      el.ppDisplay.textContent = formatNum(state.prestigePoints);
    }
  }

  if ((state.transcendenceUpgrades?.passiveAp || 0) > 0) {
    if (tickPassiveAP(state, dtSec).gt(0)) {
      el.apDisplay.textContent = formatNum(state.ascensionPoints);
    }
  }

  if ((state.singularityUpgrades?.passiveRap || 0) > 0) {
    if (tickPassiveRAP(state, dtSec).gt(0)) {
      el.rapDisplay.textContent = formatNum(state.reAscensionPoints);
    }
  }

  if ((state.ignitionUpgrades?.passiveTp || 0) > 0) {
    if (tickPassiveTP(state, dtSec).gt(0)) {
      el.tpDisplay.textContent = formatNum(state.transcendencePoints);
    }
  }

  if ((state.crystallizeUpgrades?.passiveSp || 0) > 0) {
    if (tickPassiveSP(state, dtSec).gt(0)) {
      el.spDisplay.textContent = formatNum(state.singularityPoints);
    }
  }

  if ((state.totalSingularities || 0) > 0) {
    tickSingularity(state, dtSec);
    singularityUI.updateDilationInPlace();
  }

  if ((state.totalIgnitions || 0) > 0) {
    fusionUI.tick(now);
  }

  if ((state.totalCrystallizations || 0) > 0) {
    if (tickGarden(state, dtSec) && !el.stageGarden.classList.contains('hidden') && now - lastGardenRenderTime >= 500) {
      lastGardenRenderTime = now;
      crystallizeUI.renderGarden();
    }
  }

  helixUI.tick(dtSec);
  if (tickPassiveHelix(state, dtSec)) {
    if (el.helixHeaderDisplay) el.helixHeaderDisplay.textContent = formatNum(state.helix || 0);
  }
  if (tickBlackHole(state, dtSec)) {
    if (el.nebulaHeaderDisplay) el.nebulaHeaderDisplay.textContent = formatNum(state.nebula || 0);
  }
  reincarnateUI.tickAutoplay(now, !isRolling && now >= cooldownEnd, executeRoll);


  if (now - lastAutobuyTime >= 250) {
    lastAutobuyTime = now;
    if (tickAstralAutoPhantasm(state)) {
      renderHeader();
      reincarnateUI.render();
    }
    if (runAutobuyers(state)) {
      renderHeader();
      shopUI.renderUpgrades();
      shopUI.renderCatalog();
      indexUI.render();
      rebirthUI.render();
      prestigeUI.render();
      mechanicsUI.renderSynths();
      statsUI.renderStats();
      ascensionUI.render();
    }
  }


  shopUI.updateOverclockTimer(now);

  firewallUI.tick(now);

  if (isRolling) {
    el.cooldownFill.style.width = '0%';
    el.rollBtn.disabled = true;
  } else if (now < cooldownEnd) {
    const remaining = cooldownEnd - now;
    const pct = Math.max(0, Math.min(100, (1 - remaining / cooldownDuration) * 100));
    el.cooldownFill.style.width = `${pct}%`;
    el.rollBtn.disabled = true;
  } else {
    el.cooldownFill.style.width = '100%';
    el.rollBtn.disabled = false;
    if (state.upgrades.autoRoll > 0 && state.autoEnabled) executeRoll();
  }
  requestAnimationFrame(tickLoop);
}

const ctx = {
  getState: () => state,
  setState: (s) => { state = s; },
  renderAll,
  renderHeader,
  renderStats: () => statsUI.renderStats(),
  refreshAffordability,
  resetStageDisplay,
  getSlotElements,
  applySlotVisual,
  finishRoll,
  playRollChime: (m) => sfxUI.playRollChime(m),
  getSessionBest: () => viewerUI.getSessionBest(),
  getSessionRolls: () => viewerUI.getSessionRolls(),
  resetAllUI: () => {
    viewerUI.resetSession();
    mechanicsUI.resetMutatorState();
    resetStageDisplay('press roll or hit spacebar.');
  },
  isRolling: () => isRolling,
  resetCooldown: () => { cooldownEnd = 0; }
};

const sfxUI = initSfx(ctx);
const viewerUI = initViewer(ctx);
const shopUI = initShop(ctx);
const indexUI = initIndex(ctx);
const statsUI = initStats(ctx);
const rebirthUI = initRebirth(ctx);
const prestigeUI = initPrestige(ctx);
const ascensionUI = initAscension(ctx);
const reAscensionUI = initReAscension(ctx);
const mechanicsUI = initMechanics(ctx);
const firewallUI = initFirewall(ctx);
const researchUI = initResearch(ctx);
const matrixUI = initMatrix(ctx);
const transcendenceUI = initTranscendence(ctx);
const numeratorUI = initNumerator(ctx);
const singularityUI = initSingularity(ctx);
const fusionUI = initFusion(ctx);
const crystallizeUI = initCrystallize(ctx);
const reincarnateUI = initReincarnate(ctx);
const helixUI = initHelix(ctx);
const nebulaUI = initNebula(ctx);
const riftUI = initRift(ctx);
const guideUI = initGuide(ctx);
initDebug(ctx);

el.rollBtn.addEventListener('click', executeRoll);

el.clearFiltersBtn.addEventListener('click', () => {
  state.slotFilters = Array(MAX_LENGTH).fill(null);
  saveState(state);
  renderSlotFilters();
  statsUI.renderStats();
});

el.sfxBtn.addEventListener('click', () => {
  state.sfxEnabled = !state.sfxEnabled;
  saveState(state);
  renderHeader();
  if (state.sfxEnabled) sfxUI.playTone(440, 0.06, 'sine', 0.04);
});

el.autoBtn.addEventListener('click', () => {
  if (state.upgrades.autoRoll <= 0) return;
  state.autoEnabled = !state.autoEnabled;
  saveState(state);
  renderHeader();
});

el.instantBtn.addEventListener('click', () => {
  if ((state.rebirthUpgrades.instantReveal || 0) <= 0 && (state.sfUpgrades?.instantRollR1 || 0) <= 0) return;
  state.instantEnabled = !state.instantEnabled;
  saveState(state);
  renderHeader();
});

document.querySelectorAll('.stage-tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.stage-tab-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    const target = btn.dataset.stage;
    el.stageRoll.classList.toggle('hidden', target !== 'roll');
    el.stageViewer.classList.toggle('hidden', target !== 'viewer');
    el.stageMutator.classList.toggle('hidden', target !== 'mutator');
    el.stageSynth.classList.toggle('hidden', target !== 'synth');
    el.stageTrials.classList.toggle('hidden', target !== 'trials');
    el.stageCompiler.classList.toggle('hidden', target !== 'compiler');
    el.stageFirewall.classList.toggle('hidden', target !== 'firewall');
    el.stageResearch.classList.toggle('hidden', target !== 'research');
    el.stageMatrix.classList.toggle('hidden', target !== 'matrix');
    el.stageLoom.classList.toggle('hidden', target !== 'loom');
    el.stageNumerator.classList.toggle('hidden', target !== 'numerator');
    el.stageSingularity.classList.toggle('hidden', target !== 'singularity');
    el.stageFusion.classList.toggle('hidden', target !== 'fusion');
    el.stageGarden.classList.toggle('hidden', target !== 'garden');
    el.stageHelix.classList.toggle('hidden', target !== 'helix');
    if (target === 'viewer') viewerUI.renderLists();
    if (target === 'mutator') mechanicsUI.renderMutator();
    if (target === 'synth') mechanicsUI.updateSynthsInPlace();
    if (target === 'trials') mechanicsUI.renderTrials();
    if (target === 'compiler') reAscensionUI.renderCompiler();
    if (target === 'firewall') firewallUI.render();
    if (target === 'research') researchUI.render();
    if (target === 'matrix') matrixUI.render();
    if (target === 'loom') transcendenceUI.renderLoom();
    if (target === 'numerator') numeratorUI.render();
    if (target === 'singularity') singularityUI.render();
    if (target === 'fusion') fusionUI.render();
    if (target === 'garden') crystallizeUI.renderGarden();
    if (target === 'helix') helixUI.render();
  });
});

document.querySelectorAll('.sub-tab-btn[data-subtab]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.sub-tab-btn[data-subtab]').forEach((b) => b.classList.remove('active'));
    document.querySelectorAll('.sub-tab-content').forEach((c) => c.classList.remove('active'));
    btn.classList.add('active');
    const targetEl = document.getElementById(`subtab-${btn.dataset.subtab}`);
    if (targetEl) targetEl.classList.add('active');
  });
});

document.querySelectorAll('.tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach((c) => c.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(`tab-${btn.dataset.tab}`).classList.add('active');
  });
});

document.addEventListener('keydown', (e) => {
  const tag = document.activeElement.tagName;
  if (e.code === 'Space' && tag !== 'TEXTAREA' && tag !== 'INPUT') {
    e.preventDefault();
    executeRoll();
  }
});

el.offlineCloseBtn.addEventListener('click', () => {
  el.offlineBanner.classList.add('hidden');
});

window.addEventListener('beforeunload', () => saveState(state));
setInterval(() => saveState(state), 15000);

const offlineReport = processOfflineProgress(state);
if (offlineReport) {
  const parts = [];
  if (D(offlineReport.ptsGained).gt(0)) parts.push(`+${formatNum(offlineReport.ptsGained)} pts`);
  if (D(offlineReport.entropyGained).gt(0)) parts.push(`+${formatNum(offlineReport.entropyGained)} entropy`);
  if (D(offlineReport.rpGained).gt(0)) parts.push(`+${formatNum(offlineReport.rpGained)} RP`);
  if (D(offlineReport.ppGained).gt(0)) parts.push(`+${formatNum(offlineReport.ppGained)} PP`);
  const mins = Math.floor(offlineReport.elapsedSec / 60);
  const secs = offlineReport.elapsedSec % 60;
  const timeLabel = mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
  el.offlineText.textContent = `welcome back (${timeLabel} offline): ${parts.join(' | ')}`;
  el.offlineBanner.classList.remove('hidden');
  saveState(state);
}

checkMilestones(state);
initSlots();
renderAll();
requestAnimationFrame(tickLoop);
