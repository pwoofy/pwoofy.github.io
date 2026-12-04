import { REBIRTH_UPGRADES } from '../data.js';
import {
  buyMaxRebirthUpgrades,
  getNextRPRequirement,
  getPendingRP,
  getRebirthUpgradeCost,
  performRebirth
} from '../engine.js';
import { formatNum } from '../format.js';
import { saveState } from '../save.js';

export function initRebirth(ctx) {
  const pendingRp = document.getElementById('pending-rp');
  const nextRpReq = document.getElementById('next-rp-req');
  const rebirthBtn = document.getElementById('rebirth-btn');
  const buyMaxBtn = document.getElementById('buy-max-rp-btn');
  const listEl = document.getElementById('rebirth-upgrades-list');

  function refresh() {
    const state = ctx.getState();
    const pending = getPendingRP(state);
    pendingRp.textContent = `${formatNum(pending)} RP`;
    nextRpReq.textContent = `(next RP at ${formatNum(getNextRPRequirement(state))} pts)`;
    rebirthBtn.disabled = pending <= 0;
  }

  function render() {
    const state = ctx.getState();
    refresh();
    listEl.innerHTML = '';

    if (state.totalRebirths <= 0) {
      listEl.innerHTML = '<div class="dim">complete your first rebirth to unlock rebirth upgrades and RP shop rules.</div>';
      return;
    }

    for (const upg of REBIRTH_UPGRADES) {
      const level = state.rebirthUpgrades[upg.id] || 0;
      const isMax = level >= upg.maxLevel;
      const cost = getRebirthUpgradeCost(upg.id, level);
      const canAfford = !isMax && state.rebirthPoints >= cost;

      const row = document.createElement('div');
      row.className = 'list-row';
      row.innerHTML = `
        <div class="list-row-info">
          <span class="list-row-title rp-text">${upg.name} <span class="dim">(${level}/${upg.maxLevel})</span></span>
          <span class="list-row-sub">${upg.desc}</span>
        </div>
        <div class="list-row-right">
          <span class="cost-label rp-text">${isMax ? 'maxed' : `${formatNum(cost)} RP`}</span>
          <button class="buy-btn" ${canAfford ? '' : 'disabled'}>${isMax ? 'max' : 'buy'}</button>
        </div>
      `;

      row.querySelector('.buy-btn').addEventListener('click', () => {
        if (state.rebirthPoints < cost || isMax) return;
        state.rebirthPoints -= cost;
        state.rebirthUpgrades[upg.id] = level + 1;
        if (upg.id === 'instantReveal') state.instantEnabled = true;
        saveState(state);
        ctx.renderAll();
      });

      listEl.appendChild(row);
    }
  }

  rebirthBtn.addEventListener('click', () => {
    const state = ctx.getState();
    const pending = getPendingRP(state);
    if (pending <= 0) return;
    if (!confirm(`rebirth for +${formatNum(pending)} RP?`)) return;
    if (performRebirth(state)) {
      ctx.resetStageDisplay('rebirth complete. press roll.');
      saveState(state);
      ctx.renderAll();
    }
  });

  buyMaxBtn.addEventListener('click', () => {
    const state = ctx.getState();
    if (buyMaxRebirthUpgrades(state)) {
      saveState(state);
      ctx.renderAll();
    }
  });

  return { render, refresh };
}
