import { D } from '../bignum.js';
import { DEFEAT_HIM_COST, LOOM_THREADS, TRANSCENDENCE_UPGRADES } from '../data.js';
import {
  buyMaxTranscendenceUpgrades,
  getLoomMaxThreads,
  getPendingTP,
  getTranscendenceUpgradeCost,
  hasLoomThread,
  performTranscendence,
  toggleLoomThread
} from '../engine.js';
import { formatNum } from '../format.js';
import { saveState } from '../save.js';

export function initTranscendence(ctx) {
  const pendingTp = document.getElementById('pending-tp');
  const tpReqStatus = document.getElementById('tp-req-status');
  const transcendBtn = document.getElementById('transcend-btn');
  const buyMaxBtn = document.getElementById('buy-max-tp-btn');
  const upgradesList = document.getElementById('transcendence-upgrades-list');
  const loomCount = document.getElementById('loom-thread-count');
  const loomList = document.getElementById('loom-threads-list');

  function refresh() {
    const state = ctx.getState();
    const pending = getPendingTP(state);
    pendingTp.textContent = `${formatNum(pending)} TP`;
    if ((state.totalTranscendences || 0) === 0) {
      tpReqStatus.textContent = state.architectDefeated
        ? '(the Architect has fallen — ready to Transcend)'
        : '(defeat Stage 1,001 to unlock Transcendence)';
    } else {
      tpReqStatus.textContent = `(requires ${formatNum(DEFEAT_HIM_COST)}+ MC — current: ${formatNum(state.matrixCores || 0)} MC)`;
    }
    transcendBtn.disabled = pending.lte(0);
  }

  function renderLoom() {
    const state = ctx.getState();
    const maxThreads = getLoomMaxThreads(state);
    const activeCount = (state.activeLoomThreads || []).length;
    loomCount.textContent = `${activeCount}/${maxThreads}`;
    loomList.innerHTML = '';

    if ((state.totalTranscendences || 0) <= 0) {
      loomList.innerHTML = '<div class="dim">complete your first Transcendence to weave Reality Threads.</div>';
      return;
    }

    for (const t of LOOM_THREADS) {
      const active = hasLoomThread(state, t.id);
      const canEnable = active || activeCount < maxThreads;
      const card = document.createElement('div');
      card.className = `trial-card${active ? ' active-trial' : ''}`;
      card.innerHTML = `
        <div>
          <div class="list-row-title tp-text">${t.name} ${active ? '[WOVEN]' : ''}</div>
          <div class="list-row-sub">${t.desc}</div>
        </div>
        <div class="trial-card-footer">
          <span class="dim">${active ? 'active' : 'inactive'}</span>
          <button class="buy-btn" ${canEnable ? '' : 'disabled'}>${active ? 'unweave' : 'weave'}</button>
        </div>
      `;
      card.querySelector('.buy-btn').addEventListener('click', () => {
        if (toggleLoomThread(state, t.id)) {
          saveState(state);
          ctx.renderAll();
        }
      });
      loomList.appendChild(card);
    }
  }

  function render() {
    const state = ctx.getState();
    refresh();
    renderLoom();

    upgradesList.innerHTML = '';
    if ((state.totalTranscendences || 0) <= 0) {
      upgradesList.innerHTML = '<div class="dim">complete your first Transcendence to unlock Transcendence upgrades and The Loom.</div>';
      return;
    }

    for (const upg of TRANSCENDENCE_UPGRADES) {
      const level = state.transcendenceUpgrades?.[upg.id] || 0;
      const isMax = level >= upg.maxLevel;
      const cost = getTranscendenceUpgradeCost(upg.id, level);
      const canAfford = !isMax && D(state.transcendencePoints || 0).gte(cost);

      const row = document.createElement('div');
      row.className = 'list-row';
      row.innerHTML = `
        <div class="list-row-info">
          <span class="list-row-title tp-text">${upg.name} <span class="dim">(${level}/${upg.maxLevel})</span></span>
          <span class="list-row-sub">${upg.desc}</span>
        </div>
        <div class="list-row-right">
          <span class="cost-label tp-text">${isMax ? 'maxed' : `${formatNum(cost)} TP`}</span>
          <button class="buy-btn" ${canAfford ? '' : 'disabled'}>${isMax ? 'max' : 'buy'}</button>
        </div>
      `;

      row.querySelector('.buy-btn').addEventListener('click', () => {
        if (D(state.transcendencePoints || 0).lt(cost) || isMax) return;
        state.transcendencePoints = D(state.transcendencePoints).sub(cost);
        state.transcendenceUpgrades[upg.id] = level + 1;
        saveState(state);
        ctx.renderAll();
      });

      upgradesList.appendChild(row);
    }
  }

  transcendBtn.addEventListener('click', () => {
    const state = ctx.getState();
    const pending = getPendingTP(state);
    if (pending.lte(0)) return;
    if (!confirm(`Transcend for +${formatNum(pending)} TP? This resets EVERYTHING before Transcendence.`)) return;
    if (performTranscendence(state)) {
      ctx.resetStageDisplay('Transcendence complete. The Loom awaits.');
      saveState(state);
      ctx.renderAll();
    }
  });

  if (buyMaxBtn) {
    buyMaxBtn.addEventListener('click', () => {
      const state = ctx.getState();
      if (buyMaxTranscendenceUpgrades(state)) {
        saveState(state);
        ctx.renderAll();
      }
    });
  }

  return { render, refresh, renderLoom };
}
