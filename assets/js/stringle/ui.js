import {
    initFirewall
} from './ui/firewall.js'
import {
  MAX_LENGTH,
  MILESTONES,
  MUTATOR_UPGRADES,
  RARITY_RANK,
  RULES,
  SLOT_FILTERS,
  SLOT_FILTER_ORDER,
  TRIALS,
  UPGRADES
} from './data.js';
import {
  buyMaxMutatorUpgrades,
  buyMaxRollUpgrades,
  checkActiveTrialCompletion,
  checkCompilerSpecs,
  checkMilestones,
  evaluateRoll,
  generateRoll,
  getActiveCharset,
  getActiveFilterCount,
  getCooldownMs,
  getCritChance,
  getCritMultiplier,
  getDiscoveredCount,
  getMaxSlotFilters,
  getMultiplier,
  getMultiplierBreakdown,
  getMutatorUpgradeCost,
  getOverclockCost,
  getRevealStepMs,
  getRuleRarityBoost,
  getUpgradeCost,
  getVoidChance,
  isOverclockActive,
  randomChar,
  runAutobuyers,
  tickSynths,
  processOfflineProgress,
  tickPassiveRP
} from './engine.js';
import { formatNum } from './format.js';
import {
  clearSave,
  createDefaultState,
  exportSaveString,
  importSaveString,
  loadState,
  saveState
} from './save.js';
import { initAscension } from './ui/ascension.js';
import { initDebug } from './ui/debug.js';
import { initMechanics } from './ui/mechanics.js';
import { initPrestige } from './ui/prestige.js';
import { initReAscension } from './ui/reascension.js';
import { initRebirth } from './ui/rebirth.js';

let state = loadState();
let sessionTop = [];
let sessionRolls = 0;
let selectedSnapshot = null;
let isRolling = false;
let cooldownEnd = 0;
let cooldownDuration = 0;
let lastFrameTime = Date.now();
let lastAutobuyTime = 0;
let audioCtx = null;

const el = {
  points: document.getElementById('points-display'),
  firewallStageBtn: document.getElementById('firewall-stage-btn'),
  stageFirewall: document.getElementById('stage-firewall'),
  rpHeaderWrap: document.getElementById('rp-header-wrap'),
  rpDisplay: document.getElementById('rp-display'),
  ppHeaderWrap: document.getElementById('pp-header-wrap'),
  ppDisplay: document.getElementById('pp-display'),
  apHeaderWrap: document.getElementById('ap-header-wrap'),
  apDisplay: document.getElementById('ap-display'),
  rapHeaderWrap: document.getElementById('rap-header-wrap'),
  rapDisplay: document.getElementById('rap-display'),
  activeTrialBanner: document.getElementById('active-trial-banner'),
  prestigeTabBtn: document.getElementById('prestige-tab-btn'),
  ascensionTabBtn: document.getElementById('ascension-tab-btn'),
  reascensionTabBtn: document.getElementById('reascension-tab-btn'),
  mutatorStageBtn: document.getElementById('mutator-stage-btn'),
  synthStageBtn: document.getElementById('synth-stage-btn'),
  trialsStageBtn: document.getElementById('trials-stage-btn'),
  compilerStageBtn: document.getElementById('compiler-stage-btn'),
  mutatorUpgSubtabBtn: document.getElementById('mutator-upg-subtab-btn'),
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
  viewerSessionList: document.getElementById('viewer-session-list'),
  viewerOverallList: document.getElementById('viewer-overall-list'),
  viewerDetail: document.getElementById('viewer-detail'),
  overclockTimer: document.getElementById('overclock-timer'),
  overclockCost: document.getElementById('overclock-cost'),
  overclockBtn: document.getElementById('overclock-btn'),
  buyMaxRollBtn: document.getElementById('buy-max-roll-btn'),
  buyMaxMutBtn: document.getElementById('buy-max-mut-btn'),
  upgradesList: document.getElementById('upgrades-list'),
  mutatorUpgradesList: document.getElementById('mutator-upgrades-list'),
  tabCatalog: document.getElementById('tab-catalog'),
  indexGrid: document.getElementById('rule-index-grid'),
  indexCount: document.getElementById('index-count'),
  milestoneCount: document.getElementById('milestone-count'),
  milestonesList: document.getElementById('milestones-list'),
  searchInput: document.getElementById('rule-search-input'),
  statBestOverall: document.getElementById('stat-best-overall'),
  statBestSession: document.getElementById('stat-best-session'),
  statTotalRolls: document.getElementById('stat-total-rolls'),
  statTotalPoints: document.getElementById('stat-total-points'),
  statTotalRebirths: document.getElementById('stat-total-rebirths'),
  statTotalPrestiges: document.getElementById('stat-total-prestiges'),
  statTotalAscensions: document.getElementById('stat-total-ascensions'),
  statMutationCharges: document.getElementById('stat-mutation-charges'),
  statPoolSize: document.getElementById('stat-pool-size'),
  statNoneChance: document.getElementById('stat-none-chance'),
  statCritChance: document.getElementById('stat-crit-chance'),
  statMulti: document.getElementById('stat-multi'),
  multiBreakdownBtn: document.getElementById('multi-breakdown-btn'),
  multiBreakdownBox: document.getElementById('multi-breakdown-box'),
  saveTextarea: document.getElementById('save-textarea'),
  saveStatus: document.getElementById('save-status'),
  exportBtn: document.getElementById('export-btn'),
  importBtn: document.getElementById('import-btn'),
  resetBtn: document.getElementById('reset-btn'),
  offlineBanner: document.getElementById('offline-banner'),
  offlineText: document.getElementById('offline-text'),
  offlineCloseBtn: document.getElementById('offline-close-btn'),

};

function playTone(freq, duration, type = 'square', vol = 0.03) {
  if (!state.sfxEnabled) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch {
    return;
  }
}

function playRollChime(matches) {
  if (!state.sfxEnabled || matches.length === 0) return;
  const topRank = RARITY_RANK[matches[0].rarity] || 1;
  if (topRank >= 5) {
    playTone(523, 0.12, 'triangle', 0.06);
    setTimeout(() => playTone(659, 0.12, 'triangle', 0.06), 80);
    setTimeout(() => playTone(1046, 0.25, 'triangle', 0.07), 160);
  } else if (topRank >= 3) {
    playTone(440, 0.1, 'triangle', 0.05);
    setTimeout(() => playTone(660, 0.16, 'triangle', 0.05), 75);
  } else if (topRank === 2) {
    playTone(392, 0.1, 'sine', 0.04);
  }
}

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
  renderStats();
}

function renderSlotFilters() {
  const maxFilters = getMaxSlotFilters(state);
  const activeCount = getActiveFilterCount(state);
  if (maxFilters > 0) {
    el.filterMeta.classList.remove('hidden');
    el.filterCount.textContent = `${activeCount}/${maxFilters}`;
  } else {
    el.filterMeta.classList.add('hidden');
  }

  const cells = Array.from(el.slots.children);
  cells.forEach((cell, i) => {
    const filterKey = state.activeTrial === 't_no_filters' ? null : state.slotFilters[i];
    const box = cell.querySelector('.char-slot');
    const tag = cell.querySelector('.slot-filter-tag');
    cell.classList.toggle('filterable', maxFilters > 0);
    box.classList.toggle('has-filter', Boolean(filterKey));
    tag.textContent = filterKey && SLOT_FILTERS[filterKey] ? SLOT_FILTERS[filterKey].label : '';
  });
}

function insertTopFive(list, snapshot) {
  list.push(snapshot);
  list.sort((a, b) => b.pts - a.pts);
  if (list.length > 5) list.length = 5;
  return list.includes(snapshot);
}

function renderHeader() {
  const poolLen = getActiveCharset(state).length;
  el.points.textContent = formatNum(state.points);
  el.noneChanceTop.textContent = `[None] chance: ${Math.round(getVoidChance(state) * 100)}%`;
  el.poolMeta.textContent = `a-z, A-Z, 0-9 (${poolLen} chars, max 16)`;
  el.sfxBtn.textContent = `[sfx: ${state.sfxEnabled ? 'on' : 'off'}]`;

  const hasRp = state.totalRebirths > 0 || state.rebirthPoints > 0;
  const hasPp = state.totalPrestiges > 0 || state.prestigePoints > 0;
  const hasAp = state.totalAscensions > 0 || state.ascensionPoints > 0;
  const hasRap = state.totalReAscensions > 0 || state.reAscensionPoints > 0;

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
  el.synthStageBtn.classList.toggle('hidden', (state.prestigeUpgrades.synthesizers || 0) <= 0);
  el.trialsStageBtn.classList.toggle('hidden', (state.ascensionUpgrades.theCrucible || 0) <= 0);
  el.compilerStageBtn.classList.toggle('hidden', state.totalReAscensions <= 0);
  el.firewallStageBtn.classList.toggle('hidden', (state.reAscensionUpgrades.theFirewall || 0) <= 0);

  if (state.upgrades.autoRoll > 0) {
    el.autoBtn.classList.remove('hidden');
    el.autoBtn.textContent = `auto: ${state.autoEnabled ? 'on' : 'off'}`;
    el.autoBtn.classList.toggle('active-toggle', state.autoEnabled);
  } else {
    el.autoBtn.classList.add('hidden');
  }

  if ((state.rebirthUpgrades.instantReveal || 0) > 0) {
    el.instantBtn.classList.remove('hidden');
    el.instantBtn.textContent = `instant: ${state.instantEnabled ? 'on' : 'off'}`;
    el.instantBtn.classList.toggle('active-toggle', state.instantEnabled);
  } else {
    el.instantBtn.classList.add('hidden');
  }
}

function renderViewerDetail(snap) {
  if (!snap) {
    el.viewerDetail.innerHTML = '<div class="dim">select a roll above to inspect its attributes at the time of rolling.</div>';
    return;
  }

  const timeStr = snap.time ? new Date(snap.time).toLocaleTimeString() : '--';
  const sortedMatches = (snap.matches || [])
    .slice()
    .sort((a, b) => (RARITY_RANK[b.rarity] - RARITY_RANK[a.rarity]) || (b.earned - a.earned));

  const matchRows = sortedMatches.length > 0
    ? sortedMatches.map((m) => `
        <div class="match-row rarity-${m.rarity}">
          <span>${m.name}</span>
          <span>+${formatNum(m.earned)}</span>
        </div>
      `).join('')
    : '<div class="dim">no rules matched.</div>';

  const critTag = snap.crit ? ` [LUCKY ${snap.critMult || 2}x]` : '';

  el.viewerDetail.innerHTML = `
    <div class="viewer-detail-header">
      <span class="viewer-detail-str">${snap.str}</span>
      <span class="gain-text">+${formatNum(snap.pts)}${critTag}</span>
    </div>
    <div class="viewer-attrs">
      <span>len: ${snap.length}</span>
      <span>[None]s: ${snap.noneCount}</span>
      <span>multi at roll: ${snap.mult.toFixed(2)}x</span>
      <span>time: ${timeStr}</span>
    </div>
    <div class="viewer-matches">${matchRows}</div>
  `;
}

function renderViewerList(container, list) {
  container.innerHTML = '';
  if (list.length === 0) {
    container.innerHTML = '<div class="dim">none yet.</div>';
    return;
  }

  list.forEach((snap, idx) => {
    const btn = document.createElement('button');
    btn.className = 'viewer-item';
    if (selectedSnapshot === snap) btn.classList.add('selected');
    btn.innerHTML = `
      <span class="viewer-item-str">#${idx + 1} ${snap.str}</span>
      <span class="viewer-item-pts">+${formatNum(snap.pts)}</span>
    `;
    btn.addEventListener('click', () => {
      selectedSnapshot = snap;
      renderViewerLists();
      renderViewerDetail(selectedSnapshot);
    });
    container.appendChild(btn);
  });
}

function renderViewerLists() {
  renderViewerList(el.viewerSessionList, sessionTop);
  renderViewerList(el.viewerOverallList, state.topOverall);
}

function renderStats() {
  const bestSession = sessionTop[0];
  el.statBestOverall.textContent = state.bestRoll > 0
    ? `${state.bestRollStr || '???'} (+${formatNum(state.bestRoll)})`
    : '--';
  el.statBestSession.textContent = bestSession
    ? `${bestSession.str} (+${formatNum(bestSession.pts)})`
    : '--';
  el.statTotalRolls.textContent = `${formatNum(state.totalRolls)} (${formatNum(sessionRolls)} session)`;
  el.statTotalPoints.textContent = formatNum(state.totalPointsEarned);
  el.statTotalRebirths.textContent = formatNum(state.totalRebirths);
  el.statTotalPrestiges.textContent = formatNum(state.totalPrestiges);
  el.statTotalAscensions.textContent = formatNum(state.totalAscensions);
  el.statMutationCharges.textContent = formatNum(state.mutationCharges || 0);
  el.statPoolSize.textContent = `${getActiveCharset(state).length} chars`;
  el.statNoneChance.textContent = `${Math.round(getVoidChance(state) * 100)}%`;
  el.statCritChance.textContent = `${Math.round(getCritChance(state) * 100)}% (${getCritMultiplier(state)}x)`;

  const breakdown = getMultiplierBreakdown(state);
  el.statMulti.textContent = `${breakdown.total.toFixed(2)}x`;

  el.multiBreakdownBox.innerHTML = '';
  for (const src of breakdown.sources) {
    const row = document.createElement('div');
    row.className = 'breakdown-row';
    row.innerHTML = `<span>${src.label}</span><span>${src.value}</span>`;
    el.multiBreakdownBox.appendChild(row);
  }
}

function renderMilestones() {
  el.milestoneCount.textContent = `${state.completedMilestones.length}/${MILESTONES.length}`;
  el.milestonesList.innerHTML = '';
  for (const m of MILESTONES) {
    const done = state.completedMilestones.includes(m.id);
    const row = document.createElement('div');
    row.className = `milestone-row ${done ? 'done' : ''}`;
    row.innerHTML = `
      <div class="list-row-info">
        <span class="list-row-title">${m.name}</span>
        <span class="list-row-sub">${m.desc}</span>
      </div>
      <span class="milestone-badge">${done ? 'DONE' : 'LOCKED'} (+${m.bonus.toFixed(2)}x)</span>
    `;
    el.milestonesList.appendChild(row);
  }
}

function renderUpgrades() {
  el.upgradesList.innerHTML = '';
  for (const upg of UPGRADES) {
    const level = state.upgrades[upg.id] || 0;
    const isMax = level >= upg.maxLevel;
    const cost = getUpgradeCost(upg.id, level);
    const canAfford = !isMax && state.points >= cost;

    const row = document.createElement('div');
    row.className = 'list-row';
    row.innerHTML = `
      <div class="list-row-info">
        <span class="list-row-title">${upg.name} <span class="dim">(${level}/${upg.maxLevel})</span></span>
        <span class="list-row-sub">${upg.desc}</span>
      </div>
      <div class="list-row-right">
        <span class="cost-label">${isMax ? 'maxed' : `${formatNum(cost)} pts`}</span>
        <button class="buy-btn" data-upg-id="${upg.id}" ${canAfford ? '' : 'disabled'}>${isMax ? 'max' : 'buy'}</button>
      </div>
    `;

    row.querySelector('.buy-btn').addEventListener('click', () => {
      if (state.points < cost || isMax) return;
      state.points -= cost;
      state.upgrades[upg.id] = level + 1;
      if (upg.id === 'autoRoll') state.autoEnabled = true;
      saveState(state);
      renderAll();
    });

    el.upgradesList.appendChild(row);
  }

  el.mutatorUpgradesList.innerHTML = '';
  for (const upg of MUTATOR_UPGRADES) {
    const level = state.mutatorUpgrades[upg.id] || 0;
    const isMax = level >= upg.maxLevel;
    const cost = getMutatorUpgradeCost(upg.id, level);
    const canAfford = !isMax && state.points >= cost;

    const row = document.createElement('div');
    row.className = 'list-row';
    row.innerHTML = `
      <div class="list-row-info">
        <span class="list-row-title pp-text">${upg.name} <span class="dim">(${level}/${upg.maxLevel})</span></span>
        <span class="list-row-sub">${upg.desc}</span>
      </div>
      <div class="list-row-right">
        <span class="cost-label">${isMax ? 'maxed' : `${formatNum(cost)} pts`}</span>
        <button class="buy-btn" data-mut-upg-id="${upg.id}" ${canAfford ? '' : 'disabled'}>${isMax ? 'max' : 'buy'}</button>
      </div>
    `;

    row.querySelector('.buy-btn').addEventListener('click', () => {
      if (state.points < cost || isMax) return;
      state.points -= cost;
      state.mutatorUpgrades[upg.id] = level + 1;
      saveState(state);
      renderAll();
    });

    el.mutatorUpgradesList.appendChild(row);
  }

  refreshAffordability();
}

function renderCatalog() {
  el.tabCatalog.innerHTML = '';
  const available = RULES.filter((r) => {
    if (state.unlockedRules.includes(r.id)) return false;
    if (r.requires && !state.unlockedRules.includes(r.requires)) return false;
    if (r.requiresRebirth && state.totalRebirths <= 0) return false;
    if (r.requiresPrestige && state.totalPrestiges <= 0) return false;
    if (r.requiresAscension && (state.ascensionUpgrades.ascendedRules || 0) <= 0) return false;
    return true;
  });

  if (available.length === 0) {
    el.tabCatalog.innerHTML = '<div class="dim">nothing left to buy right now.</div>';
    return;
  }

  for (const rule of available) {
    const ptsCost = rule.cost || 0;
    const rpCost = rule.rpCost || 0;
    const ppCost = rule.ppCost || 0;
    const apCost = rule.apCost || 0;
    const canAfford =
      state.points >= ptsCost &&
      state.rebirthPoints >= rpCost &&
      state.prestigePoints >= ppCost &&
      state.ascensionPoints >= apCost;

    const costParts = [];
    if (apCost > 0) costParts.push(`<span class="ap-text">${formatNum(apCost)} AP</span>`);
    if (ppCost > 0) costParts.push(`<span class="pp-text">${formatNum(ppCost)} PP</span>`);
    if (rpCost > 0) costParts.push(`<span class="rp-text">${formatNum(rpCost)} RP</span>`);
    if (ptsCost > 0) costParts.push(`${formatNum(ptsCost)} pts`);

    const row = document.createElement('div');
    row.className = 'list-row';
    row.innerHTML = `
      <div class="list-row-info">
        <span class="list-row-title rarity-${rule.rarity}" style="background:none;border:none;box-shadow:none;padding:0;">${rule.name} <span class="dim">(+${formatNum(rule.points)} base)</span></span>
        <span class="list-row-sub">${rule.desc}</span>
      </div>
      <div class="list-row-right">
        <span class="cost-label">${costParts.join(' + ')}</span>
        <button class="buy-btn" data-rule-id="${rule.id}" ${canAfford ? '' : 'disabled'}>unlock</button>
      </div>
    `;

    row.querySelector('.buy-btn').addEventListener('click', () => {
      if (state.points < ptsCost || state.rebirthPoints < rpCost || state.prestigePoints < ppCost || state.ascensionPoints < apCost) return;
      state.points -= ptsCost;
      state.rebirthPoints -= rpCost;
      state.prestigePoints -= ppCost;
      state.ascensionPoints -= apCost;
      state.unlockedRules.push(rule.id);
      saveState(state);
      renderAll();
    });

    el.tabCatalog.appendChild(row);
  }
}

function renderIndex() {
  const query = el.searchInput.value.trim().toLowerCase();
  const discoveredCount = getDiscoveredCount(state);
  el.indexCount.textContent = `${discoveredCount}/${RULES.length}`;
  el.indexGrid.innerHTML = '';

  const mult = getMultiplier(state);

  for (const rule of RULES) {
    const isUnlocked = state.unlockedRules.includes(rule.id);
    const hits = state.ruleHits[rule.id] || 0;
    const isDiscovered = hits > 0;
    const example = state.ruleExamples[rule.id] || '';

    const searchable = isUnlocked
      ? `${rule.name} ${rule.desc} ${rule.rarity}`.toLowerCase()
      : `locked ${rule.rarity}`.toLowerCase();

    if (query && !searchable.includes(query)) continue;

    const card = document.createElement('div');
    card.dataset.indexRuleId = rule.id;
    if (!isUnlocked) {
      let lockHint = 'buy in shop to unlock.';
      if (rule.requiresAscension) lockHint = 'unlock after ascension.';
      else if (rule.requiresPrestige) lockHint = 'unlock after prestige.';
      else if (rule.requiresRebirth) lockHint = 'unlock after rebirth.';

      card.className = 'index-card locked-card';
      card.innerHTML = `
        <div class="index-card-top">
          <span>${rule.rarity}</span>
          <span>locked</span>
        </div>
        <div class="index-card-name">???</div>
        <div class="index-card-desc">${lockHint}</div>
        <div class="index-card-footer">
          <span>-- pts</span>
          <span>--</span>
        </div>
      `;
    } else {
      const stateClass = isDiscovered ? '' : 'undiscovered-card';
      const ptsVal = Math.round(rule.points * getRuleRarityBoost(rule, state) * mult);
      card.className = `index-card rarity-${rule.rarity} ${stateClass}`;
      card.innerHTML = `
        <div class="index-card-top">
          <span>${rule.rarity}</span>
          <span class="index-hits">x${formatNum(hits)}</span>
        </div>
        <div class="index-card-name">${rule.name}</div>
        <div class="index-card-desc">${rule.desc}</div>
        <div class="index-card-footer">
          <span class="index-pts">+${formatNum(ptsVal)}</span>
          <span class="index-example" title="${example}">${example || 'unseen'}</span>
        </div>
      `;
    }

    el.indexGrid.appendChild(card);
  }
}

function updateIndexInPlace(matchedIds) {
  const discoveredCount = getDiscoveredCount(state);
  el.indexCount.textContent = `${discoveredCount}/${RULES.length}`;
  const mult = getMultiplier(state);

  for (const id of matchedIds) {
    const card = el.indexGrid.querySelector(`[data-index-rule-id="${id}"]`);
    if (!card || card.classList.contains('locked-card')) continue;
    card.classList.remove('undiscovered-card');
    const rule = RULES.find((r) => r.id === id);
    const hitsEl = card.querySelector('.index-hits');
    const ptsEl = card.querySelector('.index-pts');
    const exEl = card.querySelector('.index-example');
    if (hitsEl) hitsEl.textContent = `x${formatNum(state.ruleHits[id] || 0)}`;
    if (ptsEl && rule) ptsEl.textContent = `+${formatNum(Math.round(rule.points * getRuleRarityBoost(rule, state) * mult))}`;
    if (exEl) {
      const ex = state.ruleExamples[id] || '';
      exEl.textContent = ex || 'unseen';
      exEl.title = ex;
    }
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
    row.innerHTML = `
      <span>${entry.str}</span>
      <span>+${formatNum(entry.pts)}${entry.crit ? ` [${entry.critMult || 2}x]` : ''}</span>
    `;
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
    row.innerHTML = `
      <span>${m.name}</span>
      <span>+${formatNum(m.earned)}</span>
    `;
    el.matchesList.appendChild(row);
  }
}

function refreshAffordability() {
  const ocCost = getOverclockCost(state);
  const ocActive = isOverclockActive(state);
  el.overclockCost.textContent = `${formatNum(ocCost)} pts`;
  el.overclockBtn.disabled = ocActive || state.points < ocCost;
  el.overclockBtn.textContent = ocActive ? 'active' : 'activate';

  el.upgradesList.querySelectorAll('[data-upg-id]').forEach((btn) => {
    const id = btn.dataset.upgId;
    const upg = UPGRADES.find((u) => u.id === id);
    const level = state.upgrades[id] || 0;
    btn.disabled = level >= upg.maxLevel || state.points < getUpgradeCost(id, level);
  });

  el.mutatorUpgradesList.querySelectorAll('[data-mut-upg-id]').forEach((btn) => {
    const id = btn.dataset.mutUpgId;
    const upg = MUTATOR_UPGRADES.find((u) => u.id === id);
    const level = state.mutatorUpgrades[id] || 0;
    btn.disabled = level >= upg.maxLevel || state.points < getMutatorUpgradeCost(id, level);
  });

  el.tabCatalog.querySelectorAll('[data-rule-id]').forEach((btn) => {
    const rule = RULES.find((r) => r.id === btn.dataset.ruleId);
    if (!rule) return;
    btn.disabled =
      state.points < (rule.cost || 0) ||
      state.rebirthPoints < (rule.rpCost || 0) ||
      state.prestigePoints < (rule.ppCost || 0) ||
      state.ascensionPoints < (rule.apCost || 0);
  });

  rebirthUI.refresh();
  prestigeUI.refresh();
  ascensionUI.refresh();
  reAscensionUI.refresh();
  firewallUI.render();
}

function renderAll() {
  renderHeader();
  renderSlotFilters();
  renderViewerLists();
  mechanicsUI.renderMutator();
  mechanicsUI.renderSynths();
  mechanicsUI.renderTrials();
  renderStats();
  renderMilestones();
  renderUpgrades();
  renderCatalog();
  rebirthUI.render();
  prestigeUI.render();
  ascensionUI.render();
  reAscensionUI.render();
  renderHistory();
  renderIndex();
}

function executeRoll() {
  if (isRolling || Date.now() < cooldownEnd) return;
  isRolling = true;
  el.rollBtn.disabled = true;

  const roll = generateRoll(state);
  const slotEls = getSlotElements();
  const useFilters = state.activeTrial !== 't_no_filters';

  if ((state.rebirthUpgrades.instantReveal || 0) > 0 && state.instantEnabled) {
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
    playTone(220 + lockedCount * 22, 0.03, 'square', 0.015);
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
  state.points += totalEarned;
  state.totalPointsEarned += totalEarned;
  state.totalRolls += 1;
  sessionRolls += 1;

  if (totalEarned > state.bestRoll) {
    state.bestRoll = totalEarned;
    state.bestRollStr = roll.activeString;
  }

  const snapshot = {
    str: roll.activeString,
    length: roll.activeString.length,
    noneCount: roll.noneCount,
    pts: totalEarned,
    crit: isCrit,
    critMult,
    mult: finalMult,
    time: Date.now(),
    matches: matches.map((m) => ({ name: m.name, rarity: m.rarity, earned: m.earned }))
  };

  const sessionChanged = insertTopFive(sessionTop, snapshot);
  const overallChanged = insertTopFive(state.topOverall, snapshot);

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
  renderMatches(matches, totalEarned, isCrit, critMult);
  playRollChime(matches);
  saveState(state);

  if (trialCompleted) {
    renderAll();
  } else {
    renderHeader();
    renderStats();
    renderHistory();
    refreshAffordability();
    updateIndexInPlace(matchedIds);
    if (compilerGained > 0) reAscensionUI.renderCompiler();
    if (!el.stageMutator.classList.contains('hidden') && !mechanicsUI.hasActiveMutatorString()) {
      mechanicsUI.renderMutatorPicker();
    }
    if (sessionChanged || overallChanged) renderViewerLists();
    if (milestoneChanged) renderMilestones();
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
    if ((state.ascensionUpgrades.passiveRp || 0) > 0) {
      if (tickPassiveRP(state, dtSec) > 0) {
        el.rpDisplay.textContent = formatNum(state.rebirthPoints);
      }
    }
    mechanicsUI.updateSynthsInPlace();
  }

  if (now - lastAutobuyTime >= 250) {
    lastAutobuyTime = now;
    if (runAutobuyers(state)) {
      renderHeader();
      renderUpgrades();
      renderCatalog();
      mechanicsUI.renderSynths();
      renderStats();
    }
  }

  if (isOverclockActive(state)) {
    const left = Math.ceil((state.overclockUntil - now) / 1000);
    el.overclockTimer.textContent = `[${left}s]`;
  } else if (el.overclockTimer.textContent !== '') {
    el.overclockTimer.textContent = '';
    refreshAffordability();
    renderStats();
  }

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
    if (state.upgrades.autoRoll > 0 && state.autoEnabled) {
      executeRoll();
    }
  }
  requestAnimationFrame(tickLoop);
}

const ctx = {
  getState: () => state,
  renderAll,
  renderHeader,
  renderStats,
  refreshAffordability,
  resetStageDisplay,
  getSlotElements,
  applySlotVisual,
  finishRoll,
  playRollChime,
  isRolling: () => isRolling,
  resetCooldown: () => { cooldownEnd = 0; }
};

const rebirthUI = initRebirth(ctx);
const prestigeUI = initPrestige(ctx);
const ascensionUI = initAscension(ctx);
const reAscensionUI = initReAscension(ctx);
const mechanicsUI = initMechanics(ctx);
const firewallUI = initFirewall(ctx);
initDebug(ctx);

el.rollBtn.addEventListener('click', executeRoll);

el.buyMaxRollBtn.addEventListener('click', () => {
  if (buyMaxRollUpgrades(state)) {
    saveState(state);
    renderAll();
  }
});

el.buyMaxMutBtn.addEventListener('click', () => {
  if (buyMaxMutatorUpgrades(state)) {
    saveState(state);
    renderAll();
  }
});

el.overclockBtn.addEventListener('click', () => {
  const cost = getOverclockCost(state);
  if (isOverclockActive(state) || state.points < cost) return;
  state.points -= cost;
  state.overclockCount = (state.overclockCount || 0) + 1;
  state.overclockUntil = Date.now() + 30000;
  saveState(state);
  renderHeader();
  renderStats();
  refreshAffordability();
});

el.clearFiltersBtn.addEventListener('click', () => {
  state.slotFilters = Array(MAX_LENGTH).fill(null);
  saveState(state);
  renderSlotFilters();
  renderStats();
});

el.sfxBtn.addEventListener('click', () => {
  state.sfxEnabled = !state.sfxEnabled;
  saveState(state);
  renderHeader();
  if (state.sfxEnabled) playTone(440, 0.06, 'sine', 0.04);
});

el.autoBtn.addEventListener('click', () => {
  if (state.upgrades.autoRoll <= 0) return;
  state.autoEnabled = !state.autoEnabled;
  saveState(state);
  renderHeader();
});

el.instantBtn.addEventListener('click', () => {
  if ((state.rebirthUpgrades.instantReveal || 0) <= 0) return;
  state.instantEnabled = !state.instantEnabled;
  saveState(state);
  renderHeader();
});

el.multiBreakdownBtn.addEventListener('click', () => {
  el.multiBreakdownBox.classList.toggle('hidden');
});

el.searchInput.addEventListener('input', renderIndex);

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
    el.stageRoll.classList.toggle('hidden', target !== 'roll');
    el.stageViewer.classList.toggle('hidden', target !== 'viewer');
    el.stageMutator.classList.toggle('hidden', target !== 'mutator');
    el.stageSynth.classList.toggle('hidden', target !== 'synth');
    el.stageTrials.classList.toggle('hidden', target !== 'trials');
    el.stageCompiler.classList.toggle('hidden', target !== 'compiler');
    el.stageFirewall.classList.toggle('hidden', target !== 'firewall');
    if (target === 'viewer') renderViewerLists();
    if (target === 'mutator') mechanicsUI.renderMutator();
    if (target === 'synth') mechanicsUI.updateSynthsInPlace();
    if (target === 'trials') mechanicsUI.renderTrials();
    if (target === 'compiler') reAscensionUI.renderCompiler();
    if (target === 'firewall') firewallUI.render();
    if (target === 'viewer') renderViewerLists();
    if (target === 'mutator') mechanicsUI.renderMutator();
    if (target === 'synth') mechanicsUI.updateSynthsInPlace();
    if (target === 'trials') mechanicsUI.renderTrials();
    if (target === 'compiler') reAscensionUI.renderCompiler();
  });
});

document.querySelectorAll('.sub-tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.sub-tab-btn').forEach((b) => b.classList.remove('active'));
    document.querySelectorAll('.sub-tab-content').forEach((c) => c.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(`subtab-${btn.dataset.subtab}`).classList.add('active');
  });
});

document.addEventListener('keydown', (e) => {
  const tag = document.activeElement.tagName;
  if (e.code === 'Space' && tag !== 'TEXTAREA' && tag !== 'INPUT') {
    e.preventDefault();
    executeRoll();
  }
});

document.querySelectorAll('.tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach((c) => c.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(`tab-${btn.dataset.tab}`).classList.add('active');
  });
});

el.exportBtn.addEventListener('click', () => {
  el.saveTextarea.value = exportSaveString(state);
  el.saveStatus.textContent = 'exported.';
});

el.importBtn.addEventListener('click', () => {
  try {
    state = importSaveString(el.saveTextarea.value);
    checkMilestones(state);
    saveState(state);
    renderAll();
    el.saveStatus.textContent = 'imported.';
  } catch {
    el.saveStatus.textContent = 'invalid save string.';
  }
});

el.resetBtn.addEventListener('click', () => {
  if (!confirm('wipe all stringle progress?')) return;
  clearSave();
  state = createDefaultState();
  sessionTop = [];
  sessionRolls = 0;
  selectedSnapshot = null;
  mechanicsUI.resetMutatorState();
  saveState(state);
  resetStageDisplay('press roll or hit spacebar.');
  renderViewerDetail(null);
  renderAll();
  el.saveStatus.textContent = 'save wiped.';
});

setInterval(() => saveState(state), 15000);

el.offlineCloseBtn.addEventListener('click', () => {
  el.offlineBanner.classList.add('hidden');
});

window.addEventListener('beforeunload', () => saveState(state));

const offlineReport = processOfflineProgress(state);
if (offlineReport) {
  const parts = [];
  if (offlineReport.ptsGained > 0) parts.push(`+${formatNum(offlineReport.ptsGained)} pts`);
  if (offlineReport.entropyGained > 0) parts.push(`+${formatNum(offlineReport.entropyGained)} entropy`);
  if (offlineReport.rpGained > 0) parts.push(`+${formatNum(offlineReport.rpGained)} RP`);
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
