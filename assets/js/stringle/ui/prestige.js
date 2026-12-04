import { PRESTIGE_UPGRADES } from '../data.js';
import {
  buyMaxPrestigeUpgrades,
  getNextPPRequirement,
  getPendingPP,
  getPrestigeUpgradeCost,
  performPrestige
} from '../engine.js';
import { formatNum } from '../format.js';
import { saveState } from '../save.js';

export function initPrestige(ctx) {
  const pendingPp = document.getElementById('pending-pp');
  const nextPpReq = document.getElementById('next-pp-req');
  const prestigeBtn = document.getElementById('prestige-btn');
  const buyMaxBtn = document.getElementById('buy-max-pp-btn');
  const listEl = document.getElementById('prestige-upgrades-list');

  function refresh() {
    const state = ctx.getState();
    const pending = getPendingPP(state);
    pendingPp.textContent = `${formatNum(pending)} PP`;
    nextPpReq.textContent = `(next PP at ${formatNum(getNextPPRequirement(state))} RP)`;
    prestigeBtn.disabled = pending <= 0;
  }

  function render() {
    const state = ctx.getState();
    refresh();
    listEl.innerHTML = '';

    if (state.totalPrestiges <= 0) {
      listEl.innerHTML = '<div class="dim">complete your first prestige to unlock prestige upgrades, the mutator, synthesizers, and PP shop rules.</div>';
      return;
    }

    for (const upg of PRESTIGE_UPGRADES) {
      const level = state.prestigeUpgrades[upg.id] || 0;
      const isMax = level >= upg.maxLevel;
      const cost = getPrestigeUpgradeCost(upg.id, level);
      const canAfford = !isMax && state.prestigePoints >= cost;

      const row = document.createElement('div');
      row.className = 'list-row';
      row.innerHTML = `
        <div class="list-row-info">
          <span class="list-row-title pp-text">${upg.name} <span class="dim">(${level}/${upg.maxLevel})</span></span>
          <span class="list-row-sub">${upg.desc}</span>
        </div>
        <div class="list-row-right">
          <span class="cost-label pp-text">${isMax ? 'maxed' : `${formatNum(cost)} PP`}</span>
          <button class="buy-btn" ${canAfford ? '' : 'disabled'}>${isMax ? 'max' : 'buy'}</button>
        </div>
      `;

      row.querySelector('.buy-btn').addEventListener('click', () => {
        if (state.prestigePoints < cost || isMax) return;
        state.prestigePoints -= cost;
        state.prestigeUpgrades[upg.id] = level + 1;
        if (upg.id === 'instantStart') {
          state.upgrades.autoRoll = 1;
          state.rebirthUpgrades.keepAuto = 1;
          state.rebirthUpgrades.instantReveal = 1;
          state.autoEnabled = true;
        }
        saveState(state);
        ctx.renderAll();
      });

      listEl.appendChild(row);
    }
  }

  prestigeBtn.addEventListener('click', () => {
    const state = ctx.getState();
    const pending = getPendingPP(state);
    if (pending <= 0) return;
    if (!confirm(`prestige for +${formatNum(pending)} PP? this resets RP, synthesizers, and rebirth upgrades.`)) return;
    if (performPrestige(state)) {
      ctx.resetStageDisplay('prestige complete. press roll.');
      saveState(state);
      ctx.renderAll();
    }
  });

  buyMaxBtn.addEventListener('click', () => {
    const state = ctx.getState();
    if (buyMaxPrestigeUpgrades(state)) {
      saveState(state);
      ctx.renderAll();
    }
  });

  return { render, refresh };
}
