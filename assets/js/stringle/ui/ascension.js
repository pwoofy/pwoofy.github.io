import {
  ASCENSION_ENTROPY_REQ,
  ASCENSION_POINTS_REQ,
  ASCENSION_PP_REQ,
  ASCENSION_UPGRADES,
  AUTOBUYERS
} from '../data.js';
import {
  buyMaxAscensionUpgrades,
  getAscensionUpgradeCost,
  getPendingAP,
  performAscension
} from '../engine.js';
import { formatNum } from '../format.js';
import { saveState } from '../save.js';

export function initAscension(ctx) {
  const pendingAp = document.getElementById('pending-ap');
  const apReqStatus = document.getElementById('ap-req-status');
  const ascensionBtn = document.getElementById('ascension-btn');
  const buyMaxBtn = document.getElementById('buy-max-ap-btn');
  const autobuyersPanel = document.getElementById('autobuyers-panel');
  const autobuyersList = document.getElementById('autobuyers-list');
  const upgradesList = document.getElementById('ascension-upgrades-list');

  function refresh() {
    const state = ctx.getState();
    const pending = getPendingAP(state);
    pendingAp.textContent = `${formatNum(pending)} AP`;
    apReqStatus.textContent = `(pts: ${formatNum(state.points)}/${formatNum(ASCENSION_POINTS_REQ)}, ent: ${formatNum(state.entropy)}/${formatNum(ASCENSION_ENTROPY_REQ)}, PP: ${formatNum(state.prestigePoints)}/${formatNum(ASCENSION_PP_REQ)})`;
    ascensionBtn.disabled = pending <= 0;
  }

  function render() {
    const state = ctx.getState();
    refresh();

    const hasAutobuyers = (state.ascensionUpgrades.autobuyers || 0) > 0;
    autobuyersPanel.classList.toggle('hidden', !hasAutobuyers);
    if (hasAutobuyers) {
      autobuyersList.innerHTML = '';
      for (const ab of AUTOBUYERS) {
        const owned = Boolean(state.autobuyers[ab.id]);
        const enabled = Boolean(state.autobuyerEnabled[ab.id]);
        const canAfford =
          state.rebirthPoints >= (ab.rpCost || 0) &&
          state.prestigePoints >= (ab.ppCost || 0) &&
          state.ascensionPoints >= (ab.apCost || 0);

        const costParts = [];
        if (ab.rpCost) costParts.push(`<span class="rp-text">${formatNum(ab.rpCost)} RP</span>`);
        if (ab.ppCost) costParts.push(`<span class="pp-text">${formatNum(ab.ppCost)} PP</span>`);
        if (ab.apCost) costParts.push(`<span class="ap-text">${formatNum(ab.apCost)} AP</span>`);

        const row = document.createElement('div');
        row.className = 'list-row';
        row.innerHTML = `
          <div class="list-row-info">
            <span class="list-row-title">${ab.name}</span>
            <span class="list-row-sub">${ab.desc}</span>
          </div>
          <div class="list-row-right">
            ${owned ? '' : `<span class="cost-label">${costParts.join(' + ')}</span>`}
            <button class="buy-btn" ${owned || canAfford ? '' : 'disabled'}>${owned ? (enabled ? 'on' : 'off') : 'unlock'}</button>
          </div>
        `;

        row.querySelector('.buy-btn').addEventListener('click', () => {
          if (owned) {
            state.autobuyerEnabled[ab.id] = !state.autobuyerEnabled[ab.id];
            saveState(state);
            render();
            return;
          }
          if (!canAfford) return;
          state.rebirthPoints -= ab.rpCost || 0;
          state.prestigePoints -= ab.ppCost || 0;
          state.ascensionPoints -= ab.apCost || 0;
          state.autobuyers[ab.id] = true;
          state.autobuyerEnabled[ab.id] = true;
          saveState(state);
          ctx.renderAll();
        });

        autobuyersList.appendChild(row);
      }
    }

    upgradesList.innerHTML = '';
    if (state.totalAscensions <= 0) {
      if (buyMaxBtn) buyMaxBtn.disabled = true;
      upgradesList.innerHTML = '<div class="dim">complete your first ascension to unlock ascension upgrades, autobuyers, and trials.</div>';
      return;
    }

    if (buyMaxBtn) buyMaxBtn.disabled = false;

    for (const upg of ASCENSION_UPGRADES) {
      const level = state.ascensionUpgrades[upg.id] || 0;
      const isMax = level >= upg.maxLevel;
      const cost = getAscensionUpgradeCost(upg.id, level);
      const canAfford = !isMax && state.ascensionPoints >= cost;

      const row = document.createElement('div');
      row.className = 'list-row';
      row.innerHTML = `
        <div class="list-row-info">
          <span class="list-row-title ap-text">${upg.name} <span class="dim">(${level}/${upg.maxLevel})</span></span>
          <span class="list-row-sub">${upg.desc}</span>
        </div>
        <div class="list-row-right">
          <span class="cost-label ap-text">${isMax ? 'maxed' : `${formatNum(cost)} AP`}</span>
          <button class="buy-btn" ${canAfford ? '' : 'disabled'}>${isMax ? 'max' : 'buy'}</button>
        </div>
      `;

      row.querySelector('.buy-btn').addEventListener('click', () => {
        if (state.ascensionPoints < cost || isMax) return;
        state.ascensionPoints -= cost;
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
    if (pending <= 0) return;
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

  return { render, refresh };
}
