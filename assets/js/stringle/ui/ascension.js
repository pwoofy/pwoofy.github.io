import { D } from '../bignum.js';
import {
  ASCENSION_ENTROPY_REQ,
  ASCENSION_POINTS_REQ,
  ASCENSION_PP_REQ,
  ASCENSION_UPGRADES
} from '../data.js';
import {
  buyMaxAscensionUpgrades,
  getAscensionUpgradeCost,
  getPendingAP,
  isItemAutoOn,
  performAscension,
  setCategoryAuto,
  toggleItemAuto
} from '../engine.js';
import { formatNum } from '../format.js';
import { saveState } from '../save.js';

export function initAscension(ctx) {
  const pendingAp = document.getElementById('pending-ap');
  const apReqStatus = document.getElementById('ap-req-status');
  const ascensionBtn = document.getElementById('ascension-btn');
  const buyMaxBtn = document.getElementById('buy-max-ap-btn');
  const toggleAllAutoBtn = document.getElementById('toggle-all-ap-auto');
  const upgradesList = document.getElementById('ascension-upgrades-list');

  function refresh() {
    const state = ctx.getState();
    const pending = getPendingAP(state);
    pendingAp.textContent = `${formatNum(pending)} AP`;
    apReqStatus.textContent = `(pts: ${formatNum(state.points)}/${formatNum(ASCENSION_POINTS_REQ)}, ent: ${formatNum(state.entropy)}/${formatNum(ASCENSION_ENTROPY_REQ)}, PP: ${formatNum(state.prestigePoints)}/${formatNum(ASCENSION_PP_REQ)})`;
    ascensionBtn.disabled = pending.lte(0);
  }

  function render() {
    const state = ctx.getState();
    refresh();

    upgradesList.innerHTML = '';
    if (state.totalAscensions <= 0) {
      if (buyMaxBtn) buyMaxBtn.disabled = true;
      if (toggleAllAutoBtn) toggleAllAutoBtn.classList.add('hidden');
      upgradesList.innerHTML = '<div class="dim">complete your first ascension to unlock ascension upgrades and trials.</div>';
      return;
    }

    if (buyMaxBtn) buyMaxBtn.disabled = false;
    const hasAuto = Boolean(state.autobuyers && state.autobuyers.autoApUpg);
    if (toggleAllAutoBtn) {
      const keys = ASCENSION_UPGRADES.map((u) => `ap:${u.id}`);
      const anyOn = keys.some((k) => isItemAutoOn(state, k));
      toggleAllAutoBtn.classList.toggle('hidden', !hasAuto);
      toggleAllAutoBtn.textContent = anyOn ? 'auto: all off' : 'auto: all on';
    }

    for (const upg of ASCENSION_UPGRADES) {
      const level = state.ascensionUpgrades[upg.id] || 0;
      const isMax = level >= upg.maxLevel;
      const cost = getAscensionUpgradeCost(upg.id, level);
      const canAfford = !isMax && D(state.ascensionPoints).gte(cost);
      const autoKey = `ap:${upg.id}`;
      const autoOn = isItemAutoOn(state, autoKey);

      const row = document.createElement('div');
      row.className = 'list-row';
      row.innerHTML = `
        <div class="list-row-info">
          <span class="list-row-title ap-text">${upg.name} <span class="dim">(${level}/${upg.maxLevel})</span></span>
          <span class="list-row-sub">${upg.desc}</span>
        </div>
        <div class="list-row-right">
          <span class="cost-label ap-text">${isMax ? 'maxed' : `${formatNum(cost)} AP`}</span>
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
        if (D(state.ascensionPoints).lt(cost) || isMax) return;
        state.ascensionPoints = D(state.ascensionPoints).sub(cost);
        state.ascensionUpgrades[upg.id] = level + 1;
        saveState(state);
        ctx.renderAll();
      });

      upgradesList.appendChild(row);
    }
  }

  ascensionBtn.addEventListener('click', () => {
    const state = ctx.getState();
    const pending = getPendingAP(state);
    if (pending.lte(0)) return;
    if (!confirm(`ascend for +${formatNum(pending)} AP? this resets points, RP, PP, synths, and lower upgrades.`)) return;
    if (performAscension(state)) {
      ctx.resetStageDisplay('ascension complete. press roll.');
      saveState(state);
      ctx.renderAll();
    }
  });

  if (buyMaxBtn) {
    buyMaxBtn.addEventListener('click', () => {
      const state = ctx.getState();
      if (state.totalAscensions <= 0) return;
      if (buyMaxAscensionUpgrades(state)) {
        saveState(state);
        ctx.renderAll();
      }
    });
  }

  if (toggleAllAutoBtn) {
    toggleAllAutoBtn.addEventListener('click', () => {
      const state = ctx.getState();
      const keys = ASCENSION_UPGRADES.map((u) => `ap:${u.id}`);
      const anyOn = keys.some((k) => isItemAutoOn(state, k));
      setCategoryAuto(state, keys, !anyOn);
      saveState(state);
      render();
    });
  }

  return { render, refresh };
}
