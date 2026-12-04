import { D } from '../bignum.js';
import { MILESTONES } from '../data.js';
import {
  checkMilestones,
  getActiveCharset,
  getCritChance,
  getCritMultiplier,
  getMultiplierBreakdown,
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
    for (const src of breakdown.sources) {
      const row = document.createElement('div');
      row.className = 'breakdown-row';
      row.innerHTML = `<span>${src.label}</span><span>${src.value}</span>`;
      el.multiBreakdownBox.appendChild(row);
    }
  }

  function renderMilestones() {
    const state = ctx.getState();
    el.milestoneCount.textContent = `${state.completedMilestones.length}/${MILESTONES.length}`;
    el.milestonesList.innerHTML = '';
    for (const m of MILESTONES) {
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
