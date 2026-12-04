import { D } from '../bignum.js';
import { REASCENSION_AP_REQ, REASCENSION_CB_REQ, REASCENSION_UPGRADES } from '../data.js';
import {
  buyMaxReAscensionUpgrades,
  ensureCompilerSpecs,
  getPendingRAP,
  getReAscensionUpgradeCost,
  performReAscension,
  rerollCompilerSpecs
} from '../engine.js';
import { formatNum } from '../format.js';
import { saveState } from '../save.js';

export function initReAscension(ctx) {
  const pendingRap = document.getElementById('pending-rap');
  const rapReqStatus = document.getElementById('rap-req-status');
  const reascendBtn = document.getElementById('reascend-btn');
  const buyMaxBtn = document.getElementById('buy-max-rap-btn');
  const upgradesList = document.getElementById('reascension-upgrades-list');
  const cbDisplay = document.getElementById('compiler-bytes');
  const rerollSpecsBtn = document.getElementById('compiler-reroll-btn');
  const specsGrid = document.getElementById('compiler-specs-grid');

  function refresh() {
    const state = ctx.getState();
    const pending = getPendingRAP(state);
    pendingRap.textContent = `${formatNum(pending)} R:AP`;
    if (state.totalReAscensions === 0) {
      rapReqStatus.textContent = `(first R:AP requires ${formatNum(REASCENSION_AP_REQ)} AP — current: ${formatNum(state.ascensionPoints)})`;
    } else {
      rapReqStatus.textContent = `(subsequent R:AP requires ${formatNum(REASCENSION_CB_REQ)}+ CB — current: ${formatNum(state.compiledBytes)} CB)`;
    }
    reascendBtn.disabled = pending.lte(0);
  }

  function renderCompiler() {
    const state = ctx.getState();
    cbDisplay.textContent = formatNum(state.compiledBytes || 0);
    if (state.totalReAscensions <= 0) {
      specsGrid.innerHTML = '<div class="dim">complete your first re:ascension to boot the compiler.</div>';
      return;
    }

    ensureCompilerSpecs(state);
    specsGrid.innerHTML = '';

    for (const spec of state.compilerSpecs) {
      const card = document.createElement('div');
      card.className = 'spec-card';
      const conds = spec.labels.map((l) => `<li>${l}</li>`).join('');
      card.innerHTML = `
        <div class="spec-card-top">
          <span class="rap-text">target spec</span>
          <span class="synth-text">+${formatNum(spec.reward)} CB</span>
        </div>
        <ul class="spec-conds">${conds}</ul>
      `;
      specsGrid.appendChild(card);
    }
  }

  function render() {
    const state = ctx.getState();
    refresh();
    renderCompiler();

    upgradesList.innerHTML = '';
    if (state.totalReAscensions <= 0) {
      upgradesList.innerHTML = '<div class="dim">complete your first re:ascension to unlock R:AP upgrades and the compiler.</div>';
      return;
    }

    for (const upg of REASCENSION_UPGRADES) {
      const level = state.reAscensionUpgrades[upg.id] || 0;
      const isMax = level >= upg.maxLevel;
      const cost = getReAscensionUpgradeCost(upg.id, level);
      const canAfford = !isMax && D(state.reAscensionPoints).gte(cost);

      const row = document.createElement('div');
      row.className = 'list-row';
      row.innerHTML = `
        <div class="list-row-info">
          <span class="list-row-title rap-text">${upg.name} <span class="dim">(${level}/${upg.maxLevel})</span></span>
          <span class="list-row-sub">${upg.desc}</span>
        </div>
        <div class="list-row-right">
          <span class="cost-label rap-text">${isMax ? 'maxed' : `${formatNum(cost)} R:AP`}</span>
          <button class="buy-btn" ${canAfford ? '' : 'disabled'}>${isMax ? 'max' : 'buy'}</button>
        </div>
      `;

      row.querySelector('.buy-btn').addEventListener('click', () => {
        if (D(state.reAscensionPoints).lt(cost) || isMax) return;
        state.reAscensionPoints = D(state.reAscensionPoints).sub(cost);
        state.reAscensionUpgrades[upg.id] = level + 1;
        ensureCompilerSpecs(state);
        saveState(state);
        ctx.renderAll();
      });

      upgradesList.appendChild(row);
    }
  }

  reascendBtn.addEventListener('click', () => {
    const state = ctx.getState();
    const pending = getPendingRAP(state);
    if (pending.lte(0)) return;
    if (!confirm(`re:ascend for +${formatNum(pending)} R:AP? this resets AP, compiled bytes, and lower layers.`)) return;
    if (performReAscension(state)) {
      ctx.resetStageDisplay('re:ascension complete. compiler online.');
      saveState(state);
      ctx.renderAll();
    }
  });

  buyMaxBtn.addEventListener('click', () => {
    const state = ctx.getState();
    if (buyMaxReAscensionUpgrades(state)) {
      ensureCompilerSpecs(state);
      saveState(state);
      ctx.renderAll();
    }
  });

  rerollSpecsBtn.addEventListener('click', () => {
    const state = ctx.getState();
    if (state.totalReAscensions <= 0) return;
    rerollCompilerSpecs(state);
    saveState(state);
    renderCompiler();
  });

  return { render, refresh, renderCompiler };
}
