import { D } from '../bignum.js';
import { REBIRTH_UPGRADES } from '../data.js';
import {
  buyMaxRebirthUpgrades,
  getNextRPRequirement,
  getPendingRP,
  getRebirthUpgradeCost,
  isItemAutoOn,
  performRebirth,
  setCategoryAuto,
  toggleItemAuto
} from '../engine.js';
import { formatNum } from '../format.js';
import { saveState } from '../save.js';

export function initRebirth(ctx) {
  const pendingRp = document.getElementById('pending-rp');
  const nextRpReq = document.getElementById('next-rp-req');
  const rebirthBtn = document.getElementById('rebirth-btn');
  const buyMaxBtn = document.getElementById('buy-max-rp-btn');
  const toggleAllAutoBtn = document.getElementById('toggle-all-rp-auto');
  const listEl = document.getElementById('rebirth-upgrades-list');

  function refresh() {
    const state = ctx.getState();
    const pending = getPendingRP(state);
    pendingRp.textContent = `${formatNum(pending)} RP`;
    nextRpReq.textContent = `(next RP at ${formatNum(getNextRPRequirement(state))} pts)`;
    rebirthBtn.disabled = pending.lte(0);
  }

  function render() {
    const state = ctx.getState();
    refresh();
    listEl.innerHTML = '';

    if (state.totalRebirths <= 0) {
      if (toggleAllAutoBtn) toggleAllAutoBtn.classList.add('hidden');
      listEl.innerHTML = '<div class="dim">complete your first rebirth to unlock rebirth upgrades and RP shop rules.</div>';
      return;
    }

    const hasAuto = Boolean(state.autobuyers && state.autobuyers.autoRpUpg);
    if (toggleAllAutoBtn) {
      const keys = REBIRTH_UPGRADES.map((u) => `rp:${u.id}`);
      const anyOn = keys.some((k) => isItemAutoOn(state, k));
      toggleAllAutoBtn.classList.toggle('hidden', !hasAuto);
      toggleAllAutoBtn.textContent = anyOn ? 'auto: all off' : 'auto: all on';
    }

    for (const upg of REBIRTH_UPGRADES) {
      const level = state.rebirthUpgrades[upg.id] || 0;
      const isMax = level >= upg.maxLevel;
      const cost = getRebirthUpgradeCost(upg.id, level);
      const canAfford = !isMax && D(state.rebirthPoints).gte(cost);
      const autoKey = `rp:${upg.id}`;
      const autoOn = isItemAutoOn(state, autoKey);

      const row = document.createElement('div');
      row.className = 'list-row';
      row.innerHTML = `
        <div class="list-row-info">
          <span class="list-row-title rp-text">${upg.name} <span class="dim">(${level}/${upg.maxLevel})</span></span>
          <span class="list-row-sub">${upg.desc}</span>
        </div>
        <div class="list-row-right">
          <span class="cost-label rp-text">${isMax ? 'maxed' : `${formatNum(cost)} RP`}</span>
          ${hasAuto ? `<button class="auto-mini-btn ${autoOn ? 'auto-on' : ''}">auto: ${autoOn ? 'on' : 'off'}</button>` : ''}
          <button class="buy-btn" ${canAfford ? '' : 'disabled'}>${isMax ? 'max' : 'buy'}</button>
        </div>
      `;

      const autoBtn = row.querySelector('.auto-mini-btn');
      if (autoBtn) {
        autoBtn.addEventListener('click', () => {
          toggleItemAuto(state, autoKey);
          saveState(state);
          render();
        });
      }

      row.querySelector('.buy-btn').addEventListener('click', () => {
        if (D(state.rebirthPoints).lt(cost) || isMax) return;
        state.rebirthPoints = D(state.rebirthPoints).sub(cost);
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
    if (pending.lte(0)) return;
    if (!confirm(`rebirth for +${formatNum(pending)} RP?`)) return;
    if (performRebirth(state)) {
      ctx.resetStageDisplay('rebirth complete. press roll.');
      saveState(state);
      ctx.renderAll();
    }
  });

  if (buyMaxBtn) {
    buyMaxBtn.addEventListener('click', () => {
      const state = ctx.getState();
      if (buyMaxRebirthUpgrades(state)) {
        saveState(state);
        ctx.renderAll();
      }
    });
  }

  if (toggleAllAutoBtn) {
    toggleAllAutoBtn.addEventListener('click', () => {
      const state = ctx.getState();
      const keys = REBIRTH_UPGRADES.map((u) => `rp:${u.id}`);
      const anyOn = keys.some((k) => isItemAutoOn(state, k));
      setCategoryAuto(state, keys, !anyOn);
      saveState(state);
      render();
    });
  }

  return { render, refresh };
}
