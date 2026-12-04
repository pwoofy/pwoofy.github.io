import { D } from '../bignum.js';
import { SINGULARITY_TP_REQ, SINGULARITY_UPGRADES } from '../data.js';
import {
  buyMaxSingularityUpgrades,
  getDilatedTimeExp,
  getDilatedTimePerSec,
  getPendingSP,
  getPendingTachyonShards,
  getSingularityUpgradeCost,
  performSingularity,
  toggleDilation
} from '../engine.js';
import { formatNum } from '../format.js';
import { saveState } from '../save.js';

export function initSingularity(ctx) {
  const pendingSp = document.getElementById('pending-sp');
  const spReqStatus = document.getElementById('sp-req-status');
  const singularityBtn = document.getElementById('singularity-btn');
  const buyMaxBtn = document.getElementById('buy-max-sp-btn');
  const upgradesList = document.getElementById('singularity-upgrades-list');

  const tsDisplay = document.getElementById('sing-ts-display');
  const dtDisplay = document.getElementById('sing-dt-display');
  const dtRate = document.getElementById('sing-dt-rate');
  const dtExp = document.getElementById('sing-dt-exp');
  const dilateBtn = document.getElementById('sing-dilate-btn');
  const dilateStatus = document.getElementById('sing-dilate-status');

  function refresh() {
    const state = ctx.getState();
    const pending = getPendingSP(state);
    pendingSp.textContent = `${formatNum(pending)} SP`;
    spReqStatus.textContent = `(requires ${formatNum(SINGULARITY_TP_REQ)}+ TP — current: ${formatNum(state.transcendencePoints || 0)} TP)`;
    singularityBtn.disabled = pending.lte(0);
  }

  function updateDilationInPlace() {
    const state = ctx.getState();
    if ((state.totalSingularities || 0) <= 0) return;
    tsDisplay.textContent = formatNum(state.tachyonShards || 0);
    dtDisplay.textContent = formatNum(state.dilatedTime || 0);
    dtRate.textContent = `(+${formatNum(getDilatedTimePerSec(state))}/s)`;
    dtExp.textContent = `^${getDilatedTimeExp(state).toFixed(3)}`;

    if (state.isDilated) {
      const pendTs = getPendingTachyonShards(state);
      dilateBtn.textContent = `exit dilation (+${formatNum(pendTs)} TS)`;
      dilateBtn.classList.add('active-toggle');
      dilateStatus.textContent = 'REALITY DILATED: all point multipliers are ^0.55. roll to push Points and claim Tachyon Shards!';
    } else {
      dilateBtn.textContent = 'dilate reality';
      dilateBtn.classList.remove('active-toggle');
      dilateStatus.textContent = 'enter Dilation to compress multipliers (^0.55) and earn Tachyon Shards (TS) from dilated Points.';
    }
  }

  function render() {
    const state = ctx.getState();
    refresh();
    updateDilationInPlace();

    upgradesList.innerHTML = '';
    if ((state.totalSingularities || 0) <= 0) {
      upgradesList.innerHTML = '<div class="dim">complete your first Singularity to unlock Time Dilation and Singularity upgrades.</div>';
      return;
    }

    for (const upg of SINGULARITY_UPGRADES) {
      const level = state.singularityUpgrades?.[upg.id] || 0;
      const isMax = level >= upg.maxLevel;
      const cost = getSingularityUpgradeCost(upg.id, level);
      const canAfford = !isMax && D(state.singularityPoints || 0).gte(cost);

      const row = document.createElement('div');
      row.className = 'list-row';
      row.innerHTML = `
        <div class="list-row-info">
          <span class="list-row-title sp-text">${upg.name} <span class="dim">(${level}/${upg.maxLevel})</span></span>
          <span class="list-row-sub">${upg.desc}</span>
        </div>
        <div class="list-row-right">
          <span class="cost-label sp-text">${isMax ? 'maxed' : `${formatNum(cost)} SP`}</span>
          <button class="buy-btn" ${canAfford ? '' : 'disabled'}>${isMax ? 'max' : 'buy'}</button>
        </div>
      `;

      row.querySelector('.buy-btn').addEventListener('click', () => {
        if (D(state.singularityPoints || 0).lt(cost) || isMax) return;
        state.singularityPoints = D(state.singularityPoints).sub(cost);
        state.singularityUpgrades[upg.id] = level + 1;
        saveState(state);
        ctx.renderAll();
      });

      upgradesList.appendChild(row);
    }
  }

  dilateBtn.addEventListener('click', () => {
    const state = ctx.getState();
    if ((state.totalSingularities || 0) <= 0) return;
    toggleDilation(state);
    saveState(state);
    ctx.renderAll();
  });

  singularityBtn.addEventListener('click', () => {
    const state = ctx.getState();
    const pending = getPendingSP(state);
    if (pending.lte(0)) return;
    if (!confirm(`Collapse into Singularity for +${formatNum(pending)} SP? This resets Transcendence and all lower layers.`)) return;
    if (performSingularity(state)) {
      ctx.resetStageDisplay('Singularity achieved. Time Dilation online.');
      saveState(state);
      ctx.renderAll();
    }
  });

  if (buyMaxBtn) {
    buyMaxBtn.addEventListener('click', () => {
      const state = ctx.getState();
      if (buyMaxSingularityUpgrades(state)) {
        saveState(state);
        ctx.renderAll();
      }
    });
  }

  return { render, refresh, updateDilationInPlace };
}
