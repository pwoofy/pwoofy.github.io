import { D } from '../bignum.js';
import {
  ASTRAL_MILESTONES,
  EVENT_HORIZONS,
  NEBULA_UPGRADES,
  feedBlackHoleHx,
  feedBlackHoleSf,
  feedBlackHoleStars,
  getBlackHoleBonuses,
  getNebulaUpgradeCost,
  getPendingNebula,
  hasAstralMilestone,
  hasHorizon,
  isNebulaUnlocked,
  performNebulaReset
} from '../engine.js';
import { formatNum } from '../format.js';
import { saveState } from '../save.js';

export function initNebula(ctx) {
  const el = {
    resetGain: document.getElementById('nebula-reset-gain'),
    resetBtn: document.getElementById('nebula-reset-btn'),
    totalDisplay: document.getElementById('nebula-total-display'),
    milestonesList: document.getElementById('astral-milestones-list'),
    upgradesList: document.getElementById('nebula-upgrades-list'),
    bhPanel: document.getElementById('black-hole-panel'),
    bhMass: document.getElementById('bh-mass-display'),
    bhBonuses: document.getElementById('bh-bonuses-display'),
    bhFeedHx: document.getElementById('bh-feed-hx-btn'),
    bhFeedSf: document.getElementById('bh-feed-sf-btn'),
    bhFeedStars: document.getElementById('bh-feed-stars-btn'),
    bhHorizons: document.getElementById('bh-horizons-list')
  };

  function render() {
    const state = ctx.getState();
    if (!isNebulaUnlocked(state)) return;

    const pending = getPendingNebula(state);
    if (el.resetGain) el.resetGain.textContent = `+${formatNum(pending)} NB`;
    if (el.resetBtn) el.resetBtn.disabled = pending.lte(0);
    if (el.totalDisplay) el.totalDisplay.textContent = formatNum(state.totalNebulaEarned || 0);

    if (el.milestonesList) {
      el.milestonesList.innerHTML = '';
      for (const m of ASTRAL_MILESTONES) {
        const unlocked = hasAstralMilestone(state, m.req);
        const row = document.createElement('div');
        row.className = 'fw-upg-card';
        row.style.borderColor = unlocked ? '#a855f7' : '';
        row.innerHTML = `
          <div class="fw-upg-info">
            <span class="fw-upg-title" style="color:${unlocked ? '#c084fc' : '#888'};">${m.title} ${unlocked ? '<span class="helix-text">[UNLOCKED]</span>' : ''}</span>
            <span class="fw-upg-desc">${m.desc}</span>
          </div>
        `;
        el.milestonesList.appendChild(row);
      }
    }

    // Black Hole (unlocked at Astral Lv.4 / 100 NB)
    const bhUnlocked = hasAstralMilestone(state, 100);
    if (el.bhPanel) {
      el.bhPanel.classList.toggle('hidden', !bhUnlocked);
      if (bhUnlocked) {
        const bh = getBlackHoleBonuses(state);
        const fmt = (d) => (d.lt(1000) ? d.toNumber().toFixed(2) : formatNum(d));
        if (el.bhMass) el.bhMass.textContent = formatNum(state.blackHoleMass || 0);
        if (el.bhBonuses) {
          el.bhBonuses.innerHTML = `NB: <strong style="color:#c084fc;">×${fmt(bh.nbMult)}</strong> | SF/s: <strong style="color:#38bdf8;">×${fmt(bh.sfMult)}</strong> | Score: <strong class="reinc-text">×${fmt(bh.scoreMult)}</strong>`;
        }
        if (el.bhFeedHx) el.bhFeedHx.disabled = D(state.helix || 0).lt(10);
        if (el.bhFeedSf) el.bhFeedSf.disabled = D(state.starFragments || 0).lt(1000);
        if (el.bhFeedStars) el.bhFeedStars.disabled = !Array.isArray(state.starInventory) || state.starInventory.length === 0;
        if (el.bhHorizons) {
          el.bhHorizons.innerHTML = '';
          for (const h of EVENT_HORIZONS) {
            const unlocked = hasHorizon(state, h.req);
            const row = document.createElement('div');
            row.className = 'fw-upg-card';
            row.style.borderColor = unlocked ? '#f43f5e' : '';
            row.innerHTML = `
              <div class="fw-upg-info">
                <span class="fw-upg-title" style="color:${unlocked ? '#fb7185' : '#888'};">${h.title} ${unlocked ? '<span class="helix-text">[ACTIVE]</span>' : ''}</span>
                <span class="fw-upg-desc">${h.desc}</span>
              </div>
            `;
            el.bhHorizons.appendChild(row);
          }
        }
      }
    }

    if (el.upgradesList) {
      el.upgradesList.innerHTML = '';
      for (const upg of NEBULA_UPGRADES) {
        const level = state.nebulaUpgrades?.[upg.id] || 0;
        const isMax = level >= upg.maxLevel;
        const cost = getNebulaUpgradeCost(upg.id, level);
        const canAfford = !isMax && D(state.nebula || 0).gte(cost);

        const card = document.createElement('div');
        card.className = 'fw-upg-card';
        card.innerHTML = `
          <div class="fw-upg-info">
            <span class="fw-upg-title" style="color:#c084fc;">${upg.name} <span class="dim">(${level}/${upg.maxLevel})</span></span>
            <span class="fw-upg-desc">${upg.desc}</span>
          </div>
          <div class="fw-upg-right">
            <span class="cost-label" style="color:#c084fc;">${isMax ? 'maxed' : `${formatNum(cost)} NB`}</span>
            <button class="buy-btn" ${canAfford ? '' : 'disabled'}>${isMax ? 'max' : 'buy'}</button>
          </div>
        `;
        card.querySelector('.buy-btn').addEventListener('click', () => {
          if (isMax || D(state.nebula || 0).lt(cost)) return;
          state.nebula = D(state.nebula || 0).sub(cost);
          if (!state.nebulaUpgrades) state.nebulaUpgrades = {};
          state.nebulaUpgrades[upg.id] = level + 1;
          saveState(state);
          render();
          ctx.renderAll();
        });
        el.upgradesList.appendChild(card);
      }
    }
  }

  if (el.resetBtn) {
    el.resetBtn.addEventListener('click', () => {
      const state = ctx.getState();
      const pending = getPendingNebula(state);
      if (pending.lte(0)) return;
      if (!confirm(`Perform Nebula Reset for +${formatNum(pending)} NB? Resets R1 run, Helix, Star Chart, and Star Fragments.`)) return;
      performNebulaReset(state);
      saveState(state);
      ctx.renderAll();
    });
  }

  if (el.bhFeedHx) {
    el.bhFeedHx.addEventListener('click', () => {
      const state = ctx.getState();
      if (feedBlackHoleHx(state).gt(0)) {
        saveState(state);
        ctx.renderAll();
      }
    });
  }
  if (el.bhFeedSf) {
    el.bhFeedSf.addEventListener('click', () => {
      const state = ctx.getState();
      if (feedBlackHoleSf(state).gt(0)) {
        saveState(state);
        ctx.renderAll();
      }
    });
  }
  if (el.bhFeedStars) {
    el.bhFeedStars.addEventListener('click', () => {
      const state = ctx.getState();
      if (feedBlackHoleStars(state).gt(0)) {
        saveState(state);
        ctx.renderAll();
      }
    });
  }

  return { render };
}
