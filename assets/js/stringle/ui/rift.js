import { D } from '../bignum.js';
import {
  RIFT_BOSSES,
  RIFT_RELICS,
  getRiftRelicCost,
  isRiftUnlocked
} from '../engine.js';
import { formatNum } from '../format.js';
import { saveState } from '../save.js';

export function initRift(ctx) {
  const el = {
    shardsDisplay: document.getElementById('rift-shards-display'),
    defeatedDisplay: document.getElementById('rift-defeated-display'),
    toggleBtn: document.getElementById('rift-toggle-btn'),
    bossesList: document.getElementById('rift-bosses-list'),
    relicsList: document.getElementById('rift-relics-list')
  };

  function render() {
    const state = ctx.getState();
    if (!isRiftUnlocked(state)) return;

    if (el.shardsDisplay) el.shardsDisplay.textContent = formatNum(state.riftShards || 0);
    if (el.defeatedDisplay) el.defeatedDisplay.textContent = formatNum(state.riftBossesDefeated || 0);
    if (el.toggleBtn) {
      const on = state.riftBossesEnabled !== false;
      el.toggleBtn.textContent = `rift bosses: ${on ? 'on' : 'off'}`;
      el.toggleBtn.classList.toggle('active-toggle', on);
    }

    if (el.bossesList) {
      el.bossesList.innerHTML = '';
      for (const b of RIFT_BOSSES) {
        const card = document.createElement('div');
        card.className = 'fw-upg-card';
        card.style.borderColor = '#f43f5e';
        card.innerHTML = `
          <div class="fw-upg-info">
            <span class="fw-upg-title" style="color:#fb7185;">${b.name}</span>
            <span class="fw-upg-desc">${b.weaknessText}.</span>
          </div>
        `;
        el.bossesList.appendChild(card);
      }
    }

    if (el.relicsList) {
      el.relicsList.innerHTML = '';
      for (const r of RIFT_RELICS) {
        const level = state.riftRelics?.[r.id] || 0;
        const isMax = level >= r.maxLevel;
        const cost = getRiftRelicCost(r.id, level);
        const canAfford = !isMax && D(state.riftShards || 0).gte(cost);

        const card = document.createElement('div');
        card.className = 'fw-upg-card';
        card.innerHTML = `
          <div class="fw-upg-info">
            <span class="fw-upg-title" style="color:#fb7185;">${r.name} <span class="dim">(${level}/${r.maxLevel})</span></span>
            <span class="fw-upg-desc">${r.desc}</span>
          </div>
          <div class="fw-upg-right">
            <span class="cost-label" style="color:#fb7185;">${isMax ? 'maxed' : `${formatNum(cost)} RS`}</span>
            <button class="buy-btn" ${canAfford ? '' : 'disabled'}>${isMax ? 'max' : 'buy'}</button>
          </div>
        `;
        card.querySelector('.buy-btn').addEventListener('click', () => {
          if (isMax || D(state.riftShards || 0).lt(cost)) return;
          state.riftShards = D(state.riftShards || 0).sub(cost);
          if (!state.riftRelics) state.riftRelics = {};
          state.riftRelics[r.id] = level + 1;
          saveState(state);
          render();
          ctx.renderAll();
        });
        el.relicsList.appendChild(card);
      }
    }
  }

  if (el.toggleBtn) {
    el.toggleBtn.addEventListener('click', () => {
      const state = ctx.getState();
      state.riftBossesEnabled = state.riftBossesEnabled === false;
      saveState(state);
      render();
    });
  }

  return { render };
}
