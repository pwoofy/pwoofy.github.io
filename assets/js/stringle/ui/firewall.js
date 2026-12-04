import { FIREWALL_UPGRADES } from '../data.js';
import {
  buyMaxFirewallUpgrades,
  executeFirewallStrike,
  getFirewallEnemyStats,
  getFirewallMaxHp,
  getFirewallSynergyMult,
  getFirewallUpgradeCost,
  startFirewallStage
} from '../engine.js';
import { formatNum } from '../format.js';
import { saveState } from '../save.js';

export function initFirewall(ctx) {
  let lastLog = 'click strike to roll a raw 16-char string and attack.';
  let lastString = '----------------';

  const el = {
    fpDisplay: document.getElementById('fw-fp-display'),
    synergyDisplay: document.getElementById('fw-synergy-display'),
    stageLabel: document.getElementById('fw-stage-label'),
    prevStageBtn: document.getElementById('fw-prev-stage'),
    nextStageBtn: document.getElementById('fw-next-stage'),
    gauntletLabel: document.getElementById('fw-gauntlet-label'),
    playerHpText: document.getElementById('fw-player-hp-text'),
    playerHpFill: document.getElementById('fw-player-hp-fill'),
    enemyHpText: document.getElementById('fw-enemy-hp-text'),
    enemyHpFill: document.getElementById('fw-enemy-hp-fill'),
    enemyStats: document.getElementById('fw-enemy-stats'),
    strikeStr: document.getElementById('fw-strike-str'),
    combatLog: document.getElementById('fw-combat-log'),
    strikeBtn: document.getElementById('fw-strike-btn'),
    restartBtn: document.getElementById('fw-restart-btn'),
    buyMaxBtn: document.getElementById('buy-max-fw-btn'),
    upgradesList: document.getElementById('fw-upgrades-list')
  };

  function render() {
    const state = ctx.getState();
    const maxHp = getFirewallMaxHp(state);
    const enemy = getFirewallEnemyStats(state.firewallStage);

    if (state.firewallPlayerHp <= 0 || state.firewallPlayerHp > maxHp) {
      state.firewallPlayerHp = maxHp;
    }
    if (state.firewallEnemyHp <= 0 || state.firewallEnemyHp > enemy.hp) {
      state.firewallEnemyHp = enemy.hp;
    }

    el.fpDisplay.textContent = formatNum(state.firewallPoints || 0);
    el.synergyDisplay.textContent = `×${getFirewallSynergyMult(state).toFixed(2)}`;
    el.stageLabel.textContent = `stage ${state.firewallStage} / ${state.firewallMaxStage}`;
    el.gauntletLabel.textContent = `enemy (${state.firewallWinsOnStage}/5)`;
    el.prevStageBtn.disabled = state.firewallStage <= 1;
    el.nextStageBtn.disabled = state.firewallStage >= state.firewallMaxStage;

    const pPct = Math.max(0, Math.min(100, (state.firewallPlayerHp / maxHp) * 100));
    const ePct = Math.max(0, Math.min(100, (state.firewallEnemyHp / enemy.hp) * 100));
    el.playerHpText.textContent = `${formatNum(state.firewallPlayerHp)} / ${formatNum(maxHp)}`;
    el.playerHpFill.style.width = `${pPct}%`;
    el.enemyHpText.textContent = `${formatNum(state.firewallEnemyHp)} / ${formatNum(enemy.hp)}`;
    el.enemyHpFill.style.width = `${ePct}%`;
    el.enemyStats.textContent = `ATK: ${formatNum(enemy.atk)} | DEF: ${formatNum(enemy.def)} | reward: +${formatNum(enemy.fpReward)} FP`;

    el.strikeStr.textContent = lastString;
    el.combatLog.textContent = lastLog;

    el.upgradesList.innerHTML = '';
        for (const upg of FIREWALL_UPGRADES) {
      const level = state.firewallUpgrades[upg.id] || 0;
      const isMax = level >= upg.maxLevel;
      const cost = getFirewallUpgradeCost(upg.id, level);
      const canAfford = !isMax && state.firewallPoints >= cost;

      const card = document.createElement('div');
      card.className = 'fw-upg-card';
      card.innerHTML = `
        <div class="fw-upg-info">
          <span class="fw-upg-title fw-text">${upg.name} <span class="dim">(${level}/${upg.maxLevel})</span></span>
          <span class="fw-upg-desc">${upg.desc}</span>
        </div>
        <div class="fw-upg-right">
          <span class="cost-label fw-text">${isMax ? 'maxed' : `${formatNum(cost)} FP`}</span>
          <button class="buy-btn" ${canAfford ? '' : 'disabled'}>${isMax ? 'max' : 'buy'}</button>
        </div>
      `;

      card.querySelector('.buy-btn').addEventListener('click', () => {
        if (state.firewallPoints < cost || isMax) return;
        state.firewallPoints -= cost;
        state.firewallUpgrades[upg.id] = level + 1;
        if (upg.id === 'maxHp') state.firewallPlayerHp += 30;
        saveState(state);
        render();
      });

      el.upgradesList.appendChild(card);
    }
  }

  el.strikeBtn.addEventListener('click', () => {
    const state = ctx.getState();
    const res = executeFirewallStrike(state);
    lastString = res.str;
    lastLog = res.log;
    saveState(state);
    render();
    if (res.stageCleared) ctx.renderAll();
  });

  el.restartBtn.addEventListener('click', () => {
    const state = ctx.getState();
    startFirewallStage(state, state.firewallStage);
    lastLog = `restarted stage ${state.firewallStage}. HP restored.`;
    saveState(state);
    render();
  });

  el.prevStageBtn.addEventListener('click', () => {
    const state = ctx.getState();
    if (state.firewallStage <= 1) return;
    startFirewallStage(state, state.firewallStage - 1);
    lastLog = `moved to stage ${state.firewallStage}. HP restored.`;
    saveState(state);
    render();
  });

  el.nextStageBtn.addEventListener('click', () => {
    const state = ctx.getState();
    if (state.firewallStage >= state.firewallMaxStage) return;
    startFirewallStage(state, state.firewallStage + 1);
    lastLog = `moved to stage ${state.firewallStage}. HP restored.`;
    saveState(state);
    render();
  });

  el.buyMaxBtn.addEventListener('click', () => {
    const state = ctx.getState();
    if (buyMaxFirewallUpgrades(state)) {
      saveState(state);
      render();
    }
  });

  return { render };
}
