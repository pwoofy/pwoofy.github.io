import { D } from '../bignum.js';
import { PRESTIGE_UPGRADES } from '../data.js';
import {
  buyMaxPrestigeUpgrades,
  getNextPPRequirement,
  getPendingPP,
  getPrestigeUpgradeCost,
  isItemAutoOn,
  performPrestige,
  setCategoryAuto,
  toggleItemAuto
} from '../engine.js';
import { formatNum } from '../format.js';
import { saveState } from '../save.js';

export function initPrestige(ctx) {
  const pendingPp = document.getElementById('pending-pp');
  const nextPpReq = document.getElementById('next-pp-req');
  const prestigeBtn = document.getElementById('prestige-btn');
  const buyMaxBtn = document.getElementById('buy-max-pp-btn');
  const toggleAllAutoBtn = document.getElementById('toggle-all-pp-auto');
  const listEl = document.getElementById('prestige-upgrades-list');

  function refresh() {
    const state = ctx.getState();
    const pending = getPendingPP(state);
    pendingPp.textContent = `${formatNum(pending)} PP`;
    nextPpReq.textContent = `(next PP at ${formatNum(getNextPPRequirement(state))} RP)`;
    prestigeBtn.disabled = pending.lte(0);
  }

  function render() {
    const state = ctx.getState();
    refresh();
    listEl.innerHTML = '';

    if (state.totalPrestiges <= 0) {
      if (toggleAllAutoBtn) toggleAllAutoBtn.classList.add('hidden');
      listEl.innerHTML = '<div class="dim">complete your first prestige to unlock prestige upgrades, the mutator, synthesizers, and PP shop rules.</div>';
      return;
    }

    const hasAuto = Boolean(state.autobuyers && state.autobuyers.autoPpUpg);
    if (toggleAllAutoBtn) {
      const keys = PRESTIGE_UPGRADES.map((u) => `pp:${u.id}`);
      const anyOn = keys.some((k) => isItemAutoOn(state, k));
      toggleAllAutoBtn.classList.toggle('hidden', !hasAuto);
      toggleAllAutoBtn.textContent = anyOn ? 'auto: all off' : 'auto: all on';
    }

    for (const upg of PRESTIGE_UPGRADES) {
      const level = state.prestigeUpgrades[upg.id] || 0;
      const isMax = level >= upg.maxLevel;
      const cost = getPrestigeUpgradeCost(upg.id, level);
      const canAfford = !isMax && D(state.prestigePoints).gte(cost);
      const autoKey = `pp:${upg.id}`;
      const autoOn = isItemAutoOn(state, autoKey);

      const row = document.createElement('div');
      row.className = 'list-row';
      row.innerHTML = `
        <div class="list-row-info">
          <span class="list-row-title pp-text">${upg.name} <span class="dim">(${level}/${upg.maxLevel})</span></span>
          <span class="list-row-sub">${upg.desc}</span>
        </div>
        <div class="list-row-right">
          <span class="cost-label pp-text">${isMax ? 'maxed' : `${formatNum(cost)} PP`}</span>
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
        if (D(state.prestigePoints).lt(cost) || isMax) return;
        state.prestigePoints = D(state.prestigePoints).sub(cost);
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
    if (pending.lte(0)) return;
    if (!confirm(`prestige for +${formatNum(pending)} PP? this resets RP, synthesizers, and rebirth upgrades.`)) return;
    if (performPrestige(state)) {
      ctx.resetStageDisplay('prestige complete. press roll.');
      saveState(state);
      ctx.renderAll();
    }
  });

  if (buyMaxBtn) {
    buyMaxBtn.addEventListener('click', () => {
      const state = ctx.getState();
      if (buyMaxPrestigeUpgrades(state)) {
        saveState(state);
        ctx.renderAll();
      }
    });
  }

  if (toggleAllAutoBtn) {
    toggleAllAutoBtn.addEventListener('click', () => {
      const state = ctx.getState();
      const keys = PRESTIGE_UPGRADES.map((u) => `pp:${u.id}`);
      const anyOn = keys.some((k) => isItemAutoOn(state, k));
      setCategoryAuto(state, keys, !anyOn);
      saveState(state);
      render();
    });
  }

  return { render, refresh };
}
