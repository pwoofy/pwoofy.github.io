import { D } from '../bignum.js';
import { RESEARCH_UPGRADES } from '../data.js';
import {
  checkContract,
  ensureContract,
  getFluxCbMult,
  getFluxFirewallExp,
  getFluxFirewallMult,
  getPipelineMaxSlots,
  getResearchUpgradeCost,
  getUnlockedOperators,
  rerollContract,
  runPipeline,
  submitPipelineContract
} from '../engine.js';
import { formatMult, formatNum } from '../format.js';
import { saveState } from '../save.js';

export function initResearch(ctx) {
  let inputStr = '';
  let selectedOps = [];
  let pickerPool = [];

  const el = {
    fluxDisplay: document.getElementById('res-flux-display'),
    streakDisplay: document.getElementById('res-streak-display'),
    boostDisplay: document.getElementById('res-boost-display'),
    contractLabel: document.getElementById('res-contract-label'),
    rerollBtn: document.getElementById('res-reroll-btn'),
    picker: document.getElementById('res-picker'),
    slots: document.getElementById('res-op-slots'),
    inputView: document.getElementById('res-input-view'),
    outputView: document.getElementById('res-output-view'),
    submitBtn: document.getElementById('res-submit-btn'),
    upgradesList: document.getElementById('res-upgrades-list')
  };

  function render() {
    const state = ctx.getState();
    const contract = ensureContract(state);
    const maxSlots = getPipelineMaxSlots(state);
    const unlockedOps = getUnlockedOperators(state);

    while (selectedOps.length < maxSlots) selectedOps.push('');
    if (selectedOps.length > maxSlots) selectedOps.length = maxSlots;

    el.fluxDisplay.textContent = formatNum(state.flux || 0);
    el.streakDisplay.textContent = formatNum(state.pipelineStreak || 0);
    el.boostDisplay.textContent = `FW ^${getFluxFirewallExp(state).toFixed(3)} | RC ×${formatMult(getFluxFirewallMult(state))} | CB/R:AP ×${formatMult(getFluxCbMult(state))}`;
    el.contractLabel.textContent = contract.label;
    el.rerollBtn.textContent = (state.researchUpgrades?.streakShield || 0) > 0 ? 'reroll (shielded)' : 'reroll (resets streak)';

    el.picker.innerHTML = '';
    if (pickerPool.length === 0 && state.history.length > 0) {
      pickerPool = state.history.slice(0, 12).map((h) => h.str);
    }
    if (pickerPool.length === 0) {
      el.picker.innerHTML = '<span class="dim">roll some strings first.</span>';
    } else {
      for (const str of pickerPool) {
        const btn = document.createElement('button');
        btn.className = `mut-pick-btn${inputStr === str ? ' active-toggle' : ''}`;
        btn.textContent = str;
        btn.addEventListener('click', () => {
          inputStr = str;
          render();
        });
        el.picker.appendChild(btn);
      }
      const refreshBtn = document.createElement('button');
      refreshBtn.className = 'mini-btn';
      refreshBtn.textContent = 'refresh pool';
      refreshBtn.addEventListener('click', () => {
        pickerPool = state.history.slice(0, 12).map((h) => h.str);
        render();
      });
      el.picker.appendChild(refreshBtn);
    }

    el.slots.innerHTML = '';
    for (let i = 0; i < maxSlots; i++) {
      const sel = document.createElement('select');
      sel.className = 'res-op-select';
      sel.innerHTML = '<option value="">-- none --</option>' +
        unlockedOps.map((o) => `<option value="${o.id}" ${selectedOps[i] === o.id ? 'selected' : ''}>${o.name}</option>`).join('');
      sel.addEventListener('change', (e) => {
        selectedOps[i] = e.target.value;
        render();
      });
      el.slots.appendChild(sel);
    }

    const output = runPipeline(inputStr, selectedOps);
    const valid = inputStr.length > 0 && checkContract(state, output);
    el.inputView.textContent = inputStr || '(pick a roll above)';
    el.outputView.textContent = output || '--';
    el.outputView.classList.toggle('synth-text', valid);
    el.submitBtn.disabled = !valid;

    el.upgradesList.innerHTML = '';
    for (const upg of RESEARCH_UPGRADES) {
      const level = state.researchUpgrades?.[upg.id] || 0;
      const isMax = level >= upg.maxLevel;
      const cost = getResearchUpgradeCost(upg.id, level);
      const canAfford = !isMax && D(state.flux || 0).gte(cost);

      const card = document.createElement('div');
      card.className = 'fw-upg-card';
      card.innerHTML = `
        <div class="fw-upg-info">
          <span class="fw-upg-title synth-text">${upg.name} <span class="dim">(${level}/${upg.maxLevel})</span></span>
          <span class="fw-upg-desc">${upg.desc}</span>
        </div>
        <div class="fw-upg-right">
          <span class="cost-label synth-text">${isMax ? 'maxed' : `${formatNum(cost)} flux`}</span>
          <button class="buy-btn" ${canAfford ? '' : 'disabled'}>${isMax ? 'max' : 'buy'}</button>
        </div>
      `;
      card.querySelector('.buy-btn').addEventListener('click', () => {
        if (D(state.flux || 0).lt(cost) || isMax) return;
        state.flux = D(state.flux || 0).sub(cost);
        state.researchUpgrades[upg.id] = level + 1;
        saveState(state);
        render();
      });
      el.upgradesList.appendChild(card);
    }
  }

  el.submitBtn.addEventListener('click', () => {
    const state = ctx.getState();
    const output = runPipeline(inputStr, selectedOps);
    const reward = submitPipelineContract(state, output);
    if (reward.gt(0)) {
      inputStr = '';
      pickerPool = state.history.slice(0, 12).map((h) => h.str);
      saveState(state);
      render();
      ctx.renderHeader();
    }
  });

  el.rerollBtn.addEventListener('click', () => {
    const state = ctx.getState();
    rerollContract(state);
    saveState(state);
    render();
  });

  return { render };
}
