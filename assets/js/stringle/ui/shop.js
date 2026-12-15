import { D } from '../bignum.js';
import { AUTOBUYERS, MUTATOR_UPGRADES, RULES, UPGRADES } from '../data.js';
import {
  buyMaxMutatorUpgrades,
  buyMaxRollUpgrades,
  getMutatorUpgradeCost,
  getOverclockCost,
  getUpgradeCost,
  isOverclockActive,
  isItemAutoOn,
  setCategoryAuto,
  toggleItemAuto
} from '../engine.js';
import { formatNum } from '../format.js';
import { saveState } from '../save.js';

export function initShop(ctx) {
  const overclockTimer = document.getElementById('overclock-timer');
  const overclockCost = document.getElementById('overclock-cost');
  const overclockBtn = document.getElementById('overclock-btn');
  const buyMaxRollBtn = document.getElementById('buy-max-roll-btn');
  const buyMaxMutBtn = document.getElementById('buy-max-mut-btn');
  const toggleAllRollAutoBtn = document.getElementById('toggle-all-roll-auto');
  const toggleAllMutAutoBtn = document.getElementById('toggle-all-mut-auto');
  const upgradesList = document.getElementById('upgrades-list');
  const mutatorUpgradesList = document.getElementById('mutator-upgrades-list');
  const automationList = document.getElementById('automation-list');
  const tabCatalog = document.getElementById('tab-catalog');

    function renderUpgrades() {
    const state = ctx.getState();
    const hasRollAuto = Boolean(state.autobuyers && state.autobuyers.autoRollUpg);
    if (toggleAllRollAutoBtn) {
      const rollKeys = UPGRADES.map((u) => `roll:${u.id}`);
      const anyRollOn = rollKeys.some((k) => isItemAutoOn(state, k));
      toggleAllRollAutoBtn.classList.toggle('hidden', !hasRollAuto);
      toggleAllRollAutoBtn.textContent = anyRollOn ? 'auto: all off' : 'auto: all on';
    }
    upgradesList.innerHTML = '';
    const hasInstant = (state.rebirthUpgrades?.instantReveal || 0) > 0;
    for (const upg of UPGRADES) {
      const level = state.upgrades[upg.id] || 0;
      const isMax = level >= upg.maxLevel;
      const isObsolete = hasInstant && upg.id === 'revealSpeed';
      const cost = getUpgradeCost(upg.id, level);
      const canAfford = !isMax && !isObsolete && D(state.points).gte(cost);
      const autoKey = `roll:${upg.id}`;
      const autoOn = isItemAutoOn(state, autoKey);

      const row = document.createElement('div');
      row.className = 'list-row';
      row.innerHTML = `
        <div class="list-row-info">
          <span class="list-row-title">${upg.name} <span class="dim">(${level}/${upg.maxLevel})</span></span>
          <span class="list-row-sub">${upg.desc}</span>
        </div>
        <div class="list-row-right">
          <span class="cost-label">${isObsolete ? 'instant roll active' : isMax ? 'maxed' : `${formatNum(cost)} pts`}</span>
          ${hasRollAuto && !isObsolete ? `<button class="auto-mini-btn ${autoOn ? 'auto-on' : ''}">auto: ${autoOn ? 'on' : 'off'}</button>` : ''}
          <button class="buy-btn" data-upg-id="${upg.id}" ${canAfford ? '' : 'disabled'}>${isObsolete ? 'n/a' : isMax ? 'max' : 'buy'}</button>
        </div>
      `;

      const autoBtn = row.querySelector('.auto-mini-btn');
      if (autoBtn) {
        autoBtn.addEventListener('click', () => {
          toggleItemAuto(state, autoKey);
          saveState(state);
          renderUpgrades();
        });
      }

      row.querySelector('.buy-btn').addEventListener('click', () => {
        if (D(state.points).lt(cost) || isMax || isObsolete) return;
        state.points = D(state.points).sub(cost);
        state.upgrades[upg.id] = level + 1;
        if (upg.id === 'autoRoll') state.autoEnabled = true;
        saveState(state);
        ctx.renderAll();
      });

      upgradesList.appendChild(row);
    }

    const hasMutAuto = Boolean(state.autobuyers && state.autobuyers.autoMutUpg);
    if (toggleAllMutAutoBtn) {
      const mutKeys = MUTATOR_UPGRADES.map((u) => `mut:${u.id}`);
      const anyMutOn = mutKeys.some((k) => isItemAutoOn(state, k));
      toggleAllMutAutoBtn.classList.toggle('hidden', !hasMutAuto);
      toggleAllMutAutoBtn.textContent = anyMutOn ? 'auto: all off' : 'auto: all on';
    }
    mutatorUpgradesList.innerHTML = '';
    for (const upg of MUTATOR_UPGRADES) {
      const level = state.mutatorUpgrades[upg.id] || 0;
      const isMax = level >= upg.maxLevel;
      const cost = getMutatorUpgradeCost(upg.id, level);
      const canAfford = !isMax && D(state.points).gte(cost);
      const autoKey = `mut:${upg.id}`;
      const autoOn = isItemAutoOn(state, autoKey);

      const row = document.createElement('div');
      row.className = 'list-row';
      row.innerHTML = `
        <div class="list-row-info">
          <span class="list-row-title pp-text">${upg.name} <span class="dim">(${level}/${upg.maxLevel})</span></span>
          <span class="list-row-sub">${upg.desc}</span>
        </div>
        <div class="list-row-right">
          <span class="cost-label">${isMax ? 'maxed' : `${formatNum(cost)} pts`}</span>
          ${hasMutAuto ? `<button class="auto-mini-btn ${autoOn ? 'auto-on' : ''}">auto: ${autoOn ? 'on' : 'off'}</button>` : ''}
          <button class="buy-btn" data-mut-upg-id="${upg.id}" ${canAfford ? '' : 'disabled'}>${isMax ? 'max' : 'buy'}</button>
        </div>
      `;

      const autoBtn = row.querySelector('.auto-mini-btn');
      if (autoBtn) {
        autoBtn.addEventListener('click', () => {
          toggleItemAuto(state, autoKey);
          saveState(state);
          renderUpgrades();
        });
      }

      row.querySelector('.buy-btn').addEventListener('click', () => {
        if (D(state.points).lt(cost) || isMax) return;
        state.points = D(state.points).sub(cost);
        state.mutatorUpgrades[upg.id] = level + 1;
        saveState(state);
        ctx.renderAll();
      });

      mutatorUpgradesList.appendChild(row);
    }

    refreshAffordability();
  }


    function renderAutomation() {
    const state = ctx.getState();
    automationList.innerHTML = '';

    const visible = AUTOBUYERS.filter((ab) => {
      if (ab.reqLayer === 'rebirth') return state.totalRebirths > 0 || state.rebirthPoints > 0;
      if (ab.reqLayer === 'prestige') return state.totalPrestiges > 0 || state.prestigePoints > 0;
      if (ab.reqLayer === 'ascension') return state.totalAscensions > 0 || state.ascensionPoints > 0;
      if (ab.reqLayer === 'reascension') return state.totalReAscensions > 0 || state.reAscensionPoints > 0;
      return true;
    });

    if (visible.length === 0) {
      automationList.innerHTML = '<div class="dim">rebirth to unlock automation upgrades.</div>';
      return;
    }

    for (const ab of visible) {
      const owned = Boolean(state.autobuyers[ab.id]);
      const enabled = state.autobuyerEnabled[ab.id] !== false;
      const canAfford =
        D(state.rebirthPoints).gte(ab.rpCost || 0) &&
        D(state.prestigePoints).gte(ab.ppCost || 0) &&
        D(state.ascensionPoints).gte(ab.apCost || 0) &&
        D(state.reAscensionPoints).gte(ab.rapCost || 0);

      const costParts = [];
      if (ab.rpCost) costParts.push(`<span class="rp-text">${formatNum(ab.rpCost)} RP</span>`);
      if (ab.ppCost) costParts.push(`<span class="pp-text">${formatNum(ab.ppCost)} PP</span>`);
      if (ab.apCost) costParts.push(`<span class="ap-text">${formatNum(ab.apCost)} AP</span>`);
      if (ab.rapCost) costParts.push(`<span class="rap-text">${formatNum(ab.rapCost)} R:AP</span>`);

      const btnLabel = owned
        ? (ab.isRuleAuto ? (enabled ? 'auto: on' : 'auto: off') : 'unlocked')
        : 'unlock';
      const btnDisabled = owned ? !ab.isRuleAuto : !canAfford;

      const row = document.createElement('div');
      row.className = 'list-row';
      row.innerHTML = `
        <div class="list-row-info">
          <span class="list-row-title">${ab.name}</span>
          <span class="list-row-sub">${ab.desc}</span>
        </div>
        <div class="list-row-right">
          ${owned ? '' : `<span class="cost-label">${costParts.join(' + ')}</span>`}
          <button class="buy-btn" ${btnDisabled ? 'disabled' : ''}>${btnLabel}</button>
        </div>
      `;

      row.querySelector('.buy-btn').addEventListener('click', () => {
        if (owned) {
          if (!ab.isRuleAuto) return;
          state.autobuyerEnabled[ab.id] = !enabled;
          saveState(state);
          renderAutomation();
          return;
        }
        if (!canAfford) return;
        state.rebirthPoints = D(state.rebirthPoints).sub(ab.rpCost || 0);
        state.prestigePoints = D(state.prestigePoints).sub(ab.ppCost || 0);
        state.ascensionPoints = D(state.ascensionPoints).sub(ab.apCost || 0);
        state.reAscensionPoints = D(state.reAscensionPoints).sub(ab.rapCost || 0);
        state.autobuyers[ab.id] = true;
        state.autobuyerEnabled[ab.id] = true;
        saveState(state);
        ctx.renderAll();
      });

      automationList.appendChild(row);
    }
  }


  function renderCatalog() {
    const state = ctx.getState();
    tabCatalog.innerHTML = '';
    const available = RULES.filter((r) => {
      if (state.unlockedRules.includes(r.id)) return false;
      if (r.requires && !state.unlockedRules.includes(r.requires)) return false;
      if (r.requiresRebirth && state.totalRebirths <= 0) return false;
      if (r.requiresPrestige && state.totalPrestiges <= 0) return false;
      if (r.requiresAscension && (state.ascensionUpgrades.ascendedRules || 0) <= 0) return false;
      if (r.requiresReAscension && (state.totalReAscensions || 0) <= 0) return false;
      if (r.requiresTranscendence && (state.totalTranscendences || 0) <= 0) return false;
      if (r.requiresSingularity && (state.totalSingularities || 0) <= 0) return false;
      if (r.requiresIgnition && (state.totalIgnitions || 0) <= 0) return false;
      if (r.requiresCrystallize && (state.totalCrystallizations || 0) <= 0) return false;
      return true;
    });

    if (available.length === 0) {
      tabCatalog.innerHTML = '<div class="dim">nothing left to buy right now.</div>';
      return;
    }

    for (const rule of available) {
      const ptsCost = rule.cost || 0;
      const rpCost = rule.rpCost || 0;
      const ppCost = rule.ppCost || 0;
      const apCost = rule.apCost || 0;
      const rapCost = rule.rapCost || 0;
      const tpCost = rule.tpCost || 0;
      const spCost = rule.spCost || 0;
      const scCost = rule.scCost || 0;
      const csCost = rule.csCost || 0;
      const canAfford =
        D(state.points).gte(ptsCost) &&
        D(state.rebirthPoints).gte(rpCost) &&
        D(state.prestigePoints).gte(ppCost) &&
        D(state.ascensionPoints).gte(apCost) &&
        D(state.reAscensionPoints || 0).gte(rapCost) &&
        D(state.transcendencePoints || 0).gte(tpCost) &&
        D(state.singularityPoints || 0).gte(spCost) &&
        D(state.stellarCores || 0).gte(scCost) &&
        D(state.crystalPoints || 0).gte(csCost);

      const costParts = [];
      if (csCost > 0) costParts.push(`<span class="cp-text">${formatNum(csCost)} CS</span>`);
      if (scCost > 0) costParts.push(`<span class="sc-text">${formatNum(scCost)} SC</span>`);
      if (spCost > 0) costParts.push(`<span class="sp-text">${formatNum(spCost)} SP</span>`);
      if (tpCost > 0) costParts.push(`<span class="tp-text">${formatNum(tpCost)} TP</span>`);
      if (rapCost > 0) costParts.push(`<span class="rap-text">${formatNum(rapCost)} R:AP</span>`);
      if (apCost > 0) costParts.push(`<span class="ap-text">${formatNum(apCost)} AP</span>`);
      if (ppCost > 0) costParts.push(`<span class="pp-text">${formatNum(ppCost)} PP</span>`);
      if (rpCost > 0) costParts.push(`<span class="rp-text">${formatNum(rpCost)} RP</span>`);
      if (ptsCost > 0) costParts.push(`${formatNum(ptsCost)} pts`);

      const row = document.createElement('div');
      row.className = 'list-row';
      row.innerHTML = `
        <div class="list-row-info">
          <span class="list-row-title rarity-${rule.rarity}" style="background:none;border:none;box-shadow:none;padding:0;">${rule.name} <span class="dim">(+${formatNum(rule.points)} base)</span></span>
          <span class="list-row-sub">${rule.desc}</span>
        </div>
        <div class="list-row-right">
          <span class="cost-label">${costParts.join(' + ')}</span>
          <button class="buy-btn" data-rule-id="${rule.id}" ${canAfford ? '' : 'disabled'}>unlock</button>
        </div>
      `;

      row.querySelector('.buy-btn').addEventListener('click', () => {
        if (
          D(state.points).lt(ptsCost) || D(state.rebirthPoints).lt(rpCost) ||
          D(state.prestigePoints).lt(ppCost) || D(state.ascensionPoints).lt(apCost) ||
          D(state.reAscensionPoints || 0).lt(rapCost) || D(state.transcendencePoints || 0).lt(tpCost) ||
          D(state.singularityPoints || 0).lt(spCost) || D(state.stellarCores || 0).lt(scCost) ||
          D(state.crystalPoints || 0).lt(csCost)
        ) return;
        state.points = D(state.points).sub(ptsCost);
        state.rebirthPoints = D(state.rebirthPoints).sub(rpCost);
        state.prestigePoints = D(state.prestigePoints).sub(ppCost);
        state.ascensionPoints = D(state.ascensionPoints).sub(apCost);
        if (rapCost > 0) state.reAscensionPoints = D(state.reAscensionPoints).sub(rapCost);
        if (tpCost > 0) state.transcendencePoints = D(state.transcendencePoints).sub(tpCost);
        if (spCost > 0) state.singularityPoints = D(state.singularityPoints).sub(spCost);
        if (scCost > 0) state.stellarCores = D(state.stellarCores).sub(scCost);
        if (csCost > 0) state.crystalPoints = D(state.crystalPoints).sub(csCost);
        state.unlockedRules.push(rule.id);
        saveState(state);
        ctx.renderAll();
      });

      tabCatalog.appendChild(row);
    }
  }

  function refreshAffordability() {
    const state = ctx.getState();
    const ocCost = getOverclockCost(state);
    const ocActive = isOverclockActive(state);
    overclockCost.textContent = `${formatNum(ocCost)} pts`;
    overclockBtn.disabled = ocActive || D(state.points).lt(ocCost);
    overclockBtn.textContent = ocActive ? 'active' : 'activate';

    const hasInstant = (state.rebirthUpgrades?.instantReveal || 0) > 0;
    upgradesList.querySelectorAll('[data-upg-id]').forEach((btn) => {
      const id = btn.dataset.upgId;
      const upg = UPGRADES.find((u) => u.id === id);
      const level = state.upgrades[id] || 0;
      btn.disabled = (hasInstant && id === 'revealSpeed') || level >= upg.maxLevel || D(state.points).lt(getUpgradeCost(id, level));
    });

    mutatorUpgradesList.querySelectorAll('[data-mut-upg-id]').forEach((btn) => {
      const id = btn.dataset.mutUpgId;
      const upg = MUTATOR_UPGRADES.find((u) => u.id === id);
      const level = state.mutatorUpgrades[id] || 0;
      btn.disabled = level >= upg.maxLevel || D(state.points).lt(getMutatorUpgradeCost(id, level));
    });

    tabCatalog.querySelectorAll('[data-rule-id]').forEach((btn) => {
      const rule = RULES.find((r) => r.id === btn.dataset.ruleId);
      if (!rule) return;
      btn.disabled =
        D(state.points).lt(rule.cost || 0) ||
        D(state.rebirthPoints).lt(rule.rpCost || 0) ||
        D(state.prestigePoints).lt(rule.ppCost || 0) ||
        D(state.ascensionPoints).lt(rule.apCost || 0) ||
        D(state.reAscensionPoints || 0).lt(rule.rapCost || 0) ||
        D(state.transcendencePoints || 0).lt(rule.tpCost || 0) ||
        D(state.singularityPoints || 0).lt(rule.spCost || 0) ||
        D(state.stellarCores || 0).lt(rule.scCost || 0) ||
        D(state.crystalPoints || 0).lt(rule.csCost || 0);
    });
  }

  function updateOverclockTimer(now) {
    const state = ctx.getState();
    if (isOverclockActive(state)) {
      const left = Math.ceil((state.overclockUntil - now) / 1000);
      overclockTimer.textContent = `[${left}s]`;
    } else if (overclockTimer.textContent !== '') {
      overclockTimer.textContent = '';
      ctx.refreshAffordability();
      ctx.renderStats();
    }
  }

  overclockBtn.addEventListener('click', () => {
    const state = ctx.getState();
    const cost = getOverclockCost(state);
    if (isOverclockActive(state) || D(state.points).lt(cost)) return;
    state.points = D(state.points).sub(cost);
    state.overclockCount = (state.overclockCount || 0) + 1;
    state.overclockUntil = Date.now() + 30000;
    saveState(state);
    ctx.renderHeader();
    ctx.renderStats();
    ctx.refreshAffordability();
  });

  buyMaxRollBtn.addEventListener('click', () => {
    const state = ctx.getState();
    if (buyMaxRollUpgrades(state)) {
      saveState(state);
      ctx.renderAll();
    }
  });

  buyMaxMutBtn.addEventListener('click', () => {
    const state = ctx.getState();
    if (buyMaxMutatorUpgrades(state)) {
      saveState(state);
      ctx.renderAll();
    }
  });

  if (toggleAllRollAutoBtn) {
    toggleAllRollAutoBtn.addEventListener('click', () => {
      const state = ctx.getState();
      const keys = UPGRADES.map((u) => `roll:${u.id}`);
      const anyOn = keys.some((k) => isItemAutoOn(state, k));
      setCategoryAuto(state, keys, !anyOn);
      saveState(state);
      renderUpgrades();
    });
  }

  if (toggleAllMutAutoBtn) {
    toggleAllMutAutoBtn.addEventListener('click', () => {
      const state = ctx.getState();
      const keys = MUTATOR_UPGRADES.map((u) => `mut:${u.id}`);
      const anyOn = keys.some((k) => isItemAutoOn(state, k));
      setCategoryAuto(state, keys, !anyOn);
      saveState(state);
      renderUpgrades();
    });
  }

  return { renderUpgrades, renderAutomation, renderCatalog, refreshAffordability, updateOverclockTimer };
}
