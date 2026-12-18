import { RARITY_RANK, REINCARNATION_JOKERS, RULES } from '../data.js';
import { BOSS_BLINDS, JOKER_RARITY_WEIGHTS, RIFT_BOSSES, getDiscoveredCount, getMultiplier, getRuleRarityBoost, isReincarnated, isJokerUnlocked, isRiftUnlocked, getReincarnationRuleScore } from '../engine.js';
import { formatNum } from '../format.js';

export function initIndex(ctx) {
  const indexSubtabs = document.getElementById('index-subtabs');
  const panelRoll = document.getElementById('index-panel-roll');
  const panelJoker = document.getElementById('index-panel-joker');
  const panelBoss = document.getElementById('index-panel-boss');
  const indexGrid = document.getElementById('rule-index-grid');
  const jokerIndexGrid = document.getElementById('joker-index-grid');
  const anteBossGrid = document.getElementById('ante-boss-index-grid');
  const riftBossGrid = document.getElementById('rift-boss-index-grid');
  const indexCount = document.getElementById('index-count');
  const searchInput = document.getElementById('rule-search-input');
  const ruleSortSelect = document.getElementById('rule-sort-select');
  const ruleSortDirBtn = document.getElementById('rule-sort-dir');
  const jokerSortSelect = document.getElementById('joker-sort-select');
  const jokerSortDirBtn = document.getElementById('joker-sort-dir');
  let activeSubtab = 'roll';
  let ruleSortDesc = true;
  let jokerSortDesc = true;

  document.querySelectorAll('[data-index-subtab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeSubtab = btn.dataset.indexSubtab;
      document.querySelectorAll('[data-index-subtab]').forEach((b) => b.classList.toggle('active', b === btn));
      if (panelRoll) panelRoll.classList.toggle('hidden', activeSubtab !== 'roll');
      if (panelJoker) panelJoker.classList.toggle('hidden', activeSubtab !== 'joker');
      if (panelBoss) panelBoss.classList.toggle('hidden', activeSubtab !== 'boss');
    });
  });

  function renderJokerIndex(state) {
    if (!jokerIndexGrid) return;
    jokerIndexGrid.innerHTML = '';
    const sortMode = jokerSortSelect ? jokerSortSelect.value : 'default';
    const list = REINCARNATION_JOKERS.slice();
    if (sortMode === 'rarity') {
      list.sort((a, b) => {
        const diff = (RARITY_RANK[b.rarity] || 1) - (RARITY_RANK[a.rarity] || 1);
        return jokerSortDesc ? diff : -diff;
      });
    } else if (!jokerSortDesc) {
      list.reverse();
    }

    const totalWeight = REINCARNATION_JOKERS
      .filter((j) => isJokerUnlocked(j, state))
      .reduce((sum, j) => sum + (JOKER_RARITY_WEIGHTS[j.rarity] || 20), 0);

    for (const j of list) {
      const unlocked = isJokerUnlocked(j, state);
      const owned = (state.ownedJokers || []).includes(j.id);
      const weight = JOKER_RARITY_WEIGHTS[j.rarity] || 20;
      const oddsPct = totalWeight > 0 ? ((weight / totalWeight) * 100).toFixed(2) : '0.00';
      const card = document.createElement('div');
      if (!unlocked) {
        const packHints = {
          phantasm: 'unlock via Phantasm upgrades (150 PH).',
          phantasm2: 'unlock via Extended Phantasm Jokers (15B PH).',
          helix: 'unlock via Helix upgrades (250 HX).',
          helix2: 'unlock via Extended Helix Jokers (50B HX).',
          sf: 'unlock via Star Forge SF upgrades (50k SF).',
          sf2: 'unlock via Extended SF Jokers (5sx SF).',
          nebula: 'unlock via Nebula Joker Pack (10k NB).',
          nebula2: 'unlock via Extended Nebula Jokers (10B NB).',
          rift: 'unlock via Rift Boss Joker Pack (50 RS).',
          astral6: 'unlock via Astral Lv.6 (2,500 NB).',
          horizon4: 'unlock via Black Hole Horizon IV (100k Mass).'
        };
        const hint = packHints[j.unlockPack] || 'locked.';
        card.className = 'index-card locked-card';
        card.innerHTML = `
          <div class="index-card-top">
            <span>${j.rarity || 'common'}</span>
            <span>locked</span>
          </div>
          <div class="index-card-name">???</div>
          <div class="index-card-desc">${hint}</div>
          <div class="index-card-footer">
            <span>-- Soul</span>
            <span>locked</span>
          </div>
        `;
      } else {
        card.className = `index-card rarity-${j.rarity || 'common'}`;
        card.innerHTML = `
          <div class="index-card-top">
            <span>${j.rarity || 'common'} · ${oddsPct}%</span>
            <span>${owned ? 'EQUIPPED' : 'unlocked'}</span>
          </div>
          <div class="index-card-name">${j.emoji || '🃏'} ${j.name}</div>
          <div class="index-card-desc">${j.desc}</div>
          <div class="index-card-footer">
            <span class="reinc-text">${j.cost} Soul</span>
            <span class="dim">${j.unlockPack ? `${j.unlockPack} pack` : 'base'}</span>
          </div>
        `;
      }
      jokerIndexGrid.appendChild(card);
    }
  }

  function renderBossIndex(state) {
    if (anteBossGrid) {
      anteBossGrid.innerHTML = '';
      for (const b of BOSS_BLINDS) {
        const card = document.createElement('div');
        card.className = 'index-card rarity-epic';
        card.innerHTML = `
          <div class="index-card-top">
            <span>ante boss</span>
            <span>+${b.bonusSoul} Soul</span>
          </div>
          <div class="index-card-name">${b.name}</div>
          <div class="index-card-desc">${b.desc}</div>
        `;
        anteBossGrid.appendChild(card);
      }
    }
    if (riftBossGrid) {
      riftBossGrid.innerHTML = '';
      const unlocked = isRiftUnlocked(state);
      for (const b of RIFT_BOSSES) {
        const card = document.createElement('div');
        if (!unlocked) {
          card.className = 'index-card locked-card';
          card.innerHTML = `
            <div class="index-card-top"><span>rift boss</span><span>locked</span></div>
            <div class="index-card-name">???</div>
            <div class="index-card-desc">unlock at Astral Lv.6 + Horizon IV.</div>
          `;
        } else {
          card.className = 'index-card rarity-unknown';
          card.innerHTML = `
            <div class="index-card-top"><span>rift boss</span><span>every 5th Ante</span></div>
            <div class="index-card-name">${b.name}</div>
            <div class="index-card-desc">${b.weaknessText}. (rolls that fail score 0)</div>
          `;
        }
        riftBossGrid.appendChild(card);
      }
    }
  }

  function render() {
    const state = ctx.getState();
    const reinc = isReincarnated(state);
    if (indexSubtabs) indexSubtabs.classList.toggle('hidden', !reinc);
    if (!reinc && activeSubtab !== 'roll') {
      activeSubtab = 'roll';
      if (panelRoll) panelRoll.classList.remove('hidden');
      if (panelJoker) panelJoker.classList.add('hidden');
      if (panelBoss) panelBoss.classList.add('hidden');
    }
    if (reinc) {
      renderJokerIndex(state);
      renderBossIndex(state);
    }
    if (reinc && (!state.unlockedRules || state.unlockedRules.length < RULES.length)) {
      state.unlockedRules = RULES.map((r) => r.id);
    }
    const query = searchInput.value.trim().toLowerCase();
    const discoveredCount = getDiscoveredCount(state);
    indexCount.textContent = `${discoveredCount}/${RULES.length}`;
    indexGrid.innerHTML = '';

    const mult = getMultiplier(state);
    const sortMode = ruleSortSelect ? ruleSortSelect.value : 'default';
    const sortedRules = RULES.slice();
    if (sortMode === 'rarity') {
      sortedRules.sort((a, b) => {
        const diff = (RARITY_RANK[b.rarity] || 1) - (RARITY_RANK[a.rarity] || 1);
        return ruleSortDesc ? diff : -diff;
      });
    } else if (sortMode === 'hits') {
      sortedRules.sort((a, b) => {
        const diff = (state.ruleHits[b.id] || 0) - (state.ruleHits[a.id] || 0);
        return ruleSortDesc ? diff : -diff;
      });
    } else if (!ruleSortDesc) {
      sortedRules.reverse();
    }

    for (const rule of sortedRules) {
      const isUnlocked = reinc || state.unlockedRules.includes(rule.id);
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
        const valText = reinc
          ? `+${formatNum(getReincarnationRuleScore(rule.rarity))} score`
          : `+${formatNum(Math.round(rule.points * getRuleRarityBoost(rule, state) * mult))}`;
        card.className = `index-card rarity-${rule.rarity} ${stateClass}`;
        card.innerHTML = `
          <div class="index-card-top">
            <span>${rule.rarity}</span>
            <span class="index-hits">x${formatNum(hits)}</span>
          </div>
          <div class="index-card-name">${rule.name}</div>
          <div class="index-card-desc">${rule.desc}</div>
          <div class="index-card-footer">
            <span class="index-pts">${valText}</span>
            <span class="index-example" title="${example}">${example || 'unseen'}</span>
          </div>
        `;
      }

      indexGrid.appendChild(card);
    }
  }

  function updateInPlace(matchedIds) {
    const state = ctx.getState();
    const reinc = isReincarnated(state);
    const discoveredCount = getDiscoveredCount(state);
    indexCount.textContent = `${discoveredCount}/${RULES.length}`;
    const mult = getMultiplier(state);

    for (const id of matchedIds) {
      const card = indexGrid.querySelector(`[data-index-rule-id="${id}"]`);
      if (!card || card.classList.contains('locked-card')) continue;
      card.classList.remove('undiscovered-card');
      const rule = RULES.find((r) => r.id === id);
      const hitsEl = card.querySelector('.index-hits');
      const ptsEl = card.querySelector('.index-pts');
      const exEl = card.querySelector('.index-example');
      if (hitsEl) hitsEl.textContent = `x${formatNum(state.ruleHits[id] || 0)}`;
      if (ptsEl && rule) {
        ptsEl.textContent = reinc
          ? `+${formatNum(getReincarnationRuleScore(rule.rarity))} score`
          : `+${formatNum(Math.round(rule.points * getRuleRarityBoost(rule, state) * mult))}`;
      }
      if (exEl) {
        const ex = state.ruleExamples[id] || '';
        exEl.textContent = ex || 'unseen';
        exEl.title = ex;
      }
    }
  }

  searchInput.addEventListener('input', render);
  if (ruleSortSelect) ruleSortSelect.addEventListener('change', render);
  if (jokerSortSelect) jokerSortSelect.addEventListener('change', render);
  if (ruleSortDirBtn) {
    ruleSortDirBtn.addEventListener('click', () => {
      ruleSortDesc = !ruleSortDesc;
      ruleSortDirBtn.textContent = ruleSortDesc ? 'desc ↓' : 'asc ↑';
      render();
    });
  }
  if (jokerSortDirBtn) {
    jokerSortDirBtn.addEventListener('click', () => {
      jokerSortDesc = !jokerSortDesc;
      jokerSortDirBtn.textContent = jokerSortDesc ? 'desc ↓' : 'asc ↑';
      render();
    });
  }

  return { render, updateInPlace };
}
