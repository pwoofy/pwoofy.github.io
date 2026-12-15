import { RULES } from '../data.js';
import { getDiscoveredCount, getMultiplier, getRuleRarityBoost, isReincarnated, getReincarnationRuleScore } from '../engine.js';
import { formatNum } from '../format.js';

export function initIndex(ctx) {
  const indexGrid = document.getElementById('rule-index-grid');
  const indexCount = document.getElementById('index-count');
  const searchInput = document.getElementById('rule-search-input');

  function render() {
    const state = ctx.getState();
    const reinc = isReincarnated(state);
    if (reinc && (!state.unlockedRules || state.unlockedRules.length < RULES.length)) {
      state.unlockedRules = RULES.map((r) => r.id);
    }
    const query = searchInput.value.trim().toLowerCase();
    const discoveredCount = getDiscoveredCount(state);
    indexCount.textContent = `${discoveredCount}/${RULES.length}`;
    indexGrid.innerHTML = '';

    const mult = getMultiplier(state);

    for (const rule of RULES) {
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

  return { render, updateInPlace };
}
