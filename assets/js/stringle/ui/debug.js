import { MAX_LENGTH, RULES } from '../data.js';
import { checkMilestones, ensureCompilerSpecs } from '../engine.js';
import { saveState } from '../save.js';

export function initDebug(ctx) {
  const debugPanel = document.getElementById('debug-panel');
  const debugCloseBtn = document.getElementById('debug-close-btn');
  const debugStrInput = document.getElementById('debug-str-input');
  const debugForceRollBtn = document.getElementById('debug-force-roll-btn');
  const debugUnlockRulesBtn = document.getElementById('debug-unlock-rules-btn');
  const debugZeroCdBtn = document.getElementById('debug-zero-cd-btn');

  if (new URLSearchParams(window.location.search).get('debug') === '1') {
    debugPanel.classList.remove('hidden');
  }

  document.addEventListener('keydown', (e) => {
    const tag = document.activeElement.tagName;
    if (tag === 'TEXTAREA' || tag === 'INPUT') return;
    if (e.shiftKey && e.key.toLowerCase() === 'd') {
      debugPanel.classList.toggle('hidden');
    }
  });

  debugCloseBtn.addEventListener('click', () => {
    debugPanel.classList.add('hidden');
  });

  document.querySelectorAll('[data-debug-pts]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const state = ctx.getState();
      const amt = Number(btn.dataset.debugPts);
      state.points += amt;
      state.totalPointsEarned += amt;
      checkMilestones(state);
      saveState(state);
      ctx.renderAll();
    });
  });

  document.querySelectorAll('[data-debug-rp]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const state = ctx.getState();
      state.rebirthPoints += Number(btn.dataset.debugRp);
      if (state.totalRebirths === 0) state.totalRebirths = 1;
      checkMilestones(state);
      saveState(state);
      ctx.renderAll();
    });
  });

  document.querySelectorAll('[data-debug-pp]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const state = ctx.getState();
      state.prestigePoints += Number(btn.dataset.debugPp);
      if (state.totalRebirths === 0) state.totalRebirths = 1;
      if (state.totalPrestiges === 0) state.totalPrestiges = 1;
      checkMilestones(state);
      saveState(state);
      ctx.renderAll();
    });
  });

  document.querySelectorAll('[data-debug-ap]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const state = ctx.getState();
      state.ascensionPoints += Number(btn.dataset.debugAp);
      if (state.totalRebirths === 0) state.totalRebirths = 1;
      if (state.totalPrestiges === 0) state.totalPrestiges = 1;
      if (state.totalAscensions === 0) state.totalAscensions = 1;
      checkMilestones(state);
      saveState(state);
      ctx.renderAll();
    });
  });

  document.querySelectorAll('[data-debug-rap]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const state = ctx.getState();
      state.reAscensionPoints += Number(btn.dataset.debugRap);
      if (state.totalRebirths === 0) state.totalRebirths = 1;
      if (state.totalPrestiges === 0) state.totalPrestiges = 1;
      if (state.totalAscensions === 0) state.totalAscensions = 1;
      if (state.totalReAscensions === 0) state.totalReAscensions = 1;
      ensureCompilerSpecs(state);
      checkMilestones(state);
      saveState(state);
      ctx.renderAll();
    });
  });

  document.querySelectorAll('[data-debug-cb]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const state = ctx.getState();
      state.compiledBytes = (state.compiledBytes || 0) + Number(btn.dataset.debugCb);
      saveState(state);
      ctx.renderAll();
    });
  });

  document.querySelectorAll('[data-debug-entropy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const state = ctx.getState();
      state.entropy = (state.entropy || 0) + Number(btn.dataset.debugEntropy);
      saveState(state);
      ctx.renderAll();
    });
  });

  document.querySelectorAll('[data-debug-synths]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const state = ctx.getState();
      const amt = Number(btn.dataset.debugSynths);
      state.prestigeUpgrades.synthesizers = 1;
      for (let i = 0; i < 4; i++) {
        state.synths[i] = (state.synths[i] || 0) + amt;
        state.synthBought[i] = (state.synthBought[i] || 0) + amt;
      }
      saveState(state);
      ctx.renderAll();
    });
  });

  debugForceRollBtn.addEventListener('click', () => {
    const raw = debugStrInput.value.replace(/[^a-zA-Z0-9]/g, '').slice(0, MAX_LENGTH);
    if (!raw || ctx.isRolling()) return;
    const state = ctx.getState();
    const noneCount = MAX_LENGTH - raw.length;
    const slots = Array(noneCount).fill(null).concat(raw.split(''));
    const slotEls = ctx.getSlotElements();
    for (let i = 0; i < MAX_LENGTH; i++) {
      ctx.applySlotVisual(slotEls[i], slots[i], Boolean(state.slotFilters[i]));
    }
    ctx.finishRoll({ slots, activeString: raw, noneCount });
  });

  debugUnlockRulesBtn.addEventListener('click', () => {
    const state = ctx.getState();
    state.unlockedRules = RULES.map((r) => r.id);
    saveState(state);
    ctx.renderAll();
  });

  debugZeroCdBtn.addEventListener('click', () => {
    ctx.resetCooldown();
  });
}
