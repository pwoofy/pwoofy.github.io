import { D } from '../bignum.js';
import { MAX_LENGTH, RULES } from '../data.js';
import { checkMilestones, ensureCompilerSpecs, performReincarnation, startFirewallStage } from '../engine.js';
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

  const debugTabR0 = document.getElementById('debug-tab-r0');
  const debugTabR1 = document.getElementById('debug-tab-r1');
  document.querySelectorAll('[data-debug-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.debugTab;
      document.querySelectorAll('[data-debug-tab]').forEach((b) => b.classList.toggle('active', b === btn));
      if (debugTabR0) debugTabR0.classList.toggle('hidden', target !== 'r0');
      if (debugTabR1) debugTabR1.classList.toggle('hidden', target !== 'r1');
    });
  });

  document.querySelectorAll('[data-debug-pts]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const state = ctx.getState();
      const amt = D(btn.dataset.debugPts);
      state.points = D(state.points).add(amt);
      state.pointsThisRebirth = D(state.pointsThisRebirth || 0).add(amt);
      state.totalPointsEarned = D(state.totalPointsEarned).add(amt);
      checkMilestones(state);
      saveState(state);
      ctx.renderAll();
    });
  });

  document.querySelectorAll('[data-debug-rp]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const state = ctx.getState();
      state.rebirthPoints = D(state.rebirthPoints).add(btn.dataset.debugRp);
      if (state.totalRebirths === 0) state.totalRebirths = 1;
      checkMilestones(state);
      saveState(state);
      ctx.renderAll();
    });
  });

  document.querySelectorAll('[data-debug-pp]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const state = ctx.getState();
      state.prestigePoints = D(state.prestigePoints).add(btn.dataset.debugPp);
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
      state.ascensionPoints = D(state.ascensionPoints).add(btn.dataset.debugAp);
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
      state.reAscensionPoints = D(state.reAscensionPoints).add(btn.dataset.debugRap);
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
      state.compiledBytes = D(state.compiledBytes || 0).add(btn.dataset.debugCb);
      saveState(state);
      ctx.renderAll();
    });
  });

  document.querySelectorAll('[data-debug-entropy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const state = ctx.getState();
      state.entropy = D(state.entropy || 0).add(btn.dataset.debugEntropy);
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
        state.synths[i] = D(state.synths[i] || 0).add(amt);
        state.synthBought[i] = (state.synthBought[i] || 0) + amt;
      }
      saveState(state);
      ctx.renderAll();
    });
  });

  document.querySelectorAll('[data-debug-fp]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const state = ctx.getState();
      state.reAscensionUpgrades.theFirewall = 1;
      state.firewallPoints = D(state.firewallPoints || 0).add(btn.dataset.debugFp);
      saveState(state);
      ctx.renderAll();
    });
  });

  document.querySelectorAll('[data-debug-rc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const state = ctx.getState();
      state.reAscensionUpgrades.theFirewall = 1;
      state.firewallMaxStage = Math.max(state.firewallMaxStage || 1, 25);
      state.firewallEverMaxStage = Math.max(state.firewallEverMaxStage || 1, 25);
      state.rebootCycles = D(state.rebootCycles || 0).add(btn.dataset.debugRc);
      saveState(state);
      ctx.renderAll();
    });
  });

  document.querySelectorAll('[data-debug-fw-stage]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const state = ctx.getState();
      const stg = Number(btn.dataset.debugFwStage);
      state.reAscensionUpgrades.theFirewall = 1;
      state.firewallMaxStage = Math.max(state.firewallMaxStage || 1, stg);
      state.firewallEverMaxStage = Math.max(state.firewallEverMaxStage || 1, stg);
      startFirewallStage(state, stg);
      saveState(state);
      ctx.renderAll();
    });
  });

  document.querySelectorAll('[data-debug-flux]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const state = ctx.getState();
      state.reAscensionUpgrades.theFirewall = 1;
      state.firewallEverMaxStage = Math.max(state.firewallEverMaxStage || 1, 500);
      state.flux = D(state.flux || 0).add(btn.dataset.debugFlux);
      saveState(state);
      ctx.renderAll();
    });
  });

  document.querySelectorAll('[data-debug-mc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const state = ctx.getState();
      state.reAscensionUpgrades.theFirewall = 1;
      state.firewallEverMaxStage = Math.max(state.firewallEverMaxStage || 1, 1000);
      state.matrixCores = D(state.matrixCores || 0).add(btn.dataset.debugMc);
      saveState(state);
      ctx.renderAll();
    });
  });

  const debugDefeatArchBtn = document.getElementById('debug-defeat-architect-btn');
  if (debugDefeatArchBtn) {
    debugDefeatArchBtn.addEventListener('click', () => {
      const state = ctx.getState();
      state.reAscensionUpgrades.theFirewall = 1;
      state.firewallEverMaxStage = Math.max(state.firewallEverMaxStage || 1, 1001);
      state.matrixUpgrades.defeatHim = 1;
      state.architectDefeated = true;
      saveState(state);
      ctx.renderAll();
    });
  }

  document.querySelectorAll('[data-debug-tp]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const state = ctx.getState();
      state.architectDefeated = true;
      state.totalTranscendences = Math.max(state.totalTranscendences || 0, 1);
      state.transcendencePoints = D(state.transcendencePoints || 0).add(btn.dataset.debugTp);
      saveState(state);
      ctx.renderAll();
    });
  });

  document.querySelectorAll('[data-debug-sp]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const state = ctx.getState();
      state.architectDefeated = true;
      state.totalTranscendences = Math.max(state.totalTranscendences || 0, 1);
      state.totalSingularities = Math.max(state.totalSingularities || 0, 1);
      state.singularityPoints = D(state.singularityPoints || 0).add(btn.dataset.debugSp);
      saveState(state);
      ctx.renderAll();
    });
  });

  document.querySelectorAll('[data-debug-dt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const state = ctx.getState();
      state.totalSingularities = Math.max(state.totalSingularities || 0, 1);
      state.tachyonShards = D(state.tachyonShards || 0).add(10);
      state.dilatedTime = D(state.dilatedTime || 0).add(btn.dataset.debugDt);
      saveState(state);
      ctx.renderAll();
    });
  });

  document.querySelectorAll('[data-debug-sc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const state = ctx.getState();
      state.totalIgnitions = Math.max(state.totalIgnitions || 0, 1);
      state.stellarCores = D(state.stellarCores || 0).add(btn.dataset.debugSc);
      saveState(state);
      ctx.renderAll();
    });
  });

  document.querySelectorAll('[data-debug-ores]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const state = ctx.getState();
      state.totalIgnitions = Math.max(state.totalIgnitions || 0, 1);
      const amt = D(btn.dataset.debugOres);
      for (const k of ['iron', 'cobalt', 'crimsonite', 'aether', 'solarium', 'prismite']) {
        state.ores[k] = D(state.ores?.[k] || 0).add(amt);
      }
      saveState(state);
      ctx.renderAll();
    });
  });

  document.querySelectorAll('[data-debug-cp]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const state = ctx.getState();
      state.totalCrystallizations = Math.max(state.totalCrystallizations || 0, 1);
      state.crystalPoints = D(state.crystalPoints || 0).add(btn.dataset.debugCp);
      saveState(state);
      ctx.renderAll();
    });
  });

  const debugReincBtn = document.getElementById('debug-reincarnate-btn');
  if (debugReincBtn) {
    debugReincBtn.addEventListener('click', () => {
      const state = ctx.getState();
      performReincarnation(state, true);
      saveState(state);
      ctx.renderAll();
    });
  }

  document.querySelectorAll('[data-debug-soul]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const state = ctx.getState();
      if ((state.reincarnations || 0) < 1) performReincarnation(state, true);
      state.soulPoints = D(state.soulPoints || 0).add(btn.dataset.debugSoul);
      saveState(state);
      ctx.renderAll();
    });
  });

  document.querySelectorAll('[data-debug-ph]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const state = ctx.getState();
      if ((state.reincarnations || 0) < 1) performReincarnation(state, true);
      state.phantasm = D(state.phantasm || 0).add(btn.dataset.debugPh);
      saveState(state);
      ctx.renderAll();
    });
  });

  document.querySelectorAll('[data-debug-ante]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const state = ctx.getState();
      if ((state.reincarnations || 0) < 1) performReincarnation(state, true);
      state.ante = (state.ante || 0) + Number(btn.dataset.debugAnte);
      if (state.ante > (state.maxAnte || 0)) state.maxAnte = state.ante;
      saveState(state);
      ctx.renderAll();
    });
  });

  document.querySelectorAll('[data-debug-ante-set]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const state = ctx.getState();
      if ((state.reincarnations || 0) < 1) performReincarnation(state, true);
      state.ante = Number(btn.dataset.debugAnteSet);
      if (state.ante > (state.maxAnte || 0)) state.maxAnte = state.ante;
      saveState(state);
      ctx.renderAll();
    });
  });

  document.querySelectorAll('[data-debug-hx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const state = ctx.getState();
      if ((state.reincarnations || 0) < 1) performReincarnation(state, true);
      state.helix = D(state.helix || 0).add(btn.dataset.debugHx);
      saveState(state);
      ctx.renderAll();
    });
  });

  document.querySelectorAll('[data-debug-sf]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const state = ctx.getState();
      if ((state.reincarnations || 0) < 1) performReincarnation(state, true);
      state.generatorUnlocked = true;
      state.starFragments = D(state.starFragments || 0).add(btn.dataset.debugSf);
      saveState(state);
      ctx.renderAll();
    });
  });

  document.querySelectorAll('[data-debug-nb]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const state = ctx.getState();
      if ((state.reincarnations || 0) < 1) performReincarnation(state, true);
      state.nebula = D(state.nebula || 0).add(btn.dataset.debugNb);
      state.totalNebulaEarned = D(state.totalNebulaEarned || 0).add(btn.dataset.debugNb);
      state.totalNebulas = Math.max(state.totalNebulas || 0, 1);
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
