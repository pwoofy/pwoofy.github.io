import { D } from '../bignum.js';
import {
  CHART_SLOTS,
  CONSTELLATIONS,
  HELIX_UPGRADES,
  PROMOTE_COSTS,
  SF_UPGRADES,
  STAR_RARITIES,
  STAR_TYPES,
  forgeGeneStar,
  getActiveConstellations,
  getHelixUpgradeCost,
  getPendingHelix,
  getSfUpgradeCost,
  getStarChartBonuses,
  getStarForgeCost,
  getStarValue,
  isGeneratorUnlocked,
  isHelixUnlocked,
  performHelixReset,
  promoteStarInInventory,
  tickStarFragments
} from '../engine.js';
import { formatNum } from '../format.js';
import { saveState } from '../save.js';

export function initHelix(ctx) {
  const el = {
    hxDisplay: document.getElementById('helix-hx-display'),
    sfHeaderWrap: document.getElementById('helix-sf-header-wrap'),
    sfDisplay: document.getElementById('helix-sf-display'),
    forgeSubtabBtn: document.getElementById('helix-forge-subtab-btn'),
    subtabChart: document.getElementById('helix-subtab-chart'),
    subtabForge: document.getElementById('helix-subtab-forge'),
    bonusesBar: document.getElementById('helix-bonuses-bar'),
    chartGrid: document.getElementById('helix-chart-grid'),
    forgeBtn: document.getElementById('helix-forge-btn'),
    forge5Btn: document.getElementById('helix-forge5-btn'),
    promoteBtn: document.getElementById('helix-promote-btn'),
    clearInvBtn: document.getElementById('helix-clear-inv-btn'),
    invList: document.getElementById('helix-star-inv'),
    invCount: document.getElementById('helix-inv-count'),
    resetBtn: document.getElementById('helix-reset-btn'),
    resetGain: document.getElementById('helix-reset-gain'),
    upgradesList: document.getElementById('helix-upgrades-list'),
    forgeSfDisplay: document.getElementById('helix-forge-sf-display'),
    constellationsList: document.getElementById('helix-constellations-list'),
    sfUpgradesList: document.getElementById('helix-sf-upgrades-list')
  };

  let selectedInvIdx = -1;
  let activeSubtab = 'chart';
  let sfUiAccum = 0;

  function starInfo(star) {
    const t = STAR_TYPES.find((x) => x.id === star.type) || STAR_TYPES[0];
    const r = STAR_RARITIES.find((x) => x.id === star.rarity) || STAR_RARITIES[0];
    return { t, r };
  }

  function fmtMult(d) {
    return d.lt(1000) ? d.toNumber().toFixed(2) : formatNum(d);
  }

  function render() {
    const state = ctx.getState();
    if (!isHelixUnlocked(state)) return;

    if (!Array.isArray(state.starChart) || state.starChart.length !== CHART_SLOTS) {
      state.starChart = Array(CHART_SLOTS).fill(null);
    }
    if (!Array.isArray(state.starInventory)) {
      state.starInventory = [];
    }

    const genUnlocked = isGeneratorUnlocked(state);
    if (el.hxDisplay) el.hxDisplay.textContent = formatNum(state.helix || 0);
    if (el.sfHeaderWrap) el.sfHeaderWrap.classList.toggle('hidden', !genUnlocked);
    if (el.sfDisplay) el.sfDisplay.textContent = formatNum(state.starFragments || 0);
    if (el.forgeSubtabBtn) el.forgeSubtabBtn.classList.toggle('hidden', !genUnlocked);
    if (!genUnlocked && activeSubtab === 'forge') activeSubtab = 'chart';

    if (el.subtabChart) el.subtabChart.classList.toggle('hidden', activeSubtab !== 'chart');
    if (el.subtabForge) el.subtabForge.classList.toggle('hidden', activeSubtab !== 'forge');
    document.querySelectorAll('[data-helix-subtab]').forEach((b) => {
      b.classList.toggle('active', b.dataset.helixSubtab === activeSubtab);
    });

    // Live bonuses
    const bonuses = getStarChartBonuses(state);
    if (el.bonusesBar) {
      const sfPart = genUnlocked
        ? `<span>SF/s: <strong style="color:#38bdf8;">+${fmtMult(bonuses.sfPerSec)}/s</strong></span>`
        : '';
      el.bonusesBar.innerHTML = `
        <span>R1 Score: <strong class="reinc-text">×${fmtMult(bonuses.scoreMult)}</strong></span>
        <span>Soul: <strong style="color:#facc15;">×${fmtMult(bonuses.soulMult)}</strong></span>
        <span>Phantasm: <strong style="color:#c084fc;">×${fmtMult(bonuses.phantasmMult)}</strong></span>
        ${sfPart}
      `;
    }

    // 5x5 Star Chart Grid
    if (el.chartGrid) {
      el.chartGrid.innerHTML = '';
      for (let i = 0; i < CHART_SLOTS; i++) {
        const star = state.starChart[i];
        const cell = document.createElement('button');
        cell.className = 'star-chart-cell';
        if (star) {
          const { t, r } = starInfo(star);
          const val = getStarValue(star, state);
          cell.style.borderColor = r.color;
          cell.style.color = t.color;
          const valStr = star.type === 'nova'
            ? `+${Math.round(val * 100)}%`
            : star.type === 'generator'
              ? `+${val.toFixed(1)}/s`
              : `+${val.toFixed(2)}x`;
          cell.innerHTML = `
            <span class="star-sym">${t.symbol}</span>
            <span class="star-val">${valStr}</span>
          `;
          cell.title = `${r.label} ${t.name} (${t.desc}) — click to unequip`;
        } else {
          cell.innerHTML = '<span class="dim">·</span>';
          cell.title = selectedInvIdx >= 0 ? 'Click to place selected star' : 'Empty slot';
        }
        cell.addEventListener('click', () => {
          if (selectedInvIdx >= 0 && state.starInventory[selectedInvIdx]) {
            const incoming = state.starInventory.splice(selectedInvIdx, 1)[0];
            if (state.starChart[i]) {
              state.starInventory.push(state.starChart[i]);
            }
            state.starChart[i] = incoming;
            selectedInvIdx = -1;
          } else if (state.starChart[i]) {
            if (state.starInventory.length < 24) {
              state.starInventory.push(state.starChart[i]);
              state.starChart[i] = null;
            }
          }
          saveState(state);
          render();
        });
        el.chartGrid.appendChild(cell);
      }
    }

    // Forge buttons
    const fCost = getStarForgeCost(state);
    const canForge = D(state.helix || 0).gte(fCost) && state.starInventory.length < 24;
    if (el.forgeBtn) {
      el.forgeBtn.disabled = !canForge;
      el.forgeBtn.textContent = `forge star (${fCost} HX)`;
    }
    if (el.forge5Btn) {
      el.forge5Btn.disabled = D(state.helix || 0).lt(fCost * 5) || state.starInventory.length >= 24;
      el.forge5Btn.textContent = `forge ×5 (${fCost * 5} HX)`;
    }

    // Promote button (when Generator / SF unlocked)
    if (el.promoteBtn) {
      el.promoteBtn.classList.toggle('hidden', !genUnlocked);
      const selStar = selectedInvIdx >= 0 ? state.starInventory[selectedInvIdx] : null;
      const pCost = selStar ? PROMOTE_COSTS[selStar.rarity] : null;
      if (selStar && pCost) {
        el.promoteBtn.disabled = D(state.starFragments || 0).lt(pCost);
        el.promoteBtn.textContent = `promote star (${pCost} SF)`;
      } else {
        el.promoteBtn.disabled = true;
        el.promoteBtn.textContent = selStar ? 'max rarity' : 'select star to promote';
      }
    }

    if (el.invCount) el.invCount.textContent = `${state.starInventory.length}/24`;

    // Inventory
    if (el.invList) {
      el.invList.innerHTML = '';
      if (state.starInventory.length === 0) {
        el.invList.innerHTML = '<div class="dim" style="font-size:0.78rem;">No stars in inventory. Forge Gene Stars above, then click a star and click any slot on the 5×5 Star Chart!</div>';
      } else {
        state.starInventory.forEach((star, idx) => {
          const { t, r } = starInfo(star);
          const val = getStarValue(star, state);
          const item = document.createElement('button');
          item.className = `star-inv-item${idx === selectedInvIdx ? ' selected' : ''}`;
          item.style.borderColor = r.color;
          const vLabel = star.type === 'nova'
            ? `+${Math.round(val * 100)}% adj`
            : star.type === 'generator'
              ? `+${val.toFixed(1)} SF/s`
              : `+${val.toFixed(2)}x`;
          item.innerHTML = `
            <span style="color:${t.color};font-weight:bold;">${t.symbol}</span>
            <span style="color:${r.color};">${r.label}</span>
            <span>${t.name}</span>
            <span class="dim">${vLabel}</span>
          `;
          item.addEventListener('click', () => {
            selectedInvIdx = selectedInvIdx === idx ? -1 : idx;
            render();
          });
          el.invList.appendChild(item);
        });
      }
    }

    // Helix Reset
    const pending = getPendingHelix(state);
    if (el.resetGain) el.resetGain.textContent = `+${formatNum(pending)} HX`;
    if (el.resetBtn) el.resetBtn.disabled = pending.lte(0);

    // Helix Upgrades
    if (el.upgradesList) {
      el.upgradesList.innerHTML = '';
      for (const upg of HELIX_UPGRADES) {
        const level = state.helixUpgrades?.[upg.id] || 0;
        const isMax = level >= upg.maxLevel;
        const cost = getHelixUpgradeCost(upg.id, level);
        const canAfford = !isMax && D(state.helix || 0).gte(cost);

        const card = document.createElement('div');
        card.className = 'fw-upg-card';
        card.innerHTML = `
          <div class="fw-upg-info">
            <span class="fw-upg-title helix-text">${upg.name} <span class="dim">(${level}/${upg.maxLevel})</span></span>
            <span class="fw-upg-desc">${upg.desc}</span>
          </div>
          <div class="fw-upg-right">
            <span class="cost-label helix-text">${isMax ? 'maxed' : `${formatNum(cost)} HX`}</span>
            <button class="buy-btn" ${canAfford ? '' : 'disabled'}>${isMax ? 'max' : 'buy'}</button>
          </div>
        `;
        card.querySelector('.buy-btn').addEventListener('click', () => {
          if (isMax || D(state.helix || 0).lt(cost)) return;
          state.helix = D(state.helix || 0).sub(cost);
          if (!state.helixUpgrades) state.helixUpgrades = {};
          state.helixUpgrades[upg.id] = level + 1;
          saveState(state);
          render();
          ctx.renderHeader();
        });
        el.upgradesList.appendChild(card);
      }
    }

    // Star Forge sub-tab (Constellations + SF Upgrades)
    if (genUnlocked) {
      if (el.forgeSfDisplay) {
        el.forgeSfDisplay.textContent = `${formatNum(state.starFragments || 0)} SF (+${fmtMult(bonuses.sfPerSec)}/s)`;
      }
      const activeConst = getActiveConstellations(state);
      if (el.constellationsList) {
        el.constellationsList.innerHTML = '';
        for (const c of CONSTELLATIONS) {
          const owned = (state.constellations || []).includes(c.id);
          const isActive = activeConst.includes(c.id);
          const canAfford = !owned && D(state.starFragments || 0).gte(c.cost);

          const card = document.createElement('div');
          card.className = 'fw-upg-card';
          card.style.borderColor = isActive ? '#4ade80' : owned ? '#38bdf8' : '';
          card.innerHTML = `
            <div class="fw-upg-info">
              <span class="fw-upg-title" style="color:#38bdf8;">${c.name} ${owned ? (isActive ? '<span class="helix-text">[ACTIVE]</span>' : '<span class="dim">[pattern missing]</span>') : ''}</span>
              <span class="fw-upg-desc">${c.desc}</span>
            </div>
            <div class="fw-upg-right">
              <span class="cost-label" style="color:#38bdf8;">${owned ? 'unlocked' : `${formatNum(c.cost)} SF`}</span>
              <button class="buy-btn" ${canAfford ? '' : 'disabled'}>${owned ? 'owned' : 'unlock'}</button>
            </div>
          `;
          card.querySelector('.buy-btn').addEventListener('click', () => {
            if (owned || D(state.starFragments || 0).lt(c.cost)) return;
            state.starFragments = D(state.starFragments || 0).sub(c.cost);
            if (!Array.isArray(state.constellations)) state.constellations = [];
            state.constellations.push(c.id);
            saveState(state);
            render();
          });
          el.constellationsList.appendChild(card);
        }
      }

      if (el.sfUpgradesList) {
        el.sfUpgradesList.innerHTML = '';
        for (const upg of SF_UPGRADES) {
          const level = state.sfUpgrades?.[upg.id] || 0;
          const isMax = level >= upg.maxLevel;
          const cost = getSfUpgradeCost(upg.id, level);
          const canAfford = !isMax && D(state.starFragments || 0).gte(cost);

          const card = document.createElement('div');
          card.className = 'fw-upg-card';
          card.innerHTML = `
            <div class="fw-upg-info">
              <span class="fw-upg-title" style="color:#38bdf8;">${upg.name} <span class="dim">(${level}/${upg.maxLevel})</span></span>
              <span class="fw-upg-desc">${upg.desc}</span>
            </div>
            <div class="fw-upg-right">
              <span class="cost-label" style="color:#38bdf8;">${isMax ? 'maxed' : `${formatNum(cost)} SF`}</span>
              <button class="buy-btn" ${canAfford ? '' : 'disabled'}>${isMax ? 'max' : 'buy'}</button>
            </div>
          `;
          card.querySelector('.buy-btn').addEventListener('click', () => {
            if (isMax || D(state.starFragments || 0).lt(cost)) return;
            state.starFragments = D(state.starFragments || 0).sub(cost);
            if (!state.sfUpgrades) state.sfUpgrades = {};
            state.sfUpgrades[upg.id] = level + 1;
            if (upg.id === 'instantRollR1') state.instantEnabled = true;
            if (upg.id === 'r1Autoplay') state.r1AutoplayEnabled = true;
            saveState(state);
            render();
            ctx.renderHeader();
          });
          el.sfUpgradesList.appendChild(card);
        }
      }
    }
  }

  function tick(dtSec) {
    const state = ctx.getState();
    if (!tickStarFragments(state, dtSec)) return;
    sfUiAccum += dtSec;
    if (sfUiAccum >= 0.25) {
      sfUiAccum = 0;
      if (el.sfDisplay) el.sfDisplay.textContent = formatNum(state.starFragments || 0);
      if (el.forgeSfDisplay) {
        const bonuses = getStarChartBonuses(state);
        el.forgeSfDisplay.textContent = `${formatNum(state.starFragments || 0)} SF (+${fmtMult(bonuses.sfPerSec)}/s)`;
      }
    }
  }

  document.querySelectorAll('[data-helix-subtab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeSubtab = btn.dataset.helixSubtab;
      render();
    });
  });

  if (el.forgeBtn) {
    el.forgeBtn.addEventListener('click', () => {
      const state = ctx.getState();
      if (forgeGeneStar(state)) {
        saveState(state);
        render();
        ctx.renderHeader();
      }
    });
  }

  if (el.forge5Btn) {
    el.forge5Btn.addEventListener('click', () => {
      const state = ctx.getState();
      let forged = false;
      for (let i = 0; i < 5; i++) {
        if (forgeGeneStar(state)) forged = true;
      }
      if (forged) {
        saveState(state);
        render();
        ctx.renderHeader();
      }
    });
  }

  if (el.promoteBtn) {
    el.promoteBtn.addEventListener('click', () => {
      const state = ctx.getState();
      if (promoteStarInInventory(state, selectedInvIdx)) {
        saveState(state);
        render();
      }
    });
  }

  if (el.clearInvBtn) {
    el.clearInvBtn.addEventListener('click', () => {
      const state = ctx.getState();
      if (!state.starInventory || state.starInventory.length === 0) return;
      const refund = state.starInventory.length * 3;
      state.starInventory = [];
      selectedInvIdx = -1;
      state.helix = D(state.helix || 0).add(refund);
      saveState(state);
      render();
      ctx.renderHeader();
    });
  }

  if (el.resetBtn) {
    el.resetBtn.addEventListener('click', () => {
      const state = ctx.getState();
      const pending = getPendingHelix(state);
      if (pending.lte(0)) return;
      if (!confirm(`Perform Helix Reset for +${formatNum(pending)} HX? Resets Ante, Soul, Jokers, Enchants, and Phantasm.`)) return;
      performHelixReset(state);
      saveState(state);
      ctx.renderAll();
    });
  }

  return { render, tick };
}
