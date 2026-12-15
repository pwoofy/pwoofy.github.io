import { D } from '../bignum.js';
import { MILESTONES } from '../data.js';
import {
  checkMilestones,
  getActiveCharset,
  getAPMultiplier,
  getCosmicScaleMult,
  getCritChance,
  getCritMultiplier,
  getDilatedTimeExp,
  getEpBoost,
  getFirewallEverMax,
  getFirewallFpMult,
  getFirewallRapMult,
  getFirewallSynergyMult,
  getFluxCbMult,
  getFluxFirewallExp,
  getFluxFirewallMult,
  getGardenBoosts,
  getMatrixFluxMult,
  getMatrixMcMult,
  getMultiplierBreakdown,
  getOreYieldMult,
  getPickaxePower,
  getPlasmaDtEpMult,
  getPlasmaGlobalExp,
  getPlasmaPointMult,
  getPlasmaScMult,
  getPlasmaTpSpMult,
  getPPMultiplier,
  getRPMultiplier,
  getTachyonMult,
  getVoidChance
} from '../engine.js';
import { formatMult, formatNum } from '../format.js';
import { clearSave, createDefaultState, exportSaveString, importSaveString, saveState } from '../save.js';

export function initStats(ctx) {
  const el = {
    milestoneCount: document.getElementById('milestone-count'),
    milestonesList: document.getElementById('milestones-list'),
    statBestOverall: document.getElementById('stat-best-overall'),
    statBestSession: document.getElementById('stat-best-session'),
    statTotalRolls: document.getElementById('stat-total-rolls'),
    statTotalPoints: document.getElementById('stat-total-points'),
    statTotalRebirths: document.getElementById('stat-total-rebirths'),
    statTotalPrestiges: document.getElementById('stat-total-prestiges'),
    statTotalAscensions: document.getElementById('stat-total-ascensions'),
    statMutationCharges: document.getElementById('stat-mutation-charges'),
    statPoolSize: document.getElementById('stat-pool-size'),
    statNoneChance: document.getElementById('stat-none-chance'),
    statCritChance: document.getElementById('stat-crit-chance'),
    statMulti: document.getElementById('stat-multi'),
    multiBreakdownBtn: document.getElementById('multi-breakdown-btn'),
    multiBreakdownBox: document.getElementById('multi-breakdown-box'),
    saveTextarea: document.getElementById('save-textarea'),
    saveStatus: document.getElementById('save-status'),
    exportBtn: document.getElementById('export-btn'),
    importBtn: document.getElementById('import-btn'),
    resetBtn: document.getElementById('reset-btn')
  };

  function renderStats() {
    const state = ctx.getState();
    const bestSession = ctx.getSessionBest();
    el.statBestOverall.textContent = D(state.bestRoll).gt(0)
      ? `${state.bestRollStr || '???'} (+${formatNum(state.bestRoll)})`
      : '--';
    el.statBestSession.textContent = bestSession
      ? `${bestSession.str} (+${formatNum(bestSession.pts)})`
      : '--';
    el.statTotalRolls.textContent = `${formatNum(state.totalRolls)} (${formatNum(ctx.getSessionRolls())} session)`;
    el.statTotalPoints.textContent = formatNum(state.totalPointsEarned);
    el.statTotalRebirths.textContent = formatNum(state.totalRebirths);
    el.statTotalPrestiges.textContent = formatNum(state.totalPrestiges);
    el.statTotalAscensions.textContent = formatNum(state.totalAscensions);
    el.statMutationCharges.textContent = formatNum(state.mutationCharges || 0);
    el.statPoolSize.textContent = `${getActiveCharset(state).length} chars`;
    el.statNoneChance.textContent = `${Math.round(getVoidChance(state) * 100)}%`;
    el.statCritChance.textContent = `${Math.round(getCritChance(state) * 100)}% (${getCritMultiplier(state)}x)`;

    const breakdown = getMultiplierBreakdown(state);
    el.statMulti.textContent = `${formatMult(breakdown.total)}x`;

    el.multiBreakdownBox.innerHTML = '';
    const addHeading = (text, cls = '') => {
      const h = document.createElement('div');
      h.className = `breakdown-row ${cls}`;
      h.style.marginTop = '6px';
      h.style.fontWeight = 'bold';
      h.style.borderBottom = '1px solid #332d2d';
      h.innerHTML = `<span>${text}</span><span></span>`;
      el.multiBreakdownBox.appendChild(h);
    };
    const addRow = (label, value) => {
      const row = document.createElement('div');
      row.className = 'breakdown-row';
      row.innerHTML = `<span>${label}</span><span>${value}</span>`;
      el.multiBreakdownBox.appendChild(row);
    };

    addHeading('Points Multiplier');
    for (const src of breakdown.sources) addRow(src.label, src.value);

    if (state.totalRebirths > 0 || D(state.rebirthPoints).gt(0)) {
      addHeading('Rebirth Points (RP)', 'rp-text');
      addRow('total RP multiplier', `×${formatMult(getRPMultiplier(state))}`);
    }
    if (state.totalPrestiges > 0 || D(state.prestigePoints).gt(0)) {
      addHeading('Prestige Points (PP)', 'pp-text');
      addRow('total PP multiplier', `×${formatMult(getPPMultiplier(state))}`);
    }
    if (state.totalAscensions > 0 || D(state.ascensionPoints).gt(0)) {
      addHeading('Ascension Points (AP)', 'ap-text');
      addRow('total AP multiplier', `×${formatMult(getAPMultiplier(state))}`);
    }
    if (state.totalReAscensions > 0 || D(state.reAscensionPoints).gt(0)) {
      addHeading('re:Ascension (R:AP) & CB', 'rap-text');
      addRow('Firewall synergy', `×${formatMult(getFirewallSynergyMult(state))}`);
      addRow('Firewall R:AP siphon', `×${formatMult(getFirewallRapMult(state))}`);
      addRow('Flux CB/R:AP boost', `×${formatMult(getFluxCbMult(state))}`);
    }
    if ((state.reAscensionUpgrades?.theFirewall || 0) > 0) {
      addHeading('Firewall (FP / RC)', 'fw-text');
      addRow('FP multiplier', `×${formatMult(getFirewallFpMult(state))}`);
      addRow('Flux RC multiplier', `×${formatMult(getFluxFirewallMult(state))}`);
      addRow('Flux Firewall exponent', `^${getFluxFirewallExp(state).toFixed(3)}`);
    }
    if (getFirewallEverMax(state) >= 1000) {
      addHeading('Matrix (MC)', 'mtx-text');
      addRow('MC gain multiplier', `×${formatMult(getMatrixMcMult(state))}`);
      addRow('MC → Flux boost', `×${formatMult(getMatrixFluxMult(state))}`);
    }
    if ((state.totalTranscendences || 0) > 0 || D(state.transcendencePoints || 0).gt(0)) {
      addHeading('Transcendence (TP)', 'tp-text');
      addRow('Cosmic Scale (all lower)', `×${formatMult(getCosmicScaleMult(state))}`);
      addRow('Numerator EP boost', `×${formatMult(getEpBoost(state))}`);
      addRow('Quarry/Garden TP/SP boost', `×${formatMult(getPlasmaTpSpMult(state))}`);
    }
    if ((state.totalSingularities || 0) > 0 || D(state.singularityPoints || 0).gt(0)) {
      addHeading('Singularity (SP / DT)', 'sp-text');
      addRow('Tachyon / DT multiplier', `×${formatMult(getTachyonMult(state))}`);
      addRow('Dilated Time global exp', `^${getDilatedTimeExp(state).toFixed(3)}`);
      addRow('Quarry/Garden DT/EP boost', `×${formatMult(getPlasmaDtEpMult(state))}`);
    }
    if ((state.totalIgnitions || 0) > 0 || D(state.stellarCores || 0).gt(0)) {
      addHeading('Ignition (SC / Quarry)', 'sc-text');
      addRow('Pickaxe Power', formatNum(getPickaxePower(state)));
      addRow('Ore yield multiplier', `×${formatMult(getOreYieldMult(state))}`);
      addRow('SC multiplier', `×${formatMult(getPlasmaScMult(state))}`);
      addRow('Ore/Garden global exp', `^${getPlasmaGlobalExp(state).toFixed(3)}`);
    }
    if ((state.totalCrystallizations || 0) > 0 || D(state.crystalPoints || 0).gt(0)) {
      addHeading('Crystallize (CS / Garden)', 'cp-text');
      const gb = getGardenBoosts(state);
      addRow('Garden Pts/Pick boost', `×${formatMult(gb.ptsPickMult)}`);
      addRow('Garden CS multiplier', `×${formatMult(gb.prismCpMult)}`);
    }
  }

  function isMilestoneVisible(m, state) {
    if (state.completedMilestones.includes(m.id)) return true;
    const id = m.id;
    if (id.startsWith('m_rebirth_')) return state.totalRebirths > 0 || D(state.rebirthPoints).gt(0) || D(state.points).gte(50000);
    if (id.startsWith('m_prestige_')) return state.totalRebirths > 0 || state.totalPrestiges > 0;
    if (id.startsWith('m_ascend_') || id.startsWith('m_trial_')) return state.totalPrestiges > 0 || state.totalAscensions > 0;
    if (id === 'm_reascend_1') return state.totalAscensions > 0 || state.totalReAscensions > 0;
    if (id === 'm_fw_100') return (state.reAscensionUpgrades?.theFirewall || 0) > 0;
    if (id === 'm_fw_500') return getFirewallEverMax(state) >= 100;
    if (id === 'm_fw_1000') return getFirewallEverMax(state) >= 500;
    if (id === 'm_architect') return getFirewallEverMax(state) >= 1000;
    if (id === 'm_transcend_1') return Boolean(state.architectDefeated) || (state.totalTranscendences || 0) > 0;
    if (id === 'm_singularity_1') return (state.totalTranscendences || 0) > 0 || (state.totalSingularities || 0) > 0;
    if (id === 'm_ignition_1' || id === 'm_quarry_50') return (state.totalSingularities || 0) > 0 || (state.totalIgnitions || 0) > 0;
    if (id === 'm_crystallize_1') return (state.quarryMaxDepth || 1) >= 50 || (state.totalCrystallizations || 0) > 0;
    if (id === 'm_all_crystals') return (state.totalCrystallizations || 0) > 0;
    if (id === 'm_grasslands_10') return Array.isArray(state.unlockedCrystals) && state.unlockedCrystals.length >= 6;
    return true;
  }

  function renderMilestones() {
    const state = ctx.getState();
    const visible = MILESTONES.filter((m) => isMilestoneVisible(m, state));
    el.milestoneCount.textContent = `${state.completedMilestones.length}/${visible.length}`;
    el.milestonesList.innerHTML = '';
    for (const m of visible) {
      const done = state.completedMilestones.includes(m.id);
      const row = document.createElement('div');
      row.className = `milestone-row ${done ? 'done' : ''}`;
      row.innerHTML = `
        <div class="list-row-info">
          <span class="list-row-title">${m.name}</span>
          <span class="list-row-sub">${m.desc}</span>
        </div>
        <span class="milestone-badge">${done ? 'DONE' : 'LOCKED'} (+${m.bonus.toFixed(2)}x)</span>
      `;
      el.milestonesList.appendChild(row);
    }
  }

  el.multiBreakdownBtn.addEventListener('click', () => {
    el.multiBreakdownBox.classList.toggle('hidden');
  });

  el.exportBtn.addEventListener('click', () => {
    el.saveTextarea.value = exportSaveString(ctx.getState());
    el.saveStatus.textContent = 'exported.';
  });

  el.importBtn.addEventListener('click', () => {
    try {
      const imported = importSaveString(el.saveTextarea.value);
      checkMilestones(imported);
      ctx.setState(imported);
      saveState(imported);
      ctx.renderAll();
      el.saveStatus.textContent = 'imported.';
    } catch {
      el.saveStatus.textContent = 'invalid save string.';
    }
  });

  el.resetBtn.addEventListener('click', () => {
    if (!confirm('wipe all stringle progress?')) return;
    clearSave();
    const fresh = createDefaultState();
    ctx.setState(fresh);
    ctx.resetAllUI();
    saveState(fresh);
    ctx.renderAll();
    el.saveStatus.textContent = 'save wiped.';
  });

  return { renderStats, renderMilestones };
}
