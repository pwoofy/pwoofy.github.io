import { D } from '../bignum.js';
import { CHARSET, MAX_LENGTH, MUTATOR_CHARGES_BY_RARITY, SYNTH_TIERS, TRIALS } from '../data.js';
import {
  buyMaxSynths,
  checkActiveTrialCompletion,
  checkMilestones,
  evaluateRoll,
  exitTrial,
  getEntropyBoost,
  getEntropyPerSec,
  getMutatorChargeMult,
  getMutatorDiscountFactor,
  getMutatorPayoutMult,
  getSynthCost,
  getSynthTickCost,
  getSynthTickMult,
  getSynthTierMult,
  isItemAutoOn,
  randomChar,
  setCategoryAuto,
  startTrial,
  toggleItemAuto
} from '../engine.js';
import { formatMult, formatNum } from '../format.js';
import { saveState } from '../save.js';

export function initMechanics(ctx) {
  let mutatorSort = 'recent';
  let mutatorChars = [];
  let mutatorSelected = -1;
  let mutatorSwapSource = -1;
  let mutatorEdits = 0;
  let mutatorBaseCost = D(10000);

  const el = {
    mutatorCharges: document.getElementById('mutator-charges'),
    mutatorSortBtn: document.getElementById('mutator-sort-btn'),
    mutatorPicker: document.getElementById('mutator-picker'),
    mutatorSlots: document.getElementById('mutator-slots'),
    mutNudgeDown: document.getElementById('mut-nudge-down'),
    mutNudgeUp: document.getElementById('mut-nudge-up'),
    mutFlipCase: document.getElementById('mut-flip-case'),
    mutRerollSlot: document.getElementById('mut-reroll-slot'),
    mutSwapBtn: document.getElementById('mut-swap-btn'),
    mutatorEditCost: document.getElementById('mutator-edit-cost'),
    mutSubmitBtn: document.getElementById('mut-submit-btn'),
    mutatorPreview: document.getElementById('mutator-preview'),
    synthEntropy: document.getElementById('synth-entropy'),
    synthEps: document.getElementById('synth-eps'),
    synthBoost: document.getElementById('synth-boost'),
    synthTickCost: document.getElementById('synth-tick-cost'),
    synthTickAutoBtn: document.getElementById('synth-tick-auto-btn'),
    synthTickBtn: document.getElementById('synth-tick-btn'),
    toggleAllSynthAutoBtn: document.getElementById('toggle-all-synth-auto'),
    buyMaxSynthBtn: document.getElementById('buy-max-synth-btn'),
    synthList: document.getElementById('synth-list'),
    trialsCount: document.getElementById('trials-count'),
    exitTrialBtn: document.getElementById('exit-trial-btn'),
    trialsList: document.getElementById('trials-list')
  };

  function getEditCost() {
    const state = ctx.getState();
    const raw = D(mutatorBaseCost).mul(D(1.85).pow(mutatorEdits)).mul(getMutatorDiscountFactor(state)).floor();
    return raw.lt(1000) ? D(1000) : raw;
  }

  function renderMutatorPicker(fromAutoRoll = false) {
    if (fromAutoRoll && el.mutatorPicker.matches(':hover')) return;
    const state = ctx.getState();
    el.mutatorSortBtn.textContent = `sort: ${mutatorSort}`;
    el.mutatorPicker.innerHTML = '';

    if (state.activeTrial === 't_no_filters') {
      el.mutatorPicker.innerHTML = '<div class="dim">mutator is disabled during Pure Chaos trial.</div>';
      return;
    }

    if (state.history.length === 0) {
      el.mutatorPicker.innerHTML = '<div class="dim">no recent rolls to pick from yet.</div>';
      return;
    }

    const list = state.history.slice();
    if (mutatorSort === 'highest') list.sort((a, b) => D(b.pts).cmp(D(a.pts)));

    for (const entry of list) {
      const btn = document.createElement('button');
      btn.className = 'mut-pick-btn';
      btn.textContent = `${entry.str} (+${formatNum(entry.pts)})`;
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        mutatorChars = entry.str.split('');
        mutatorSelected = 0;
        mutatorSwapSource = -1;
        mutatorEdits = 0;
        const quarter = D(entry.pts).mul(0.25).floor();
        mutatorBaseCost = quarter.lt(10000) ? D(10000) : quarter;
        renderMutator();
      });
      el.mutatorPicker.appendChild(btn);
    }
  }

  function renderMutator() {
    const state = ctx.getState();
    el.mutatorCharges.textContent = formatNum(state.mutationCharges || 0);
    renderMutatorPicker();
    el.mutatorSlots.innerHTML = '';

    if (state.activeTrial === 't_no_filters' || mutatorChars.length === 0) {
      el.mutatorSlots.innerHTML = '<div class="dim">pick any of your past 50 rolls above to load it into the mutator.</div>';
      el.mutatorEditCost.textContent = 'edit cost: --';
      el.mutSubmitBtn.textContent = 'cash in (+0)';
      el.mutSubmitBtn.disabled = true;
      el.mutNudgeDown.disabled = true;
      el.mutNudgeUp.disabled = true;
      el.mutFlipCase.disabled = true;
      el.mutRerollSlot.disabled = true;
      el.mutSwapBtn.disabled = true;
      el.mutSwapBtn.classList.remove('active-toggle');
      el.mutatorPreview.innerHTML = '<div class="dim">live rule preview appears here.</div>';
      return;
    }

    mutatorChars.forEach((ch, idx) => {
      const btn = document.createElement('button');
      btn.className = 'mut-char';
      if (idx === mutatorSelected) btn.classList.add('selected');
      if (idx === mutatorSwapSource) btn.classList.add('swap-source');
      btn.textContent = ch;
      btn.addEventListener('click', () => {
        if (mutatorSwapSource !== -1) {
          if (mutatorSwapSource === idx) {
            mutatorSwapSource = -1;
            renderMutator();
            return;
          }
          const cost = getEditCost();
          if (D(state.points).lt(cost)) return;
          state.points = D(state.points).sub(cost);
          const tmp = mutatorChars[mutatorSwapSource];
          mutatorChars[mutatorSwapSource] = mutatorChars[idx];
          mutatorChars[idx] = tmp;
          mutatorEdits += 1;
          mutatorSwapSource = -1;
          mutatorSelected = idx;
          saveState(state);
          ctx.renderHeader();
          renderMutator();
          return;
        }
        mutatorSelected = idx;
        renderMutator();
      });
      el.mutatorSlots.appendChild(btn);
    });

    const editCost = getEditCost();
    const canEdit = mutatorSelected >= 0 && state.points >= editCost;
    const selChar = mutatorSelected >= 0 ? mutatorChars[mutatorSelected] : '';
    const isLetter = /[a-zA-Z]/.test(selChar);

    el.mutatorEditCost.textContent = `edit cost: ${formatNum(editCost)} pts (edits: ${mutatorEdits})`;
    el.mutNudgeDown.disabled = !canEdit;
    el.mutNudgeUp.disabled = !canEdit;
    el.mutFlipCase.disabled = !canEdit || !isLetter;
    el.mutRerollSlot.disabled = !canEdit;
    el.mutSwapBtn.disabled = !canEdit;
    el.mutSwapBtn.classList.toggle('active-toggle', mutatorSwapSource !== -1);

    const str = mutatorChars.join('');
    const noneCount = MAX_LENGTH - str.length;
    const bonusMult = getMutatorPayoutMult(state, mutatorEdits);
    const preview = evaluateRoll({ activeString: str, noneCount }, state, { allowCrit: false, bonusMult });
    const topRarity = preview.matches.length > 0 ? preview.matches[0].rarity : 'common';
    const chargeGain = Math.round((MUTATOR_CHARGES_BY_RARITY[topRarity] || 0) * getMutatorChargeMult(state));

    el.mutSubmitBtn.textContent = `cash in (+${formatNum(preview.totalEarned)} pts, +${chargeGain} chg)`;
    el.mutSubmitBtn.disabled = preview.matches.length === 0;

    el.mutatorPreview.innerHTML = '';
    if (preview.matches.length === 0) {
      el.mutatorPreview.innerHTML = '<div class="dim">no rules matched.</div>';
    } else {
      for (const m of preview.matches) {
        const row = document.createElement('div');
        row.className = `match-row rarity-${m.rarity}`;
        row.innerHTML = `<span>${m.name}</span><span>+${formatNum(m.earned)}</span>`;
        el.mutatorPreview.appendChild(row);
      }
    }
  }

  function renderSynths() {
    const state = ctx.getState();
    const hasAuto = Boolean(state.autobuyers && state.autobuyers.autoSynths);
    if (el.toggleAllSynthAutoBtn) {
      const keys = [...SYNTH_TIERS.map((t) => `synth:${t.id}`), 'synth:tick'];
      const anyOn = keys.some((k) => isItemAutoOn(state, k));
      el.toggleAllSynthAutoBtn.classList.toggle('hidden', !hasAuto);
      el.toggleAllSynthAutoBtn.textContent = anyOn ? 'auto: all off' : 'auto: all on';
    }
    el.synthList.innerHTML = '';

    for (const t of SYNTH_TIERS) {
      const bought = state.synthBought[t.id] || 0;
      const cost = getSynthCost(t.id, bought);
      const mult = getSynthTierMult(state, t.id);
      const autoKey = `synth:${t.id}`;
      const autoOn = isItemAutoOn(state, autoKey);

      const row = document.createElement('div');
      row.className = 'list-row';
      row.innerHTML = `
        <div class="list-row-info">
          <span class="list-row-title synth-text">${t.name} <span class="dim" data-synth-amt="${t.id}">(${formatNum(state.synths[t.id] || 0)})</span></span>
          <span class="list-row-sub">produces ${t.produces} // mult: <span data-synth-mult="${t.id}">×${formatMult(mult)}</span></span>
        </div>
        <div class="list-row-right">
          <span class="cost-label" data-synth-cost="${t.id}">${formatNum(cost)} pts</span>
          ${hasAuto ? `<button class="auto-mini-btn ${autoOn ? 'auto-on' : ''}">auto: ${autoOn ? 'on' : 'off'}</button>` : ''}
          <button class="buy-btn" data-synth-buy="${t.id}" ${D(state.points).gte(cost) ? '' : 'disabled'}>buy</button>
        </div>
      `;

      const autoBtn = row.querySelector('.auto-mini-btn');
      if (autoBtn) {
        autoBtn.addEventListener('click', () => {
          toggleItemAuto(state, autoKey);
          saveState(state);
          renderSynths();
        });
      }

      row.querySelector('.buy-btn').addEventListener('click', () => {
        const currBought = state.synthBought[t.id] || 0;
        const currCost = getSynthCost(t.id, currBought);
        if (D(state.points).lt(currCost)) return;
        state.points = D(state.points).sub(currCost);
        state.synthBought[t.id] = currBought + 1;
        state.synths[t.id] = D(state.synths[t.id] || 0).add(1);
        saveState(state);
        ctx.renderHeader();
        renderSynths();
        ctx.refreshAffordability();
      });

      el.synthList.appendChild(row);
    }
    updateSynthsInPlace();
  }

  function updateSynthsInPlace() {
    const state = ctx.getState();
    if ((state.prestigeUpgrades.synthesizers || 0) <= 0) return;
    el.synthEntropy.textContent = formatNum(state.entropy || 0);
    el.synthEps.textContent = `(+${formatNum(getEntropyPerSec(state))}/s)`;
    el.synthBoost.textContent = `×${formatMult(getEntropyBoost(state))}`;

    const tickCost = getSynthTickCost(state.synthTickLevel || 0);
    el.synthTickCost.textContent = `${formatNum(tickCost)} entropy`;
    el.synthTickBtn.textContent = `tickspeed (×${formatMult(getSynthTickMult(state))})`;
    el.synthTickBtn.disabled = D(state.entropy || 0).lt(tickCost) || state.activeTrial === 't_no_synths';

    if (el.synthTickAutoBtn) {
      const hasAuto = Boolean(state.autobuyers && state.autobuyers.autoSynths);
      const tickAutoOn = isItemAutoOn(state, 'synth:tick');
      el.synthTickAutoBtn.classList.toggle('hidden', !hasAuto);
      el.synthTickAutoBtn.classList.toggle('auto-on', tickAutoOn);
      el.synthTickAutoBtn.textContent = `auto: ${tickAutoOn ? 'on' : 'off'}`;
    }

    for (const t of SYNTH_TIERS) {
      const amtEl = el.synthList.querySelector(`[data-synth-amt="${t.id}"]`);
      const multEl = el.synthList.querySelector(`[data-synth-mult="${t.id}"]`);
      const costEl = el.synthList.querySelector(`[data-synth-cost="${t.id}"]`);
      const btnEl = el.synthList.querySelector(`[data-synth-buy="${t.id}"]`);
      const cost = getSynthCost(t.id, state.synthBought[t.id] || 0);
      if (amtEl) amtEl.textContent = `(${formatNum(state.synths[t.id] || 0)})`;
      if (multEl) multEl.textContent = `×${formatMult(getSynthTierMult(state, t.id))}`;
      if (costEl) costEl.textContent = `${formatNum(cost)} pts`;
      if (btnEl) btnEl.disabled = D(state.points).lt(cost) || state.activeTrial === 't_no_synths';
    }
  }

  function renderTrials() {
    const state = ctx.getState();
    el.trialsCount.textContent = `${state.completedTrials.length}/${TRIALS.length}`;
    el.exitTrialBtn.classList.toggle('hidden', !state.activeTrial);
    el.trialsList.innerHTML = '';

    for (const t of TRIALS) {
      const isDone = state.completedTrials.includes(t.id);
      const isActive = state.activeTrial === t.id;

      const card = document.createElement('div');
      card.className = `trial-card${isActive ? ' active-trial' : ''}${isDone ? ' done-trial' : ''}`;
      card.innerHTML = `
        <div>
          <div class="list-row-title ap-text">${t.name} ${isDone ? '[DONE]' : ''}</div>
          <div class="list-row-sub">${t.desc}</div>
          <div class="list-row-sub" style="margin-top:4px;">goal: <strong>${formatNum(t.goal)} pts</strong></div>
          <div class="list-row-sub synth-text">reward: ${t.rewardText}</div>
        </div>
        <div class="trial-card-footer">
          <span class="dim">${isActive ? 'in progress' : isDone ? 'completed' : 'ready'}</span>
          <button class="buy-btn" ${isActive ? 'disabled' : ''}>${isActive ? 'active' : isDone ? 'replay' : 'enter'}</button>
        </div>
      `;

      card.querySelector('.buy-btn').addEventListener('click', () => {
        if (isActive) return;
        startTrial(state, t.id);
        saveState(state);
        ctx.renderAll();
      });

      el.trialsList.appendChild(card);
    }
  }

  function applyNudge(delta) {
    const state = ctx.getState();
    if (mutatorSelected < 0) return;
    const cost = getEditCost();
    if (D(state.points).lt(cost)) return;
    const idx = CHARSET.indexOf(mutatorChars[mutatorSelected]);
    if (idx === -1) return;
    state.points = D(state.points).sub(cost);
    mutatorChars[mutatorSelected] = CHARSET[(idx + delta + CHARSET.length) % CHARSET.length];
    mutatorEdits += 1;
    saveState(state);
    ctx.renderHeader();
    renderMutator();
  }

  el.mutatorSortBtn.addEventListener('click', () => {
    mutatorSort = mutatorSort === 'recent' ? 'highest' : 'recent';
    renderMutatorPicker();
  });

  el.mutNudgeDown.addEventListener('click', () => applyNudge(-1));
  el.mutNudgeUp.addEventListener('click', () => applyNudge(1));

  el.mutFlipCase.addEventListener('click', () => {
    const state = ctx.getState();
    if (mutatorSelected < 0) return;
    const ch = mutatorChars[mutatorSelected];
    if (!/[a-zA-Z]/.test(ch)) return;
    const cost = getEditCost();
    if (D(state.points).lt(cost)) return;
    state.points = D(state.points).sub(cost);
    mutatorChars[mutatorSelected] = ch === ch.toUpperCase() ? ch.toLowerCase() : ch.toUpperCase();
    mutatorEdits += 1;
    saveState(state);
    ctx.renderHeader();
    renderMutator();
  });

  el.mutRerollSlot.addEventListener('click', () => {
    const state = ctx.getState();
    if (mutatorSelected < 0) return;
    const cost = getEditCost();
    if (D(state.points).lt(cost)) return;
    state.points = D(state.points).sub(cost);
    mutatorChars[mutatorSelected] = randomChar(state);
    mutatorEdits += 1;
    saveState(state);
    ctx.renderHeader();
    renderMutator();
  });

  el.mutSwapBtn.addEventListener('click', () => {
    if (mutatorSelected < 0) return;
    mutatorSwapSource = mutatorSwapSource === -1 ? mutatorSelected : -1;
    renderMutator();
  });

  el.mutSubmitBtn.addEventListener('click', () => {
    const state = ctx.getState();
    if (mutatorChars.length === 0 || state.activeTrial === 't_no_filters') return;
    const str = mutatorChars.join('');
    const noneCount = MAX_LENGTH - str.length;
    const bonusMult = getMutatorPayoutMult(state, mutatorEdits);
    const res = evaluateRoll({ activeString: str, noneCount }, state, { allowCrit: false, bonusMult });
    if (res.matches.length === 0) return;

    const topRarity = res.matches[0].rarity;
    const chargeGain = Math.round((MUTATOR_CHARGES_BY_RARITY[topRarity] || 0) * getMutatorChargeMult(state));
    state.points = D(state.points).add(res.totalEarned);
    state.pointsThisRebirth = D(state.pointsThisRebirth || 0).add(res.totalEarned);
    state.totalPointsEarned = D(state.totalPointsEarned).add(res.totalEarned);
    state.mutationCharges = (state.mutationCharges || 0) + chargeGain;

    for (const m of res.matches) {
      state.ruleHits[m.id] = (state.ruleHits[m.id] || 0) + 1;
      state.ruleExamples[m.id] = str;
    }

    checkMilestones(state);
    checkActiveTrialCompletion(state);
    ctx.playRollChime(res.matches);
    resetMutatorState();
    saveState(state);
    ctx.renderAll();
  });

  el.synthTickBtn.addEventListener('click', () => {
    const state = ctx.getState();
    const cost = getSynthTickCost(state.synthTickLevel || 0);
    if (D(state.entropy || 0).lt(cost) || state.activeTrial === 't_no_synths') return;
    state.entropy = D(state.entropy || 0).sub(cost);
    state.synthTickLevel = (state.synthTickLevel || 0) + 1;
    saveState(state);
    updateSynthsInPlace();
  });

  if (el.synthTickAutoBtn) {
    el.synthTickAutoBtn.addEventListener('click', () => {
      const state = ctx.getState();
      toggleItemAuto(state, 'synth:tick');
      saveState(state);
      updateSynthsInPlace();
    });
  }

  if (el.buyMaxSynthBtn) {
    el.buyMaxSynthBtn.addEventListener('click', () => {
      const state = ctx.getState();
      if (buyMaxSynths(state)) {
        saveState(state);
        ctx.renderAll();
      }
    });
  }

  if (el.toggleAllSynthAutoBtn) {
    el.toggleAllSynthAutoBtn.addEventListener('click', () => {
      const state = ctx.getState();
      const keys = [...SYNTH_TIERS.map((t) => `synth:${t.id}`), 'synth:tick'];
      const anyOn = keys.some((k) => isItemAutoOn(state, k));
      setCategoryAuto(state, keys, !anyOn);
      saveState(state);
      renderSynths();
    });
  }

  el.exitTrialBtn.addEventListener('click', () => {
    const state = ctx.getState();
    exitTrial(state, false);
    saveState(state);
    ctx.renderAll();
  });

  function resetMutatorState() {
    mutatorChars = [];
    mutatorSelected = -1;
    mutatorSwapSource = -1;
    mutatorEdits = 0;
  }

  function hasActiveMutatorString() {
    return mutatorChars.length > 0;
  }

  return {
    renderMutator,
    renderMutatorPicker,
    renderSynths,
    updateSynthsInPlace,
    renderTrials,
    resetMutatorState,
    hasActiveMutatorString
  };
}
